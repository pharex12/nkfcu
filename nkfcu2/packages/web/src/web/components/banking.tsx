import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  CreditCard,
  Zap,
  Banknote,
  Wifi,
} from "lucide-react";
import { fmtUSD, maskAccount } from "@/lib/format";
import { cn } from "@/lib/utils";

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    completed: "bg-success/10 text-success border-success/20",
    pending: "bg-warning/10 text-warning border-warning/20",
    failed: "bg-destructive/10 text-destructive border-destructive/20",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize",
        map[status] ?? map.completed,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function TxIcon({ type, credit }: { type: string; credit: boolean }) {
  const icon: Record<string, JSX.Element> = {
    deposit: <ArrowDownLeft className="size-[18px]" />,
    salary: <Banknote className="size-[18px]" />,
    withdrawal: <ArrowUpRight className="size-[18px]" />,
    transfer: <ArrowLeftRight className="size-[18px]" />,
    card_payment: <CreditCard className="size-[18px]" />,
    utility: <Zap className="size-[18px]" />,
  };
  return (
    <div
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full",
        credit ? "bg-success/10 text-success" : "bg-accent text-brand",
      )}
    >
      {icon[type] ?? <CreditCard className="size-[18px]" />}
    </div>
  );
}

export function VirtualCard({
  brand,
  last4,
  holderName,
  expMonth,
  expYear,
  gradient = "navy",
  frozen,
  type,
  className,
}: {
  brand: string;
  last4: string;
  holderName: string;
  expMonth: number;
  expYear: number;
  gradient?: string;
  frozen?: boolean;
  type?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative aspect-[1.586/1] w-full overflow-hidden rounded-2xl p-5 text-white shadow-lift transition-all",
        `card-gradient-${gradient}`,
        frozen && "opacity-60 grayscale",
        className,
      )}
    >
      <div className="absolute -right-10 -top-10 size-40 rounded-full bg-white/10 blur-2xl" />
      <div className="absolute -bottom-12 -left-8 size-40 rounded-full bg-white/5 blur-2xl" />
      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-white/60">NKFCU</p>
            <p className="font-display text-sm font-bold">
              {type === "credit" ? "Platinum Rewards" : "Everyday Debit"}
            </p>
          </div>
          <Wifi className="size-5 rotate-90 text-white/70" />
        </div>
        <div className="mt-2 flex items-center gap-2">
          <div className="h-7 w-9 rounded-md bg-gradient-to-br from-yellow-200/90 to-yellow-400/80" />
          {frozen && (
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold backdrop-blur">
              Frozen
            </span>
          )}
        </div>
        <p className="font-mono text-lg tracking-[0.18em] tnum">•••• •••• •••• {last4}</p>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-wider text-white/50">Card Holder</p>
            <p className="text-sm font-semibold">{holderName}</p>
          </div>
          <div className="text-right">
            <p className="text-[9px] uppercase tracking-wider text-white/50">Expires</p>
            <p className="text-sm font-semibold tnum">
              {String(expMonth).padStart(2, "0")}/{String(expYear).slice(-2)}
            </p>
          </div>
          <p className="font-display text-base font-extrabold italic">{brand}</p>
        </div>
      </div>
    </div>
  );
}

export function AccountBadge({ type }: { type: string }) {
  const label: Record<string, string> = {
    checking: "Checking",
    savings: "Savings",
    credit: "Credit",
  };
  return (
    <span className="rounded-md bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
      {label[type] ?? type}
    </span>
  );
}

export function MiniAccount({ name, accountNumber, balance, type }: any) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-card p-3.5">
      <div className="flex items-center gap-3">
        <AccountBadge type={type} />
        <div>
          <p className="text-sm font-semibold">{name}</p>
          <p className="text-xs text-muted-foreground tnum">{maskAccount(accountNumber)}</p>
        </div>
      </div>
      <p className={cn("text-sm font-bold tnum", balance < 0 ? "text-foreground" : "")}>
        {fmtUSD(balance)}
      </p>
    </div>
  );
}
