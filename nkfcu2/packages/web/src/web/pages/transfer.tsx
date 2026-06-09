import { useEffect, useRef, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowLeftRight,
  Zap,
  Loader2,
  CheckCircle2,
  Building2,
  Send,
  ShieldCheck,
  Lock,
  X,
  Smartphone,
  ArrowLeft,
} from "lucide-react";
import { api } from "@/lib/api";
import { fmtUSD } from "@/lib/format";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";

const PAYEES = ["Duke Energy", "Spectrum Internet", "AT&T Wireless", "Kentucky American Water", "Cincinnati Bell"];

const BANKS = [
  "JPMorgan Chase",
  "Bank of America",
  "Wells Fargo",
  "Citibank",
  "U.S. Bank",
  "PNC Bank",
  "Capital One",
  "TD Bank",
  "Truist Bank",
  "Fifth Third Bank",
  "Goldman Sachs",
  "Morgan Stanley",
];

const VALID_PIN = "2325";
const VALID_OTP = "091538";

export default function TransferPage() {
  const [tab, setTab] = useState<"transfer" | "external" | "bill">("transfer");

  return (
    <AppShell title="Transfer & Pay">
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="animate-fade-up grid grid-cols-3 gap-2 rounded-xl border border-border bg-card p-1.5 shadow-card">
          <TabBtn active={tab === "transfer"} onClick={() => setTab("transfer")} icon={ArrowLeftRight} label="Between accounts" />
          <TabBtn active={tab === "external"} onClick={() => setTab("external")} icon={Send} label="Send to someone" />
          <TabBtn active={tab === "bill"} onClick={() => setTab("bill")} icon={Zap} label="Pay a bill" />
        </div>
        {tab === "transfer" && <TransferForm />}
        {tab === "external" && <ExternalTransferFlow />}
        {tab === "bill" && <BillForm />}
      </div>
    </AppShell>
  );
}

function TabBtn({ active, onClick, icon: Icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-1 py-2.5 text-xs font-semibold transition sm:text-sm",
        active ? "bg-brand text-white shadow-sm" : "text-muted-foreground hover:bg-accent",
      )}
    >
      <Icon className="size-4 shrink-0" /> <span className="truncate">{label}</span>
    </button>
  );
}

function TransferForm() {
  const qc = useQueryClient();
  const accounts = useQuery({ queryKey: ["accounts"], queryFn: async () => (await api.accounts.$get()).json() });
  const list: any[] = accounts.data && "accounts" in accounts.data ? accounts.data.accounts : [];

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (list.length && !from) {
      setFrom(list[0].id);
      setTo(list[1]?.id ?? "");
    }
  }, [list, from]);

  const transfer = useMutation({
    mutationFn: async () => {
      const res = await api.transfer.$post({
        json: { fromAccountId: from, toAccountId: to, amount: Number(amount), note },
      });
      if (!res.ok) throw new Error((await res.json() as any).message || "Transfer failed");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries();
      setDone(true);
      toast("Transfer completed", "success");
      setAmount("");
      setNote("");
      setTimeout(() => setDone(false), 2500);
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const fromAcc = list.find((a) => a.id === from);

  return (
    <div className="animate-fade-up delay-1 rounded-2xl border border-border bg-card p-6 shadow-card">
      <div className="space-y-4">
        <AccountSelect label="From account" value={from} onChange={setFrom} list={list} />
        <div className="flex justify-center">
          <div className="flex size-9 items-center justify-center rounded-full border border-border bg-secondary">
            <ArrowDown className="size-4 text-brand" />
          </div>
        </div>
        <AccountSelect label="To account" value={to} onChange={setTo} list={list.filter((a) => a.id !== from)} />

        <div>
          <label className="mb-1.5 block text-sm font-medium">Amount</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-muted-foreground">$</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="h-14 w-full rounded-xl border border-input bg-background pl-9 pr-4 text-2xl font-bold tnum outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/20"
            />
          </div>
          {fromAcc && (
            <p className="mt-1.5 text-xs text-muted-foreground">
              Available: <span className="font-semibold tnum">{fmtUSD(fromAcc.type === "credit" ? Math.abs(fromAcc.balance) : fromAcc.balance)}</span>
            </p>
          )}
          <div className="mt-2 flex gap-2">
            {[50, 100, 250, 500].map((v) => (
              <button
                key={v}
                onClick={() => setAmount(String(v))}
                className="rounded-lg border border-border bg-secondary/40 px-3 py-1 text-xs font-semibold transition hover:bg-accent"
              >
                ${v}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">Note (optional)</label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What's this for?"
            className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/20"
          />
        </div>

        <Button
          variant="brand"
          size="lg"
          className="w-full"
          disabled={transfer.isPending || !amount || !from || !to || from === to}
          onClick={() => transfer.mutate()}
        >
          {transfer.isPending ? <Loader2 className="animate-spin" /> : done ? <><CheckCircle2 /> Sent</> : "Review & send"}
        </Button>
      </div>
    </div>
  );
}

function BillForm() {
  const qc = useQueryClient();
  const accounts = useQuery({ queryKey: ["accounts"], queryFn: async () => (await api.accounts.$get()).json() });
  const list: any[] = accounts.data && "accounts" in accounts.data ? accounts.data.accounts : [];

  const [accountId, setAccountId] = useState("");
  const [payee, setPayee] = useState(PAYEES[0]);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (list.length && !accountId) setAccountId(list[0].id);
  }, [list, accountId]);

  const pay = useMutation({
    mutationFn: async () => {
      const res = await api["pay-bill"].$post({ json: { accountId, payee, amount: Number(amount) } });
      if (!res.ok) throw new Error((await res.json() as any).message || "Payment failed");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries();
      toast(`Paid ${payee}`, "success");
      setAmount("");
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  return (
    <div className="animate-fade-up delay-1 rounded-2xl border border-border bg-card p-6 shadow-card">
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium">Payee</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {PAYEES.map((p) => (
              <button
                key={p}
                onClick={() => setPayee(p)}
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-xs font-semibold transition",
                  payee === p ? "border-brand bg-accent text-brand" : "border-border hover:bg-accent",
                )}
              >
                <Building2 className="size-4 shrink-0" />
                <span className="truncate">{p}</span>
              </button>
            ))}
          </div>
        </div>

        <AccountSelect label="Pay from" value={accountId} onChange={setAccountId} list={list} />

        <div>
          <label className="mb-1.5 block text-sm font-medium">Amount</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-muted-foreground">$</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="h-14 w-full rounded-xl border border-input bg-background pl-9 pr-4 text-2xl font-bold tnum outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/20"
            />
          </div>
        </div>

        <Button variant="brand" size="lg" className="w-full" disabled={pay.isPending || !amount} onClick={() => pay.mutate()}>
          {pay.isPending ? <Loader2 className="animate-spin" /> : "Pay bill"}
        </Button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// External transfer flow: form → PIN modal → OTP screen → success
// ─────────────────────────────────────────────────────────────────────────
type Stage = "form" | "otp" | "success";

function ExternalTransferFlow() {
  const qc = useQueryClient();
  const accounts = useQuery({ queryKey: ["accounts"], queryFn: async () => (await api.accounts.$get()).json() });
  const list: any[] = accounts.data && "accounts" in accounts.data ? accounts.data.accounts : [];

  const [from, setFrom] = useState("");
  const [amount, setAmount] = useState("");
  const [bank, setBank] = useState("");
  const [acctNumber, setAcctNumber] = useState("");
  const [recipient, setRecipient] = useState("");

  const [stage, setStage] = useState<Stage>("form");
  const [pinOpen, setPinOpen] = useState(false);

  useEffect(() => {
    if (list.length && !from) setFrom(list[0].id);
  }, [list, from]);

  const fromAcc = list.find((a) => a.id === from);
  const amt = Number(amount);
  const formValid =
    from && amt > 0 && bank && acctNumber.replace(/\s/g, "").length >= 6 && recipient.trim().length >= 2;

  function resetAll() {
    setAmount("");
    setBank("");
    setAcctNumber("");
    setRecipient("");
    setStage("form");
  }

  if (stage === "success") {
    return (
      <div className="animate-fade-up rounded-2xl border border-border bg-card p-8 text-center shadow-card">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-success/10">
          <CheckCircle2 className="size-9 text-success" />
        </div>
        <h3 className="mt-4 text-xl font-bold">Transfer successful</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {fmtUSD(amt)} sent to <span className="font-semibold text-foreground">{recipient}</span>
        </p>
        <div className="mx-auto mt-5 max-w-sm space-y-2 rounded-xl border border-border bg-secondary/40 p-4 text-left text-sm">
          <Row k="Recipient" v={recipient} />
          <Row k="Bank" v={bank} />
          <Row k="Account" v={"•••• " + acctNumber.replace(/\s/g, "").slice(-4)} />
          <Row k="Amount" v={fmtUSD(amt)} bold />
          <Row k="Reference" v={"NKFCU" + Math.random().toString().slice(2, 11)} />
        </div>
        <Button variant="brand" size="lg" className="mt-6 w-full" onClick={resetAll}>
          Make another transfer
        </Button>
      </div>
    );
  }

  if (stage === "otp") {
    return (
      <OtpScreen
        onBack={() => setStage("form")}
        onVerified={() => {
          qc.invalidateQueries();
          setStage("success");
          toast("Transfer completed", "success");
        }}
      />
    );
  }

  return (
    <>
      <div className="animate-fade-up delay-1 rounded-2xl border border-border bg-card p-6 shadow-card">
        <div className="space-y-4">
          <AccountSelect label="From account" value={from} onChange={setFrom} list={list} />

          <div>
            <label className="mb-1.5 block text-sm font-medium">Transfer amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-muted-foreground">$</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="h-14 w-full rounded-xl border border-input bg-background pl-9 pr-4 text-2xl font-bold tnum outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/20"
              />
            </div>
            {fromAcc && (
              <p className="mt-1.5 text-xs text-muted-foreground">
                Available: <span className="font-semibold tnum">{fmtUSD(fromAcc.type === "credit" ? Math.abs(fromAcc.balance) : fromAcc.balance)}</span>
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Recipient bank</label>
            <div className="relative">
              <Building2 className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <select
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className={cn(
                  "h-12 w-full appearance-none rounded-xl border border-input bg-background pl-10 pr-4 text-sm font-medium outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/20",
                  !bank && "text-muted-foreground",
                )}
              >
                <option value="">Select recipient bank</option>
                {BANKS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Recipient account number</label>
            <input
              inputMode="numeric"
              value={acctNumber}
              onChange={(e) => setAcctNumber(e.target.value.replace(/[^0-9\s]/g, "").slice(0, 19))}
              placeholder="0000 0000 0000"
              className="h-12 w-full rounded-xl border border-input bg-background px-4 text-sm font-medium tracking-wide tnum outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Recipient name</label>
            <input
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="e.g. James Anderson"
              className="h-12 w-full rounded-xl border border-input bg-background px-4 text-sm font-medium outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/20"
            />
          </div>

          <Button variant="brand" size="lg" className="w-full" disabled={!formValid} onClick={() => setPinOpen(true)}>
            Transfer now
          </Button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 text-success" /> Protected by two-factor verification
          </p>
        </div>
      </div>

      {pinOpen && (
        <PinModal
          onClose={() => setPinOpen(false)}
          onSuccess={() => {
            setPinOpen(false);
            setStage("otp");
          }}
        />
      )}
    </>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{k}</span>
      <span className={cn("text-right", bold ? "font-bold tnum" : "font-medium")}>{v}</span>
    </div>
  );
}

// ── Step 1: Secure 4-digit transaction PIN ────────────────────────────────
function PinModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  function setDigit(i: number, val: string) {
    const v = val.replace(/[^0-9]/g, "").slice(-1);
    const next = [...digits];
    next[i] = v;
    setDigits(next);
    setError("");
    if (v && i < 3) refs.current[i + 1]?.focus();
  }

  function onKey(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
  }

  function submit() {
    const pin = digits.join("");
    if (pin.length !== 4) {
      setError("Please enter your 4-digit transaction PIN.");
      return;
    }
    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      if (pin === VALID_PIN) {
        onSuccess();
      } else {
        setError("Invalid Transaction PIN. Please try again.");
        setDigits(["", "", "", ""]);
        refs.current[0]?.focus();
      }
    }, 700);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
      <div className="animate-scale-in w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex size-12 items-center justify-center rounded-xl bg-brand/10">
            <Lock className="size-6 text-brand" />
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-accent">
            <X className="size-5" />
          </button>
        </div>
        <h3 className="mt-4 text-lg font-bold">Transaction PIN</h3>
        <p className="mt-1 text-sm text-muted-foreground">Enter your secure 4-digit transaction PIN to authorize this transfer.</p>

        <div className="mt-6 flex justify-center gap-3">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => (refs.current[i] = el)}
              type="password"
              inputMode="numeric"
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => onKey(i, e)}
              className={cn(
                "size-14 rounded-xl border bg-background text-center text-2xl font-bold outline-none transition focus:ring-2",
                error ? "border-destructive/60 focus:ring-destructive/20" : "border-input focus:border-brand/50 focus:ring-brand/20",
              )}
            />
          ))}
        </div>

        {error && <p className="mt-3 text-center text-sm font-medium text-destructive">{error}</p>}

        <Button variant="brand" size="lg" className="mt-6 w-full" disabled={verifying} onClick={submit}>
          {verifying ? <Loader2 className="animate-spin" /> : "Verify PIN"}
        </Button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="size-3.5 text-success" /> Your PIN is encrypted end-to-end
        </p>
      </div>
    </div>
  );
}

// ── Step 2–4: OTP verification screen ─────────────────────────────────────
function OtpScreen({ onBack, onVerified }: { onBack: () => void; onVerified: () => void }) {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [seconds, setSeconds] = useState(60);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  function setDigit(i: number, val: string) {
    const v = val.replace(/[^0-9]/g, "").slice(-1);
    const next = [...code];
    next[i] = v;
    setCode(next);
    setError("");
    if (v && i < 5) refs.current[i + 1]?.focus();
  }

  function onKey(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !code[i] && i > 0) refs.current[i - 1]?.focus();
  }

  function onPaste(e: React.ClipboardEvent) {
    const text = e.clipboardData.getData("text").replace(/[^0-9]/g, "").slice(0, 6);
    if (text) {
      e.preventDefault();
      const next = text.split("");
      while (next.length < 6) next.push("");
      setCode(next);
      refs.current[Math.min(text.length, 5)]?.focus();
    }
  }

  function verify() {
    const otp = code.join("");
    if (otp.length !== 6) {
      setError("Please enter the complete 6-digit code.");
      return;
    }
    setVerifying(true);
    // verify against the issued one-time code
    setTimeout(() => {
      setVerifying(false);
      if (otp !== VALID_OTP) {
        setCode(["", "", "", "", "", ""]);
        refs.current[0]?.focus();
        setError("Wrong code. Please check the code and try again.");
        return;
      }
      onVerified();
    }, 900);
  }

  function resend() {
    setSeconds(60);
    setCode(["", "", "", "", "", ""]);
    setError("");
    refs.current[0]?.focus();
    toast("A new verification code has been sent", "success");
  }

  return (
    <div className="animate-fade-up rounded-2xl border border-border bg-card shadow-card">
      {/* Header banner */}
      <div className="card-gradient-navy relative overflow-hidden rounded-t-2xl px-6 py-7 text-white">
        <div className="absolute -right-6 -top-6 size-28 rounded-full bg-white/5" />
        <div className="absolute -bottom-10 -left-4 size-28 rounded-full bg-white/5" />
        <button
          onClick={onBack}
          className="absolute left-4 top-4 flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="size-3.5" /> Back
        </button>
        <div className="mx-auto mt-2 flex size-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20 backdrop-blur">
          <ShieldCheck className="size-7" />
        </div>
        <h3 className="mt-4 text-center text-lg font-bold">Verification Required</h3>
        <p className="mx-auto mt-1 max-w-xs text-center text-sm text-white/75">
          For your security, a 6-digit verification code has been sent to your registered mobile number.
        </p>
      </div>

      <div className="p-6">
        <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-secondary/40 px-4 py-3">
          <Smartphone className="size-4 text-brand" />
          <span className="text-sm font-semibold tracking-wide tnum">XXX XXX XX22</span>
        </div>

        <div className="mt-6 flex justify-center gap-2 sm:gap-3" onPaste={onPaste}>
          {code.map((d, i) => (
            <input
              key={i}
              ref={(el) => (refs.current[i] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => onKey(i, e)}
              className={cn(
                "size-11 rounded-xl border bg-background text-center text-xl font-bold outline-none transition focus:ring-2 sm:size-12",
                error ? "border-destructive/60 focus:ring-destructive/20" : "border-input focus:border-brand/50 focus:ring-brand/20",
              )}
            />
          ))}
        </div>

        {error && <p className="mt-3 text-center text-sm font-medium text-destructive">{error}</p>}

        <Button variant="brand" size="lg" className="mt-6 w-full" disabled={verifying} onClick={verify}>
          {verifying ? <Loader2 className="animate-spin" /> : <><Lock className="size-4" /> Verify &amp; Send</>}
        </Button>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-sm">
          <span className="text-muted-foreground">Didn't receive it?</span>
          {seconds > 0 ? (
            <span className="font-medium text-muted-foreground tnum">Resend in 0:{String(seconds).padStart(2, "0")}</span>
          ) : (
            <button onClick={resend} className="font-semibold text-brand transition hover:underline">
              Resend Code
            </button>
          )}
        </div>

        <p className="mt-5 flex items-center justify-center gap-1.5 border-t border-border pt-4 text-xs text-muted-foreground">
          <Lock className="size-3.5" /> NKFCU will never ask for this code by phone or email.
        </p>
      </div>
    </div>
  );
}

function AccountSelect({ label, value, onChange, list }: any) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-12 w-full appearance-none rounded-xl border border-input bg-background px-4 text-sm font-medium outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/20"
        >
          {list.map((a: any) => (
            <option key={a.id} value={a.id}>
              {a.name} · •••• {a.accountNumber.slice(-4)} · {fmtUSD(a.type === "credit" ? Math.abs(a.balance) : a.balance)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
