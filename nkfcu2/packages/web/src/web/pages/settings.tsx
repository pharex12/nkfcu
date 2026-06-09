import { useState } from "react";
import { User, Mail, Phone, MapPin, Bell, Moon, Sun, Globe, CreditCard, Save } from "lucide-react";
import { authClient } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { data: session } = authClient.useSession();
  const { theme, setTheme } = useTheme();
  const user = session?.user;

  const [name, setName] = useState(user?.name ?? "");
  const [email] = useState(user?.email ?? "");
  const [phone, setPhone] = useState("(859) 555-0142");
  const [address, setAddress] = useState("100 Riverfront Pl, Newport, KY 41071");

  const [prefs, setPrefs] = useState({
    txAlerts: true,
    marketing: false,
    statements: true,
    lowBalance: true,
  });

  return (
    <AppShell title="Settings">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Profile */}
        <Section title="Profile information" desc="Update your personal details on file.">
          <div className="flex items-center gap-4">
            <span className="flex size-16 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
              {(user?.name ?? "M").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
            </span>
            <div>
              <p className="font-display font-bold">{user?.name}</p>
              <p className="text-sm text-muted-foreground">Member since {new Date().getFullYear()}</p>
              <button className="mt-1 text-xs font-medium text-brand hover:underline">Change photo</button>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field icon={User} label="Full name" value={name} onChange={setName} />
            <Field icon={Mail} label="Email" value={email} onChange={() => {}} disabled />
            <Field icon={Phone} label="Phone" value={phone} onChange={setPhone} />
            <Field icon={MapPin} label="Address" value={address} onChange={setAddress} />
          </div>
          <Button variant="brand" className="mt-5" onClick={() => toast("Profile updated", "success")}>
            <Save className="size-4" /> Save changes
          </Button>
        </Section>

        {/* Appearance */}
        <Section title="Appearance" desc="Choose how NKFCU looks to you.">
          <div className="grid grid-cols-2 gap-3 sm:max-w-xs">
            <ThemeOption active={theme === "light"} onClick={() => setTheme("light")} icon={Sun} label="Light" />
            <ThemeOption active={theme === "dark"} onClick={() => setTheme("dark")} icon={Moon} label="Dark" />
          </div>
        </Section>

        {/* Notifications */}
        <Section title="Notifications" desc="Control what you hear from us.">
          <div className="space-y-1">
            <Pref icon={Bell} title="Transaction alerts" desc="Get notified on every transaction" on={prefs.txAlerts} onToggle={() => setPrefs((p) => ({ ...p, txAlerts: !p.txAlerts }))} />
            <Pref icon={CreditCard} title="Low balance warnings" desc="Alert me when balance is low" on={prefs.lowBalance} onToggle={() => setPrefs((p) => ({ ...p, lowBalance: !p.lowBalance }))} />
            <Pref icon={Mail} title="Monthly statements" desc="Email me my statements" on={prefs.statements} onToggle={() => setPrefs((p) => ({ ...p, statements: !p.statements }))} />
            <Pref icon={Globe} title="Marketing & offers" desc="News, products, and promotions" on={prefs.marketing} onToggle={() => setPrefs((p) => ({ ...p, marketing: !p.marketing }))} />
          </div>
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

function Field({ icon: Icon, label, value, onChange, disabled }: any) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="h-11 w-full rounded-lg border border-input bg-background pl-10 pr-3 text-sm outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/20 disabled:opacity-60"
        />
      </div>
    </div>
  );
}

function ThemeOption({ active, onClick, icon: Icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-xl border-2 px-4 py-3 text-sm font-semibold transition",
        active ? "border-brand bg-accent text-brand" : "border-border hover:bg-accent",
      )}
    >
      <Icon className="size-4" /> {label}
    </button>
  );
}

function Pref({ icon: Icon, title, desc, on, onToggle }: any) {
  return (
    <div className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-accent/30">
      <div className="flex size-9 items-center justify-center rounded-lg bg-accent text-brand">
        <Icon className="size-[18px]" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <button onClick={onToggle} className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", on ? "bg-brand" : "bg-border")}>
        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", on ? "left-[22px]" : "left-0.5")} />
      </button>
    </div>
  );
}
