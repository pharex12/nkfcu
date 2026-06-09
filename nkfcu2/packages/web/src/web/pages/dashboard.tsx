import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  Receipt,
  Zap,
  Plus,
  Eye,
  EyeOff,
  ArrowRight,
  Wallet,
  PiggyBank,
  CreditCard as CardIcon,
} from "lucide-react";
import { useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { api } from "@/lib/api";
import { fmtUSD, fmtDate } from "@/lib/format";
import { AppShell } from "@/components/app-shell";
import { TxIcon, StatusPill, VirtualCard } from "@/components/banking";
import { useCountUp } from "@/hooks/use-count-up";
import { cn } from "@/lib/utils";

const PIE_COLORS = ["#1664d8", "#0a2540", "#3b82f6", "#60a5fa", "#93c5fd", "#0f4fb0", "#1e40af"];

export default function DashboardPage() {
  const [hideBalance, setHideBalance] = useState(false);

  const summary = useQuery({
    queryKey: ["summary"],
    queryFn: async () => (await api.summary.$get()).json(),
  });
  const cards = useQuery({
    queryKey: ["cards"],
    queryFn: async () => (await api.cards.$get()).json(),
  });
  const recent = useQuery({
    queryKey: ["transactions", "recent"],
    queryFn: async () => (await api.transactions.$get({ query: { limit: "6" } })).json(),
  });

  const s = summary.data && "totalBalance" in summary.data ? summary.data : null;

  return (
    <AppShell title="Dashboard">
      <div className="space-y-6">
        {/* Greeting */}
        <div className="animate-fade-up flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Good to see you,</p>
            <h2 className="font-display text-2xl font-extrabold tracking-tight">Newman</h2>
          </div>
          <Link to="/transfer">
            <button className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-brand/20 transition hover:bg-brand/90">
              <Plus className="size-4" /> Move money
            </button>
          </Link>
        </div>

        {/* Top row: hero balance + quick actions */}
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Hero balance */}
          <div className="animate-fade-up delay-1 card-gradient-navy relative col-span-1 overflow-hidden rounded-2xl p-6 text-white shadow-lift lg:col-span-2">
            <div className="absolute -right-16 -top-16 size-56 rounded-full bg-white/10 blur-3xl" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="flex items-center gap-2 text-sm text-white/70">
                  Total available balance
                  <button onClick={() => setHideBalance((p) => !p)} className="text-white/60 hover:text-white">
                    {hideBalance ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </p>
                <Balance value={s?.totalBalance ?? 0} hide={hideBalance} loading={!s} />
                <div className="mt-3 flex items-center gap-3 text-sm">
                  <span className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">
                    <TrendingUp className="size-3.5 text-emerald-300" />
                    +{s ? ((s.monthIncome / Math.max(s.totalBalance, 1)) * 100).toFixed(1) : "0"}% this month
                  </span>
                </div>
              </div>
            </div>
            <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <MiniStat label="Income (mo)" value={s?.monthIncome ?? 0} hide={hideBalance} positive />
              <MiniStat label="Spending (mo)" value={s?.monthSpend ?? 0} hide={hideBalance} />
              <MiniStat
                label="Net (mo)"
                value={(s?.monthIncome ?? 0) - (s?.monthSpend ?? 0)}
                hide={hideBalance}
                positive
              />
            </div>
          </div>

          {/* Quick actions */}
          <div className="animate-fade-up delay-2 rounded-2xl border border-border bg-card p-5 shadow-card">
            <p className="font-display text-sm font-bold">Quick actions</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                { icon: ArrowLeftRight, label: "Transfer", to: "/transfer" },
                { icon: Zap, label: "Pay bills", to: "/transfer" },
                { icon: Receipt, label: "Activity", to: "/transactions" },
                { icon: CardIcon, label: "Cards", to: "/cards" },
              ].map((a) => (
                <Link key={a.label} to={a.to}>
                  <div className="flex flex-col items-center gap-2 rounded-xl border border-border bg-secondary/40 p-4 text-center transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-card">
                    <div className="flex size-10 items-center justify-center rounded-full bg-accent text-brand">
                      <a.icon className="size-[18px]" />
                    </div>
                    <span className="text-xs font-semibold">{a.label}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Account cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {s
            ? s.accounts.map((acc: any, i: number) => (
                <AccountCard key={acc.id} acc={acc} hide={hideBalance} delay={i} />
              ))
            : [0, 1, 2].map((i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
        </div>

        {/* Charts row */}
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Cashflow */}
          <div className="animate-fade-up rounded-2xl border border-border bg-card p-5 shadow-card lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="font-display text-sm font-bold">Cash flow</p>
                <p className="text-xs text-muted-foreground">Income vs spending · last 6 months</p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <Legend color="#1664d8" label="Income" />
                <Legend color="#94a3b8" label="Spending" />
              </div>
            </div>
            <div className="h-64">
              {s ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={s.trend} margin={{ left: -18, right: 6, top: 6 }}>
                    <defs>
                      <linearGradient id="gInc" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1664d8" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#1664d8" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gSpend" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#94a3b8" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#94a3b8" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                    <Tooltip content={<ChartTip />} />
                    <Area type="monotone" dataKey="income" stroke="#1664d8" strokeWidth={2.5} fill="url(#gInc)" />
                    <Area type="monotone" dataKey="spend" stroke="#94a3b8" strokeWidth={2.5} fill="url(#gSpend)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="skeleton h-full rounded-xl" />
              )}
            </div>
          </div>

          {/* Spending donut */}
          <div className="animate-fade-up delay-1 rounded-2xl border border-border bg-card p-5 shadow-card">
            <p className="font-display text-sm font-bold">Spending by category</p>
            <p className="text-xs text-muted-foreground">Last 90 days</p>
            <div className="mt-2 h-40">
              {s ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={s.byCategory.slice(0, 6)}
                      dataKey="amount"
                      nameKey="category"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {s.byCategory.slice(0, 6).map((_: any, i: number) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="skeleton h-full rounded-full" />
              )}
            </div>
            <div className="mt-3 space-y-1.5">
              {s?.byCategory.slice(0, 5).map((c: any, i: number) => (
                <div key={c.category} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    {c.category}
                  </span>
                  <span className="font-semibold tnum">{fmtUSD(c.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent activity + card */}
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="animate-fade-up rounded-2xl border border-border bg-card shadow-card lg:col-span-2">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <p className="font-display text-sm font-bold">Recent activity</p>
              <Link to="/transactions" className="flex items-center gap-1 text-xs font-medium text-brand hover:underline">
                View all <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-border">
              {recent.data && "transactions" in recent.data ? (
                recent.data.transactions.map((t: any) => (
                  <div key={t.id} className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-accent/30">
                    <TxIcon type={t.type} credit={t.amount > 0} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{t.merchant}</p>
                      <p className="text-xs text-muted-foreground">{fmtDate(t.date)} · {t.category}</p>
                    </div>
                    <div className="text-right">
                      <p className={cn("text-sm font-bold tnum", t.amount > 0 ? "text-success" : "text-foreground")}>
                        {fmtUSD(t.amount, { sign: true })}
                      </p>
                      <div className="mt-0.5 flex justify-end">
                        <StatusPill status={t.status} />
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                [0, 1, 2, 3].map((i) => <div key={i} className="m-3 skeleton h-12 rounded-xl" />)
              )}
            </div>
          </div>

          {/* My card */}
          <div className="animate-fade-up delay-1 space-y-3">
            <p className="font-display text-sm font-bold">My card</p>
            {cards.data && "cards" in cards.data && cards.data.cards[0] ? (
              <>
                <VirtualCard {...cards.data.cards[0]} />
                <Link to="/cards">
                  <button className="w-full rounded-xl border border-border bg-card py-2.5 text-sm font-semibold transition hover:bg-accent">
                    Manage cards
                  </button>
                </Link>
              </>
            ) : (
              <div className="skeleton aspect-[1.586/1] rounded-2xl" />
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function Balance({ value, hide, loading }: { value: number; hide: boolean; loading: boolean }) {
  const v = useCountUp(value);
  if (loading) return <div className="mt-1 skeleton h-10 w-48 rounded-lg bg-white/20" />;
  return (
    <p className="mt-1 font-display text-4xl font-extrabold tracking-tight tnum">
      {hide ? "••••••" : fmtUSD(v)}
    </p>
  );
}

function MiniStat({ label, value, hide, positive }: any) {
  return (
    <div className="rounded-xl bg-white/10 p-3 backdrop-blur">
      <p className="text-[11px] text-white/60">{label}</p>
      <p className="mt-0.5 text-base font-bold tnum">
        {hide ? "•••" : (positive && value >= 0 ? fmtUSD(value) : fmtUSD(value))}
      </p>
    </div>
  );
}

function AccountCard({ acc, hide, delay }: { acc: any; hide: boolean; delay: number }) {
  const icon = { checking: Wallet, savings: PiggyBank, credit: CardIcon }[acc.type as string] ?? Wallet;
  const Icon = icon;
  const isCredit = acc.type === "credit";
  const display = isCredit ? Math.abs(acc.balance) : acc.balance;
  return (
    <div
      className={cn(
        "animate-fade-up rounded-2xl border border-border bg-card p-5 shadow-card transition hover:-translate-y-1 hover:shadow-lift",
        `delay-${Math.min(delay + 1, 6)}`,
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex size-10 items-center justify-center rounded-xl bg-accent text-brand">
          <Icon className="size-5" />
        </div>
        <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-semibold capitalize text-muted-foreground">
          {acc.type}
        </span>
      </div>
      <p className="mt-4 text-sm font-semibold">{acc.name}</p>
      <p className="text-xs text-muted-foreground tnum">•••• {acc.accountNumber.slice(-4)}</p>
      <p className="mt-2 font-display text-2xl font-extrabold tnum">
        {hide ? "••••••" : fmtUSD(display)}
      </p>
      {isCredit && acc.creditLimit && (
        <div className="mt-2">
          <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-brand"
              style={{ width: `${Math.min((display / acc.creditLimit) * 100, 100)}%` }}
            />
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {fmtUSD(display)} of {fmtUSD(acc.creditLimit)} limit
          </p>
        </div>
      )}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-muted-foreground">
      <span className="size-2.5 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

function ChartTip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lift">
      {label && <p className="mb-1 font-semibold">{label}</p>}
      {payload.map((p: any) => (
        <p key={p.name} className="flex items-center gap-2 capitalize">
          <span className="size-2 rounded-full" style={{ background: p.color || p.payload.fill }} />
          {p.name}: <span className="font-semibold tnum">{fmtUSD(p.value)}</span>
        </p>
      ))}
    </div>
  );
}
