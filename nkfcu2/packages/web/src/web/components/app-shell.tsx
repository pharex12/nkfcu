import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Receipt,
  CreditCard,
  Wallet,
  Settings,
  ShieldCheck,
  Bell,
  Menu,
  X,
  LogOut,
  ChevronDown,
  Search,
  CheckCircle2,
  Info,
  AlertTriangle,
  Lock,
  HelpCircle,
  User,
} from "lucide-react";
import { authClient, clearToken } from "@/lib/auth";
import { api } from "@/lib/api";
import { relativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/accounts", label: "Accounts", icon: Wallet },
  { to: "/transactions", label: "Transactions", icon: Receipt },
  { to: "/transfer", label: "Transfer & Pay", icon: ArrowLeftRight },
  { to: "/cards", label: "Cards", icon: CreditCard },
];
const NAV_SETTINGS = [
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/security", label: "Security", icon: ShieldCheck },
];

function initials(name?: string) {
  if (!name) return "M";
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function AppShell({ children, title }: { children: React.ReactNode; title?: string }) {
  const [location, navigate] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const qc = useQueryClient();

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location]);

  // ensure demo data
  useQuery({
    queryKey: ["bootstrap"],
    queryFn: async () => (await api.bootstrap.$post()).json(),
    staleTime: Infinity,
  });

  const notifs = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => (await api.notifications.$get()).json(),
  });

  const readAll = useMutation({
    mutationFn: async () => (await api.notifications["read-all"].$post()).json(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const unread =
    notifs.data && "notifications" in notifs.data
      ? notifs.data.notifications.filter((n: any) => !n.read).length
      : 0;

  const signOut = async () => {
    await authClient.signOut();
    clearToken();
    navigate("/login");
  };

  const user = session?.user;

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-sidebar-border bg-sidebar transition-transform duration-300 lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Link to="/dashboard">
            <Logo size={34} />
          </Link>
          <button className="lg:hidden text-muted-foreground" onClick={() => setMobileOpen(false)}>
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Banking
          </p>
          {NAV.map((item) => (
            <NavItem key={item.to} {...item} active={location === item.to} />
          ))}
          <p className="px-3 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Account
          </p>
          {NAV_SETTINGS.map((item) => (
            <NavItem key={item.to} {...item} active={location === item.to} />
          ))}
        </nav>

        <div className="m-3 rounded-xl border border-sidebar-border bg-gradient-to-br from-accent to-card p-4">
          <div className="flex items-center gap-2 text-brand">
            <ShieldCheck className="size-4" />
            <span className="text-xs font-semibold">NCUA Insured</span>
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">
            Your deposits are federally insured to at least $250,000.
          </p>
        </div>
      </aside>

      {/* Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex flex-1 flex-col lg:pl-[260px]">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border glass px-4 lg:px-7">
          <button className="lg:hidden text-muted-foreground" onClick={() => setMobileOpen(true)}>
            <Menu className="size-5" />
          </button>
          <h1 className="font-display text-lg font-bold tracking-tight md:text-xl">
            {title ?? "Dashboard"}
          </h1>

          <div className="ml-auto flex items-center gap-2">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                placeholder="Search transactions…"
                onFocus={() => navigate("/transactions")}
                className="h-9 w-56 rounded-full border border-border bg-card pl-9 pr-4 text-sm outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/20"
              />
            </div>

            <ThemeToggle />

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((p) => !p);
                  setProfileOpen(false);
                }}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:text-foreground hover:bg-accent"
              >
                <Bell className="size-[18px]" />
                {unread > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="animate-scale-in absolute right-0 top-12 w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-border bg-popover shadow-lift">
                  <div className="flex items-center justify-between border-b border-border px-4 py-3">
                    <span className="font-display text-sm font-bold">Notifications</span>
                    <button
                      onClick={() => readAll.mutate()}
                      className="text-xs font-medium text-brand hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-[380px] overflow-y-auto">
                    {notifs.data && "notifications" in notifs.data && notifs.data.notifications.length > 0 ? (
                      notifs.data.notifications.map((n: any) => (
                        <div
                          key={n.id}
                          className={cn(
                            "flex gap-3 border-b border-border/60 px-4 py-3 last:border-0",
                            !n.read && "bg-accent/40",
                          )}
                        >
                          <NotifIcon kind={n.kind} />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold">{n.title}</p>
                            <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{n.body}</p>
                            <p className="mt-1 text-[10px] text-muted-foreground">
                              {relativeTime(n.createdAt)}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                        You're all caught up.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen((p) => !p);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-2.5 transition hover:bg-accent"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {initials(user?.name)}
                </span>
                <ChevronDown className="size-4 text-muted-foreground" />
              </button>
              {profileOpen && (
                <div className="animate-scale-in absolute right-0 top-12 w-64 overflow-hidden rounded-2xl border border-border bg-popover shadow-lift">
                  <div className="border-b border-border px-4 py-3">
                    <p className="truncate text-sm font-semibold">{user?.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                  <div className="p-1.5">
                    <DropItem to="/settings" icon={User} label="Profile & Settings" />
                    <DropItem to="/security" icon={Lock} label="Security Center" />
                    <DropItem to="/cards" icon={CreditCard} label="My Cards" />
                    <a
                      href="#"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition hover:bg-accent"
                    >
                      <HelpCircle className="size-4 text-muted-foreground" />
                      Help & Support
                    </a>
                  </div>
                  <div className="border-t border-border p-1.5">
                    <button
                      onClick={signOut}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/10"
                    >
                      <LogOut className="size-4" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-7">{children}</main>
      </div>
    </div>
  );
}

function NavItem({
  to,
  label,
  icon: Icon,
  active,
}: {
  to: string;
  label: string;
  icon: any;
  active: boolean;
}) {
  return (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
        active
          ? "bg-brand text-brand-foreground shadow-sm shadow-brand/20"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      <Icon className="size-[18px]" />
      {label}
    </Link>
  );
}

function DropItem({ to, icon: Icon, label }: { to: string; icon: any; label: string }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition hover:bg-accent"
    >
      <Icon className="size-4 text-muted-foreground" />
      {label}
    </Link>
  );
}

function NotifIcon({ kind }: { kind: string }) {
  const map: Record<string, JSX.Element> = {
    success: <CheckCircle2 className="size-5 text-success" />,
    info: <Info className="size-5 text-brand" />,
    alert: <AlertTriangle className="size-5 text-warning" />,
    security: <ShieldCheck className="size-5 text-warning" />,
  };
  return (
    <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-accent">
      {map[kind] ?? map.info}
    </div>
  );
}
