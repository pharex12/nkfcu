import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  Wallet,
  PiggyBank,
  CreditCard as CardIcon,
  Copy,
  ArrowRight,
  TrendingUp,
  Building2,
} from "lucide-react";
import { api } from "@/lib/api";
import { fmtUSD } from "@/lib/format";
import { AppShell } from "@/components/app-shell";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";

export default function AccountsPage() {
  const accounts = useQuery({
    queryKey: ["accounts"],
    queryFn: async () => (await api.accounts.$get()).json(),
  });

  const list = accounts.data && "accounts" in accounts.data ? accounts.data.accounts : [];
  const totalAssets = list
    .filter((a: any) => a.type !== "credit")
    .reduce((s: number, a: any) => s + a.balance, 0);
  const totalDebt = list
    .filter((a: any) => a.type === "credit")
    .reduce((s: number, a: any) => s + Math.abs(a.balance), 0);

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast(`${label} copied`, "success");
  };

  return (
    <AppShell title="Accounts">
      <div className="space-y-6">
        {/* Net worth */}
        <div className="animate-fade-up card-gradient-navy relative overflow-hidden rounded-2xl p-6 text-white shadow-lift">
          <div className="absolute -right-16 -top-16 size-56 rounded-full bg-white/10 blur-3xl" />
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm text-white/70">Net position</p>
              <p className="mt-1 font-display text-4xl font-extrabold tnum">{fmtUSD(totalAssets - totalDebt)}</p>
              <div className="mt-3 flex flex-wrap gap-4 text-sm">
                <span>Assets <span className="font-bold tnum">{fmtUSD(totalAssets)}</span></span>
                <span className="text-white/50">·</span>
                <span>Liabilities <span className="font-bold tnum">{fmtUSD(totalDebt)}</span></span>
              </div>
            </div>
            <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm backdrop-blur">
              <TrendingUp className="size-4 text-emerald-300" /> Healthy
            </span>
          </div>
        </div>

        {/* Accounts list */}
        <div className="grid gap-5 lg:grid-cols-2">
          {accounts.isLoading
            ? [0, 1, 2].map((i) => <div key={i} className="skeleton h-56 rounded-2xl" />)
            : list.map((acc: any, i: number) => {
                const Icon = { checking: Wallet, savings: PiggyBank, credit: CardIcon }[acc.type as string] ?? Wallet;
                const isCredit = acc.type === "credit";
                const display = isCredit ? Math.abs(acc.balance) : acc.balance;
                return (
                  <div
                    key={acc.id}
                    className={cn(
                      "animate-fade-up overflow-hidden rounded-2xl border border-border bg-card shadow-card transition hover:shadow-lift",
                      `delay-${Math.min(i + 1, 6)}`,
                    )}
                  >
                    <div className="flex items-center justify-between border-b border-border p-5">
                      <div className="flex items-center gap-3">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-accent text-brand">
                          <Icon className="size-5" />
                        </div>
                        <div>
                          <p className="font-display text-base font-bold">{acc.name}</p>
                          <p className="text-xs capitalize text-muted-foreground">{acc.type} account</p>
                        </div>
                      </div>
                      {acc.type === "savings" && (
                        <span className="rounded-full bg-success/10 px-2.5 py-1 text-xs font-bold text-success">
                          4.30% APY
                        </span>
                      )}
                    </div>
                    <div className="p-5">
                      <p className="text-xs text-muted-foreground">{isCredit ? "Current balance" : "Available balance"}</p>
                      <p className="mt-0.5 font-display text-3xl font-extrabold tnum">{fmtUSD(display)}</p>

                      {isCredit && acc.creditLimit && (
                        <div className="mt-3">
                          <div className="h-2 overflow-hidden rounded-full bg-secondary">
                            <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min((display / acc.creditLimit) * 100, 100)}%` }} />
                          </div>
                          <div className="mt-1.5 flex justify-between text-xs text-muted-foreground">
                            <span>Used {fmtUSD(display)}</span>
                            <span>Available {fmtUSD(acc.creditLimit - display)}</span>
                          </div>
                        </div>
                      )}

                      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-secondary/40 p-3 text-sm">
                        <DetailRow label="Account no." value={acc.accountNumber} onCopy={() => copy(acc.accountNumber, "Account number")} />
                        <DetailRow label="Routing no." value={acc.routingNumber} onCopy={() => copy(acc.routingNumber, "Routing number")} />
                      </div>

                      <div className="mt-4 flex gap-2">
                        <Link to="/transfer" className="flex-1">
                          <button className="w-full rounded-lg bg-brand py-2.5 text-sm font-semibold text-white transition hover:bg-brand/90">
                            Transfer
                          </button>
                        </Link>
                        <Link to="/transactions" className="flex-1">
                          <button className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-border py-2.5 text-sm font-semibold transition hover:bg-accent">
                            Activity <ArrowRight className="size-4" />
                          </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
        </div>

        {/* Open new */}
        <div className="animate-fade-up flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-border bg-card/50 p-6">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-accent text-brand">
              <Building2 className="size-5" />
            </div>
            <div>
              <p className="font-display font-bold">Open a new account</p>
              <p className="text-sm text-muted-foreground">Add a CD, money market, or joint account in minutes.</p>
            </div>
          </div>
          <button className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold transition hover:bg-accent">
            Explore products
          </button>
        </div>
      </div>
    </AppShell>
  );
}

function DetailRow({ label, value, onCopy }: { label: string; value: string; onCopy: () => void }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="flex items-center gap-1.5">
        <span className="font-semibold tnum">•••• {value.slice(-4)}</span>
        <button onClick={onCopy} className="text-muted-foreground hover:text-brand">
          <Copy className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
