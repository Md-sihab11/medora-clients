"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronDown,
  CircleUserRound,
  ClipboardList,
  Home,
  Hospital,
  LogOut,
  Menu,
  MessageCircleHeart,
  Settings,
  Stethoscope,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useAuth, dashboardPathFor } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/dashboard-nav";
import type { AuthUser } from "@/lib/types";

const navigation = [
  { label: "Home", href: "/", icon: Home },
  { label: "Find Specialists", href: "/doctors", icon: Stethoscope },
  { label: "Clinics & Departments", href: "/clinics", icon: Hospital },
  { label: "How It Works", href: "/#how-it-works", icon: ClipboardList },
  { label: "AI Health Assistant", href: "/ai-assistant", icon: MessageCircleHeart },
];

const roleDashboard: Record<string, { label: string; href: string }> = {
  ADMIN: { label: "Admin Dashboard", href: "/dashboard/admin" },
  DOCTOR: { label: "Doctor Dashboard", href: "/dashboard/operator" },
  PATIENT: { label: "Patient Dashboard", href: "/dashboard/patient" },
};

function getInitials(user: AuthUser) {
  const name = user.name ?? user.email ?? "User";
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function UserAvatar({ user, size = "md" }: { user: AuthUser; size?: "sm" | "md" }) {
  const image = user.avatarUrl;
  return image ? (
    // The API may provide an absolute URL or a same-origin image path.
    <img
      src={image}
      alt=""
      className={`${size === "sm" ? "size-8" : "size-10"} rounded-full object-cover ring-2 ring-white/20`}
    />
  ) : (
    <span
      aria-hidden="true"
      className={`${size === "sm" ? "size-8 text-xs" : "size-10 text-sm"} flex shrink-0 items-center justify-center rounded-full bg-emerald-200 font-bold text-[#07574d] ring-2 ring-white/20`}
    >
      {getInitials(user)}
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        setIsProfileOpen(false);
      }
    };
    const handleOutsideClick = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const dashboard = user ? dashboardPathFor(user.role) : "/dashboard/patient";
  const dashboardLabel = user?.role ? roleDashboard[user.role.toUpperCase()]?.label ?? "My Dashboard" : "My Dashboard";
  const displayName = user?.name ?? user?.email?.split("@")[0] ?? "Account";
  const roleLabel = user?.role ? ROLE_LABEL[user.role] ?? user.role.toLowerCase() : "member";

  const signOut = async () => {
    setIsProfileOpen(false);
    setIsMenuOpen(false);
    await logout();
    toast.success("Signed out", { description: "Your session has been cleared." });
    router.replace("/");
  };

  const isActive = (href: string) => {
    if (href.includes("#")) return false;
    return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#07574d]/95 text-white shadow-lg shadow-emerald-950/10 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex h-[72px] items-center justify-between gap-6">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="Medora home">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 text-emerald-100 ring-1 ring-white/20 transition group-hover:bg-white/25">
              <Stethoscope size={22} strokeWidth={2.3} />
            </span>
            <span className="text-[1.45rem] font-extrabold tracking-tight">medora<span className="text-emerald-300">.</span></span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            {navigation.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition ${isActive(href) ? "bg-white/15 text-white" : "text-emerald-50/75 hover:bg-white/10 hover:text-white"}`}
                aria-current={isActive(href) ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <ThemeToggle />
            {isLoading ? (
              <span className="h-10 w-24 animate-pulse rounded-full bg-white/10" aria-label="Loading account" />
            ) : user ? (
              <div className="relative" ref={profileRef}>
                <button type="button" onClick={() => setIsProfileOpen((open) => !open)} className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 py-1.5 pr-3 pl-1.5 transition hover:bg-white/20" aria-expanded={isProfileOpen} aria-haspopup="menu">
                  <UserAvatar user={user} size="sm" />
                  <span className="max-w-28 truncate text-left text-sm font-semibold">{displayName}</span>
                  <ChevronDown size={15} className={`transition-transform ${isProfileOpen ? "rotate-180" : ""}`} />
                </button>
                {isProfileOpen && (
                  <div className="absolute right-0 mt-3 w-64 rounded-2xl border border-slate-200 bg-white p-2 text-slate-700 shadow-2xl" role="menu">
                    <div className="mb-1 flex items-center gap-3 rounded-xl bg-[#f2faf7] p-3">
                      <UserAvatar user={user} />
                      <div className="min-w-0"><p className="truncate text-sm font-bold text-[#123f39]">{displayName}</p><p className="text-xs font-medium capitalize text-slate-500">{roleLabel}</p></div>
                    </div>
                    <ProfileLink href={dashboard} icon={<CircleUserRound size={16} />}>{dashboardLabel}</ProfileLink>
                    <ProfileLink href="/dashboard/patient/appointments" icon={<CalendarDays size={16} />}>My Appointments</ProfileLink>
                    <ProfileLink href="/profile" icon={<Settings size={16} />}>Profile Settings</ProfileLink>
                    <div className="my-1 border-t border-slate-100" />
                    <button type="button" onClick={() => void signOut()} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50" role="menuitem"><LogOut size={16} />Sign Out</button>
                  </div>
                )}
              </div>
            ) : (
              <><Link href="/login" className="rounded-full px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/10">Sign In</Link><Link href="/register" className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#07574d] shadow-md transition hover:bg-emerald-50">Sign Up</Link></>
            )}
          </div>

          <button type="button" className="rounded-xl p-2 text-white transition hover:bg-white/10 lg:hidden" onClick={() => setIsMenuOpen((open) => !open)} aria-expanded={isMenuOpen} aria-controls="mobile-navigation" aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}>
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {isMenuOpen && (
          <div id="mobile-navigation" className="border-t border-white/10 py-4 lg:hidden">
            <nav className="grid gap-1" aria-label="Mobile navigation">
              {navigation.map(({ label, href, icon: Icon }) => <Link key={href} href={href} onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive(href) ? "bg-white/15" : "text-emerald-50/80 hover:bg-white/10 hover:text-white"}`} aria-current={isActive(href) ? "page" : undefined}><Icon size={17} />{label}</Link>)}
            </nav>
            <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4 lg:hidden">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-100/60">
                Appearance
              </span>
              <ThemeToggle />
            </div>
            <div className="my-4 border-t border-white/10" />
            {isLoading ? <div className="h-16 animate-pulse rounded-xl bg-white/10" /> : user ? <div className="space-y-2"><div className="flex items-center gap-3 px-3 py-2"><UserAvatar user={user} /><div><p className="text-sm font-bold">{displayName}</p><p className="text-xs capitalize text-emerald-100/70">{roleLabel}</p></div></div>{dashboard && <MobileLink href={dashboard}>{dashboardLabel}</MobileLink>}{(!user.role || user.role.toUpperCase() === "PATIENT") && <MobileLink href="/dashboard/patient/appointments">My Appointments</MobileLink>}<MobileLink href="/profile">Profile Settings</MobileLink><button type="button" onClick={() => void signOut()} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-emerald-100 hover:bg-white/10"><LogOut size={17} />Sign Out</button></div> : <div className="flex gap-3"><Link href="/login" onClick={() => setIsMenuOpen(false)} className="flex-1 rounded-xl border border-white/20 px-4 py-3 text-center text-sm font-bold">Sign In</Link><Link href="/register" onClick={() => setIsMenuOpen(false)} className="flex-1 rounded-xl bg-white px-4 py-3 text-center text-sm font-bold text-[#07574d]">Sign Up</Link></div>}
          </div>
        )}
      </div>
    </header>
  );
}

function ProfileLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return <Link href={href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-[#f2faf7] hover:text-[#07574d]" role="menuitem">{icon}{children}</Link>;
}

function MobileLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="flex items-center rounded-xl px-3 py-3 text-sm font-semibold text-emerald-50/85 transition hover:bg-white/10 hover:text-white">{children}</Link>;
}
