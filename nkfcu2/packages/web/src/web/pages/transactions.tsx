import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Download, SlidersHorizontal, Receipt } from "lucide-react";
import { api } from "@/lib/api";
import { fmtUSD, fmtDate, txMeta } from "@/lib/format";
import { AppShell } from "@/components/app-shell";
import { TxIcon, StatusPill } from "@/components/banking";
import { cn } from "@/lib/utils";

const TYPES = ["all", "deposit", "salary", "withdrawal", "transfer", "card_payment", "utility"];
const STATUSES = ["all", "completed", "pending", "failed"];

export default function TransactionsPage() {
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");

  const txns = useQuery({
    queryKey: ["transactions", type, status],
    queryFn: async () =>
      (await api.transactions.$get({ query: { type, status, limit: "500" } })).json(),
  });

  const filtered = useMemo(() => {
    const list = txns.data && "transactions" in txns.data ? txns.data.transactions : [];
    if (!q) return list;
    const ql = q.toLowerCase();
    return list.filter(
      (t: any) =>
        t.merchant.toLowerCase().includes(ql) ||
        t.category.toLowerCase().includes(ql),
    );
  }, [txns.data, q]);

  const totalIn = filtered.filter((t: any) => t.amount > 0).reduce((a: number, t: any) => a + t.amount, 0);
  const totalOut = filtered.filter((t: any) => t.amount < 0).reduce((a: number, t: any) => a + Math.abs(t.amount), 0);

  return (
    <AppShell title="Transactions">
      <div className="space-y-5">
        {/* Summary */}
        <div className="grid gap-4 sm:grid-cols-3">
          <SummaryCard label="Money in" value={totalIn} className="text-success" />
          <SummaryCard label="Money out" value={totalOut} className="text-foreground" />
          <SummaryCard label="Transactions" value={filtered.length} count />
        </div>

        {/* Filters */}
        <div className="animate-fade-up rounded-2xl border border-border bg-card p-4 shadow-card">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by merchant or category…"
                className="h-10 w-full rounded-lg border border-input bg-background pl-10 pr-3 text-sm outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/20"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SlidersHorizontal className="size-4 text-muted-foreground" />
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-brand/50"
              >
                {TYPES.map((t) => (
                  <option key={t} value={t}>{t === "all" ? "All types" : txMeta[t]?.label ?? t}</option>
                ))}
              </select>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-10 rounded-lg border border-input bg-background px-3 text-sm capitalize outline-none focus:border-brand/50"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s === "all" ? "All status" : s}</option>
                ))}
              </select>
              <button className="inline-flex h-10 items-center gap-2 rounded-lg border border-input bg-background px-3 text-sm font-medium transition hover:bg-accent">
                <Download className="size-4" /> Export
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="animate-fade-up delay-1 overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          {/* desktop header */}
          <div className="hidden grid-cols-[1.6fr_1fr_1fr_0.8fr_auto] gap-4 border-b border-border px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground md:grid">
            <span>Merchant</span>
            <span>Category</span>
            <span>Date</span>
            <span>Status</span>
            <span className="text-right">Amount</span>
          </div>

          {txns.isLoading ? (
            <div className="space-y-1 p-3">
              {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton h-14 rounded-xl" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
              <Receipt className="size-10 opacity-40" />
              <p className="text-sm">No transactions match your filters.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filtered.map((t: any) => (
                <div
                  key={t.id}
                  className="grid grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3.5 transition hover:bg-accent/30 md:grid-cols-[1.6fr_1fr_1fr_0.8fr_auto] md:px-5"
                >
                  <div className="flex items-center gap-3">
                    <TxIcon type={t.type} credit={t.amount > 0} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{t.merchant}</p>
                      <p className="text-xs text-muted-foreground md:hidden">{fmtDate(t.date)}</p>
                    </div>
                  </div>
                  <span className="hidden text-sm text-muted-foreground md:block">{t.category}</span>
                  <span className="hidden text-sm text-muted-foreground md:block">{fmtDate(t.date)}</span>
                  <span className="hidden md:block"><StatusPill status={t.status} /></span>
                  <span className={cn("text-right text-sm font-bold tnum", t.amount > 0 ? "text-success" : "text-foreground")}>
                    {fmtUSD(t.amount, { sign: true })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

function SummaryCard({ label, value, className, count }: any) {
  return (
    <div className="animate-fade-up rounded-2xl border border-border bg-card p-5 shadow-card">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("mt-1 font-display text-2xl font-extrabold tnum", className)}>
        {count ? value : fmtUSD(value)}
      </p>
    </div>
  );
}
