import { Link } from "wouter";
import {
  ShieldCheck,
  Lock,
  TrendingUp,
  Smartphone,
  ArrowRight,
  CheckCircle2,
  Building2,
  CreditCard,
  PiggyBank,
  BarChart3,
  Fingerprint,
  Headphones,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { VirtualCard } from "@/components/banking";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-border glass">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
          <Logo size={36} />
          <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex">
            <a href="#features" className="transition hover:text-foreground">Personal</a>
            <a href="#security" className="transition hover:text-foreground">Security</a>
            <a href="#about" className="transition hover:text-foreground">About</a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/login">
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                Sign in
              </Button>
            </Link>
            <Link to="/signup">
              <Button variant="brand" size="sm">
                Open account
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-50" />
        <div className="absolute left-1/2 top-0 h-[420px] w-[800px] -translate-x-1/2 rounded-full bg-brand/10 blur-[120px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:py-24 lg:grid-cols-2">
          <div>
            <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">
              <ShieldCheck className="size-3.5 text-brand" />
              NCUA Insured · 256-bit encryption
            </div>
            <h1 className="animate-fade-up delay-1 mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight md:text-6xl">
              Banking built on <span className="text-brand">trust.</span>
            </h1>
            <p className="animate-fade-up delay-2 mt-5 max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
              Northern Kentucky Federal Credit Union gives you secure checking, high-yield savings,
              and powerful money insights — all in one elegant platform.
            </p>
            <div className="animate-fade-up delay-3 mt-7 flex flex-wrap gap-3">
              <Link to="/signup">
                <Button variant="brand" size="lg" className="group">
                  Open an account
                  <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg">
                  Sign in to banking
                </Button>
              </Link>
            </div>
            <div className="animate-fade-up delay-4 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="size-4 text-success" /> No monthly fees</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="size-4 text-success" /> 4.30% APY savings</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="size-4 text-success" /> 60k+ free ATMs</span>
            </div>
          </div>

          <div className="animate-fade-up delay-3 relative mx-auto w-full max-w-md">
            <div className="absolute inset-0 -rotate-6 rounded-[28px] bg-gradient-to-br from-brand/20 to-transparent blur-xl" />
            <div className="relative rounded-[28px] border border-border bg-card p-5 shadow-lift">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Total balance</p>
                  <p className="font-display text-2xl font-extrabold tnum">$33,071.42</p>
                </div>
                <span className="flex items-center gap-1 rounded-full bg-success/10 px-2 py-1 text-xs font-semibold text-success">
                  <TrendingUp className="size-3.5" /> +2.4%
                </span>
              </div>
              <div className="mt-4">
                <VirtualCard
                  brand="Visa"
                  last4="4821"
                  holderName="ALEX MORGAN"
                  expMonth={7}
                  expYear={2030}
                  gradient="navy"
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-secondary/50 p-3">
                  <p className="text-[11px] text-muted-foreground">Checking</p>
                  <p className="font-bold tnum">$8,421.42</p>
                </div>
                <div className="rounded-xl border border-border bg-secondary/50 p-3">
                  <p className="text-[11px] text-muted-foreground">Savings</p>
                  <p className="font-bold tnum">$24,650.00</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-border bg-card/50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-8 md:grid-cols-4">
          {[
            { v: "250k+", l: "Members served" },
            { v: "$4.2B", l: "Assets managed" },
            { v: "60k+", l: "Surcharge-free ATMs" },
            { v: "A+", l: "Financial rating" },
          ].map((s) => (
            <div key={s.l} className="text-center">
              <p className="font-display text-2xl font-extrabold text-brand md:text-3xl">{s.v}</p>
              <p className="mt-1 text-xs text-muted-foreground md:text-sm">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand">Everything you need</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
            A complete banking platform
          </h2>
          <p className="mt-3 text-muted-foreground">
            Manage accounts, move money, and understand your spending — all with bank-grade security.
          </p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            { icon: Building2, t: "Smart Checking", d: "Fee-free checking with real-time balances, instant alerts, and direct deposit up to 2 days early." },
            { icon: PiggyBank, t: "High-Yield Savings", d: "Earn 4.30% APY with automatic round-ups and goal-based savings buckets." },
            { icon: CreditCard, t: "Platinum Rewards Card", d: "Unlimited cashback, zero foreign transaction fees, and instant card freeze controls." },
            { icon: BarChart3, t: "Spending Insights", d: "Automatic categorization, monthly trends, and budget tracking that actually helps." },
            { icon: Smartphone, t: "Move Money Fast", d: "Send transfers, pay bills, and schedule payments in seconds across all your accounts." },
            { icon: Headphones, t: "Member Support", d: "Real humans, available around the clock. Federal credit union service you can trust." },
          ].map((f, i) => (
            <div
              key={f.t}
              className="group rounded-2xl border border-border bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-accent text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                <f.icon className="size-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold">{f.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Security */}
      <section id="security" className="border-y border-border bg-card/40">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand">Security first</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
              Your money is protected at every layer
            </h2>
            <p className="mt-3 text-muted-foreground">
              We combine federal insurance with modern security so you can bank with total confidence.
            </p>
            <div className="mt-7 space-y-4">
              {[
                { icon: ShieldCheck, t: "NCUA insured to $250,000", d: "Deposits backed by the full faith of the U.S. government." },
                { icon: Lock, t: "256-bit AES encryption", d: "Every session and transaction is encrypted end-to-end." },
                { icon: Fingerprint, t: "Biometric & 2FA login", d: "Secure access with face, fingerprint, and one-time codes." },
              ].map((s) => (
                <div key={s.t} className="flex gap-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-brand">
                    <s.icon className="size-5" />
                  </div>
                  <div>
                    <p className="font-semibold">{s.t}</p>
                    <p className="text-sm text-muted-foreground">{s.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="rounded-3xl border border-border bg-card p-8 shadow-lift">
              <div className="flex items-center justify-center">
                <div className="relative flex size-28 items-center justify-center rounded-full bg-accent">
                  <ShieldCheck className="size-12 text-brand" />
                  <span className="absolute inset-0 animate-ping rounded-full border border-brand/30" />
                </div>
              </div>
              <p className="mt-6 text-center font-display text-lg font-bold">Bank-grade protection</p>
              <p className="mt-2 text-center text-sm text-muted-foreground">
                Continuous fraud monitoring and instant alerts keep your accounts safe 24/7.
              </p>
              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                {["NCUA", "AES-256", "SOC 2"].map((b) => (
                  <div key={b} className="rounded-xl border border-border bg-secondary/50 py-3 text-xs font-bold">
                    {b}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="about" className="mx-auto max-w-7xl px-5 py-20">
        <div className="card-gradient-navy relative overflow-hidden rounded-3xl px-8 py-14 text-center text-white shadow-lift">
          <div className="absolute -right-20 -top-20 size-72 rounded-full bg-white/10 blur-3xl" />
          <h2 className="relative font-display text-3xl font-extrabold tracking-tight md:text-4xl">
            Ready to bank with confidence?
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-white/80">
            Open your NKFCU account in minutes. No monthly fees, no minimums, no surprises.
          </p>
          <div className="relative mt-7 flex justify-center gap-3">
            <Link to="/signup">
              <Button size="lg" className="bg-white text-navy hover:bg-white/90">
                Get started free
                <ArrowRight />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto max-w-7xl px-5 py-12">
          <div className="flex flex-col justify-between gap-8 md:flex-row">
            <div className="max-w-xs">
              <Logo size={36} />
              <p className="mt-3 text-sm text-muted-foreground">
                Northern Kentucky Federal Credit Union. Banking built on trust.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <ShieldCheck className="size-4 text-brand" /> Federally insured by NCUA
              </div>
            </div>
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
              {[
                { h: "Personal", items: ["Checking", "Savings", "Credit Cards", "Loans"] },
                { h: "Company", items: ["About", "Careers", "Newsroom", "Contact"] },
                { h: "Legal", items: ["Privacy", "Terms", "Disclosures", "Security"] },
              ].map((col) => (
                <div key={col.h}>
                  <p className="text-sm font-semibold">{col.h}</p>
                  <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                    {col.items.map((it) => (
                      <li key={it}>
                        <a href="#" className="transition hover:text-foreground">{it}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-10 border-t border-border pt-6 text-xs text-muted-foreground">
            <p>
              © {new Date().getFullYear()} Northern Kentucky Federal Credit Union. Routing #042100175.
              This is a demonstration platform with simulated data. NMLS #000000. Equal Housing Lender.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
