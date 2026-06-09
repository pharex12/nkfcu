import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, AlertCircle } from "lucide-react";
import { authClient, captureToken } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { AuthLayout, GoogleButton } from "@/components/auth-layout";

export default function LoginPage() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await authClient.signIn.email(
      { email, password, rememberMe: remember },
      { onSuccess: captureToken },
    );
    setLoading(false);
    if (error) {
      setError(error.message || "Invalid email or password.");
      return;
    }
    navigate("/dashboard");
  };

  const google = async () => {
    await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" });
  };

  const demoFill = () => {
    setEmail("demo@nkfcu.com");
    setPassword("Demo1234!");
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to access your secure banking dashboard.">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </div>
        )}

        <Field
          icon={Mail}
          label="Email address"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          required
          autoComplete="email"
        />

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-sm font-medium">Password</label>
            <Link to="/forgot-password" className="text-xs font-medium text-brand hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
            <input
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
              className="h-11 w-full rounded-lg border border-input bg-card pl-10 pr-10 text-sm outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/20"
            />
            <button
              type="button"
              onClick={() => setShow((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
            </button>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="size-4 rounded border-input accent-brand"
          />
          Keep me signed in
        </label>

        <Button type="submit" variant="brand" size="lg" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : <>Sign in <ArrowRight /></>}
        </Button>

        <div className="relative py-1 text-center">
          <span className="relative z-10 bg-background px-3 text-xs text-muted-foreground">or continue with</span>
          <div className="absolute left-0 top-1/2 h-px w-full bg-border" />
        </div>

        <GoogleButton onClick={google} label="Sign in with Google" />

        <button
          type="button"
          onClick={demoFill}
          className="w-full text-center text-xs text-muted-foreground hover:text-brand"
        >
          Try demo credentials
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to NKFCU?{" "}
        <Link to="/signup" className="font-semibold text-brand hover:underline">
          Open an account
        </Link>
      </p>
    </AuthLayout>
  );
}

function Field({
  icon: Icon,
  label,
  type,
  value,
  onChange,
  placeholder,
  required,
  autoComplete,
}: any) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          className="h-11 w-full rounded-lg border border-input bg-card pl-10 pr-3 text-sm outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/20"
        />
      </div>
    </div>
  );
}
