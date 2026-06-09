import { useState } from "react";
import { Link } from "wouter";
import { Mail, Loader2, ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthLayout } from "@/components/auth-layout";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Demo flow: simulate reset email dispatch
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 1100);
  };

  if (sent) {
    return (
      <AuthLayout title="Check your inbox" subtitle="We've sent password reset instructions.">
        <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-card">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/10">
            <CheckCircle2 className="size-7 text-success" />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            If an account exists for <span className="font-semibold text-foreground">{email}</span>,
            you'll receive a secure link to reset your password within a few minutes.
          </p>
        </div>
        <Link to="/login">
          <Button variant="outline" size="lg" className="mt-5 w-full">
            <ArrowLeft /> Back to sign in
          </Button>
        </Link>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Didn't get it?{" "}
          <button onClick={() => setSent(false)} className="font-semibold text-brand hover:underline">
            Try again
          </button>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Reset your password" subtitle="Enter your email and we'll send you a reset link.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium">Email address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              className="h-11 w-full rounded-lg border border-input bg-card pl-10 pr-3 text-sm outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/20"
            />
          </div>
        </div>

        <Button type="submit" variant="brand" size="lg" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : <>Send reset link <ArrowRight /></>}
        </Button>

        <Link to="/login">
          <Button variant="ghost" size="lg" className="w-full">
            <ArrowLeft /> Back to sign in
          </Button>
        </Link>
      </form>
    </AuthLayout>
  );
}
