import { Link } from "wouter";
import { ShieldCheck, Lock, CheckCircle2 } from "lucide-react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

export function AuthLayout({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Left brand panel */}
      <div className="card-gradient-navy relative hidden w-1/2 flex-col justify-between overflow-hidden p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 size-96 rounded-full bg-brand/30 blur-3xl" />
        <div className="absolute inset-0 grid-bg opacity-10" />
        <Link to="/" className="relative z-10">
          <div className="flex items-center gap-2.5">
            <img src="/logo-mark-transparent.png" alt="NKFCU" className="size-9 brightness-0 invert" />
            <div className="leading-tight">
              <div className="font-display text-base font-extrabold">NKFCU</div>
              <div className="text-[9px] uppercase tracking-[0.14em] text-white/60">Federal Credit Union</div>
            </div>
          </div>
        </Link>

        <div className="relative z-10 max-w-md">
          <h2 className="font-display text-3xl font-extrabold leading-tight">
            Secure banking, designed around your peace of mind.
          </h2>
          <div className="mt-8 space-y-4">
            {[
              { icon: ShieldCheck, t: "NCUA Insured", d: "Deposits protected to $250,000." },
              { icon: Lock, t: "256-bit encryption", d: "Every session secured end-to-end." },
              { icon: CheckCircle2, t: "24/7 fraud monitoring", d: "We watch your accounts so you don't have to." },
            ].map((f) => (
              <div key={f.t} className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-lg bg-white/10 backdrop-blur">
                  <f.icon className="size-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{f.t}</p>
                  <p className="text-xs text-white/60">{f.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/50">
          © {new Date().getFullYear()} Northern Kentucky Federal Credit Union · Member NCUA
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex w-full flex-col lg:w-1/2">
        <div className="flex items-center justify-between p-5">
          <Link to="/" className="lg:hidden">
            <Logo size={32} />
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 pb-10">
          <div className="animate-fade-up w-full max-w-sm">
            <h1 className="font-display text-2xl font-extrabold tracking-tight">{title}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
            <div className="mt-7">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function GoogleButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-border bg-card py-2.5 text-sm font-semibold transition hover:bg-accent"
    >
      <svg className="size-[18px]" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
        <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
        <path fill="#EA4335" d="M12 4.75c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.46 14.97.5 12 .5A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 6.93 9.14 4.75 12 4.75Z" />
      </svg>
      {label}
    </button>
  );
}
