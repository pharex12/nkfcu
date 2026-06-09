import { Redirect } from "wouter";
import { authClient } from "@/lib/auth";
import { Logo } from "./logo";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
        <Logo size={48} showText={false} className="animate-pulse" />
        <div className="text-sm text-muted-foreground">Securing your session…</div>
      </div>
    );
  }
  if (!session) return <Redirect to="/login" />;
  return <>{children}</>;
}
