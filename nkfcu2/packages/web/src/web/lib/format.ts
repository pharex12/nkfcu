export function fmtUSD(n: number, opts?: { sign?: boolean }): string {
  const abs = Math.abs(n);
  const str = abs.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (opts?.sign) return (n < 0 ? "-" : "+") + str;
  return (n < 0 ? "-" : "") + str;
}

export function fmtCompact(n: number): string {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  });
}

export function fmtDate(d: string | Date): string {
  const date = new Date(d);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function fmtDateTime(d: string | Date): string {
  const date = new Date(d);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function relativeTime(d: string | Date): string {
  const date = new Date(d);
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return fmtDate(date);
}

export function maskAccount(num: string): string {
  return "•••• " + num.slice(-4);
}

export const txMeta: Record<
  string,
  { label: string }
> = {
  deposit: { label: "Deposit" },
  withdrawal: { label: "Withdrawal" },
  transfer: { label: "Transfer" },
  card_payment: { label: "Card Payment" },
  utility: { label: "Utility / Bill" },
  salary: { label: "Salary" },
};
