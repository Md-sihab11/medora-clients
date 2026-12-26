"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Stethoscope,
  X,
} from "lucide-react";
import { useAuth, dashboardPathFor } from "@/lib/auth";
import { navForRole, ROLE_LABEL } from "@/lib/dashboard-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";

function Brand({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <Link href="/" aria-label="Medora home" className="group flex items-center gap-2.5">
      <span className={`flex shrink-0 items-center justify-center rounded-xl bg-white/15 text-emerald-100 ring-1 ring-white/20 transition group-hover:bg-white/25 ${collapsed ? "size-8" : "size-9"}`}>
        <Stethoscope size={collapsed ? 17 : 19} strokeWidth={2.3} />
      </span>
      {!collapsed ? (
        <span className="text-lg font-extrabold tracking-tight text-white">
          medora<span className="text-emerald-300">.</span>
        </span>
      ) : null}
    </Link>
  );
}

function initials(name?: string, email?: string): string {
  const source = name ?? email ?? "User";
  return source
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function NavLinks({
  pathname,
  onNavigate,
  collapsed = false,
}: {
  pathname: string;
  onNavigate?: () => void;
  collapsed?: boolean;
}) {
  const { user } = useAuth();
  const groups = navForRole(user?.role);

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className={`flex-1 space-y-5 overflow-y-auto py-5 ${collapsed ? "px-2" : "px-3"}`} aria-label="Dashboard">
      {groups.map((group) => (
        <div key={group.label}>
          {!collapsed ? (
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-100/50">
              {group.label}
            </p>
          ) : null}
          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    title={collapsed ? item.label : undefined}
                    aria-label={collapsed ? item.label : undefined}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center rounded-xl py-2.5 text-sm font-semibold transition ${
                      collapsed ? "justify-center px-2" : "gap-3 px-3"
                    } ${
                      active
                        ? "bg-white/15 text-white shadow-sm"
                        : "text-emerald-50/70 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="size-4 shrink-0" />
                    {!collapsed ? <span>{item.label}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function UserMenu() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  if (!user) return null;

  const name = user.name ?? user.email ?? "Account";

  const signOut = async () => {
    setOpen(false);
    await logout();
    toast.success("Signed out", { description: "Your session has been cleared." });
    router.replace("/login");
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-2.5 pl-1 transition hover:bg-muted"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">
          {initials(user.name, user.email)}
        </span>
        <span className="hidden max-w-32 truncate text-left text-xs font-bold text-foreground sm:block">
          {name}
        </span>
        <ChevronDown
          className={`size-3.5 text-muted-foreground transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-3 w-60 rounded-2xl border border-border bg-popover p-2 shadow-2xl"
        >
          <div className="flex items-center gap-3 rounded-xl bg-muted p-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-sm font-extrabold text-primary">
              {initials(user.name, user.email)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-foreground">{name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                <ShieldCheck className="size-3" />
                {ROLE_LABEL[user.role] ?? user.role}
              </span>
            </div>
          </div>

          <Link
            href={dashboardPathFor(user.role)}
            onClick={() => setOpen(false)}
            role="menuitem"
            className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted"
          >
            <LayoutDashboard className="size-4" />
            My Dashboard
          </Link>
          <Link
            href="/profile"
            onClick={() => setOpen(false)}
            role="menuitem"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted"
          >
            <Settings className="size-4" />
            Profile Settings
          </Link>

          <div className="my-1 border-t border-border" />

          <button
            type="button"
            role="menuitem"
            onClick={() => void signOut()}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:hover:bg-rose-500/10"
          >
            <LogOut className="size-4" />
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}

function ShellSkeleton() {
  return (
    <div className="flex min-h-dvh bg-background">
      <aside className="hidden w-64 shrink-0 bg-[#07574d] lg:block">
        <div className="p-5">
          <div className="h-9 w-32 rounded-xl bg-white/10" />
        </div>
        <div className="space-y-3 px-5">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-9 rounded-xl bg-white/10" />
          ))}
        </div>
      </aside>
      <div className="flex-1">
        <div className="h-[68px] border-b border-border bg-card" />
        <div className="space-y-4 p-6">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-muted" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-32 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return <ShellSkeleton />;
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Close the mobile drawer whenever the route changes. Adjusting state during
  // render (React's documented pattern) rather than in an effect avoids a
  // cascading re-render.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      const next = encodeURIComponent(pathname);
      router.replace(`/login?next=${next}`);
      return;
    }

    // Role guard: keep users inside their own dashboard area.
    if (pathname.startsWith("/dashboard")) {
      const allowed = dashboardPathFor(user.role);
      if (!pathname.startsWith(allowed)) {
        router.replace(allowed);
      }
    }
  }, [isLoading, user, pathname, router]);

  if (isLoading || !user) return <ShellSkeleton />;

  return (
    <div className="flex min-h-dvh bg-background">
      {/* Desktop sidebar */}
      <aside
        id="dashboard-sidebar"
        data-state={sidebarCollapsed ? "collapsed" : "expanded"}
        className={`sticky top-0 hidden h-dvh shrink-0 flex-col overflow-hidden bg-[#07574d] transition-[width] duration-200 ease-in-out lg:flex ${
          sidebarCollapsed ? "w-[76px]" : "w-64"
        }`}
      >
        <div className={`flex h-[68px] shrink-0 items-center border-b border-white/10 ${sidebarCollapsed ? "justify-between gap-1 px-1" : "justify-between px-4"}`}>
          <Brand collapsed={sidebarCollapsed} />
          <button
            type="button"
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!sidebarCollapsed}
            aria-controls="dashboard-sidebar"
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setSidebarCollapsed((value) => !value)}
            className={`flex shrink-0 items-center justify-center rounded-lg text-emerald-50 transition hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-200 ${sidebarCollapsed ? "size-8" : "size-9"}`}
          >
            {sidebarCollapsed ? <ChevronRight className="size-5" /> : <ChevronLeft className="size-5" />}
          </button>
        </div>
        <NavLinks pathname={pathname} collapsed={sidebarCollapsed} />
        <div className={`shrink-0 border-t border-white/10 ${sidebarCollapsed ? "flex justify-center p-3" : "p-4"}`}>
          {sidebarCollapsed ? (
            <span
              title={ROLE_LABEL[user.role] ?? user.role}
              aria-label={ROLE_LABEL[user.role] ?? user.role}
              className="flex size-8 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-emerald-100"
            >
              {(ROLE_LABEL[user.role] ?? user.role).slice(0, 1)}
            </span>
          ) : (
            <p className="text-[11px] leading-5 text-emerald-100/50">
              Signed in as <span className="font-bold text-emerald-100/80">{ROLE_LABEL[user.role] ?? user.role}</span>
            </p>
          )}
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col bg-[#07574d] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <Brand />
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/10"
              >
                <X className="size-5" />
              </button>
            </div>
            <NavLinks pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      ) : null}

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-[68px] items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-xl sm:px-6">
          <button
            type="button"
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
            className="rounded-xl border border-border bg-card p-2 text-foreground transition hover:bg-muted lg:hidden"
          >
            <Menu className="size-5" />
          </button>

          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-sm font-bold text-foreground">
              {ROLE_LABEL[user.role] ?? user.role} workspace
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user.name ?? user.email}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle variant="ghost" />
            <UserMenu />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
