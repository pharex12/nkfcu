import { useState } from "react";
import {
  ShieldCheck,
  Lock,
  Smartphone,
  Fingerprint,
  Monitor,
  KeyRound,
  AlertTriangle,
  Check,
  LogOut,
  MapPin,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";

const DEVICES = [
  { name: "MacBook Pro", loc: "Newport, KY", time: "Active now", current: true, icon: Monitor },
  { name: "iPhone 15 Pro", loc: "Newport, KY", time: "2 hours ago", current: false, icon: Smartphone },
  { name: "Chrome · Windows", loc: "Cincinnati, OH", time: "Yesterday", current: false, icon: Monitor },
];

export default function SecurityPage() {
  const [twoFA, setTwoFA] = useState(true);
  const [biometric, setBiometric] = useState(true);
  const [loginAlerts, setLoginAlerts] = useState(true);

  // security score
  const factors = [twoFA, biometric, loginAlerts, true];
  const score = Math.round((factors.filter(Boolean).length / factors.length) * 100);

  return (
    <AppShell title="Security">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Security score */}
        <div className="animate-fade-up card-gradient-navy relative overflow-hidden rounded-2xl p-6 text-white shadow-lift">
          <div className="absolute -right-12 -top-12 size-48 rounded-full bg-white/10 blur-3xl" />
          <div className="relative flex items-center gap-5">
            <div className="relative flex size-20 items-center justify-center">
              <svg className="size-20 -rotate-90" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="7" />
                <circle
                  cx="40" cy="40" r="34" fill="none" stroke="#4ade80" strokeWidth="7" strokeLinecap="round"
                  strokeDasharray={`${(score / 100) * 213.6} 213.6`}
                />
              </svg>
              <span className="absolute font-display text-lg font-extrabold">{score}%</span>
            </div>
            <div>
              <p className="flex items-center gap-2 font-display text-lg font-bold">
                <ShieldCheck className="size-5 text-emerald-300" /> Your account is well protected
              </p>
              <p className="mt-1 text-sm text-white/70">
                {score === 100 ? "All security features are enabled." : "Enable all features for maximum protection."}
              </p>
            </div>
          </div>
        </div>

        {/* Password */}
        <Section title="Password" desc="Last changed 3 months ago.">
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="Current password" type="password" />
            <Input label="New password" type="password" />
            <Input label="Confirm password" type="password" />
          </div>
          <Button variant="brand" className="mt-5" onClick={() => toast("Password updated", "success")}>
            <KeyRound className="size-4" /> Update password
          </Button>
        </Section>

        {/* Auth methods */}
        <Section title="Authentication" desc="Add extra layers of protection.">
          <div className="space-y-1">
            <Toggle icon={Smartphone} title="Two-factor authentication" desc="Require a code from your phone at login" on={twoFA} onToggle={() => setTwoFA((p) => !p)} recommended />
            <Toggle icon={Fingerprint} title="Biometric login" desc="Use Face ID or fingerprint on your devices" on={biometric} onToggle={() => setBiometric((p) => !p)} />
            <Toggle icon={AlertTriangle} title="Login alerts" desc="Notify me of new device sign-ins" on={loginAlerts} onToggle={() => setLoginAlerts((p) => !p)} />
          </div>
        </Section>

        {/* Devices */}
        <Section title="Active sessions" desc="Devices currently signed into your account.">
          <div className="space-y-2">
            {DEVICES.map((d) => (
              <div key={d.name} className="flex items-center gap-3 rounded-xl border border-border bg-secondary/30 p-3.5">
                <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-brand">
                  <d.icon className="size-5" />
                </div>
                <div className="flex-1">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    {d.name}
                    {d.current && <span className="rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-bold text-success">This device</span>}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3" /> {d.loc} · {d.time}
                  </p>
                </div>
                {!d.current && (
                  <button onClick={() => toast(`${d.name} signed out`, "info")} className="text-xs font-semibold text-destructive hover:underline">
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
          <Button variant="outline" className="mt-4 w-full text-destructive" onClick={() => toast("Signed out of all other devices", "success")}>
            <LogOut className="size-4" /> Sign out of all other sessions
          </Button>
        </Section>
      </div>
    </AppShell>
  );
}

function Section({ title, desc, children }: any) {
  return (
    <div className="animate-fade-up rounded-2xl border border-border bg-card p-6 shadow-card">
      <h3 className="font-display text-base font-bold">{title}</h3>
      <p className="mb-5 text-sm text-muted-foreground">{desc}</p>
      {children}
    </div>
  );
}

function Input({ label, type }: { label: string; type: string }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
        <input
          type={type}
          placeholder="••••••••"
          className="h-11 w-full rounded-lg border border-input bg-background pl-10 pr-3 text-sm outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/20"
        />
      </div>
    </div>
  );
}

function Toggle({ icon: Icon, title, desc, on, onToggle, recommended }: any) {
  return (
    <div className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-accent/30">
      <div className="flex size-9 items-center justify-center rounded-lg bg-accent text-brand">
        <Icon className="size-[18px]" />
      </div>
      <div className="flex-1">
        <p className="flex items-center gap-2 text-sm font-semibold">
          {title}
          {recommended && <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-bold text-brand">Recommended</span>}
        </p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <button onClick={onToggle} className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", on ? "bg-brand" : "bg-border")}>
        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", on ? "left-[22px]" : "left-0.5")} />
      </button>
    </div>
  );
}
