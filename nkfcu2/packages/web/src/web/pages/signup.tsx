import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Mail, Lock, User, Eye, EyeOff, Loader2, ArrowRight, AlertCircle, Check } from "lucide-react";
import { authClient, captureToken } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { AuthLayout, GoogleButton } from "@/components/auth-layout";
import { cn } from "@/lib/utils";

export default function SignupPage() {
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const strength = passwordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!agree) {
      setError("Please accept the terms to continue.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    const { error } = await authClient.signUp.email(
      { name, email, password },
      { onSuccess: captureToken },
    );
    setLoading(false);
    if (error) {
      setError(error.message || "Could not create account.");
      return;
    }
    navigate("/dashboard");
  };

  const google = async () => {
    await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" });
  };

  return (
    <AuthLayout title="Open your account" subtitle="Join NKFCU in minutes. No fees, no minimums.">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </div>
        )}

        <Field icon={User} label="Full name" value={name} onChange={setName} placeholder="Alex Morgan" required autoComplete="name" />
        <Field icon={User} label="Username" value={username} onChange={setUsername} placeholder="alexmorgan" autoComplete="username" />
        <Field icon={Mail} label="Email address" type="email" value={email} onChange={setEmail} placeholder="you@example.com" required autoComplete="email" />

        <div>
          <label className="mb-1.5 block text-sm font-medium">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
            <input
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              required
              autoComplete="new-password"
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
          {password && (
            <div className="mt-2">
              <div className="flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-1 flex-1 rounded-full transition-colors",
                      i < strength.score
                        ? strength.score <= 1
                          ? "bg-destructive"
                          : strength.score <= 2
                            ? "bg-warning"
                            : "bg-success"
                        : "bg-border",
                    )}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{strength.label}</p>
            </div>
          )}
        </div>

        <label className="flex cursor-pointer items-start gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
            className="mt-0.5 size-4 rounded border-input accent-brand"
          />
          <span>
            I agree to the <a href="#" className="text-brand hover:underline">Terms</a> and{" "}
            <a href="#" className="text-brand hover:underline">Privacy Policy</a>.
          </span>
        </label>

        <Button type="submit" variant="brand" size="lg" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : <>Create account <ArrowRight /></>}
        </Button>

        <div className="relative py-1 text-center">
          <span className="relative z-10 bg-background px-3 text-xs text-muted-foreground">or sign up with</span>
          <div className="absolute left-0 top-1/2 h-px w-full bg-border" />
        </div>

        <GoogleButton onClick={google} label="Sign up with Google" />
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already a member?{" "}
        <Link to="/login" className="font-semibold text-brand hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

function passwordStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ["Too weak", "Weak", "Fair", "Good", "Strong"];
  return { score, label: labels[score] };
}

function Field({ icon: Icon, label, type = "text", value, onChange, placeholder, required, autoComplete }: any) {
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
