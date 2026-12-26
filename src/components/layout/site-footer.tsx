// Prerendered once and reused: the copyright year must not change between
// render passes (Cache Components rejects unstable `new Date()` reads).
"use cache";

import Link from "next/link";
import {
  ShieldAlert,
  Stethoscope,
} from "lucide-react";

const quickLinks = [
  { label: "Find Specialists", href: "/doctors" },
  { label: "Departments", href: "/departments" },
  { label: "Clinics", href: "/clinics" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "AI Health Assistant", href: "/ai-assistant" },
];

const supportLinks = [
  { label: "About Us", href: "/about" },
  { label: "Contact & Support", href: "/contact" },
  { label: "Patient Login", href: "/login" },
  { label: "Create Account", href: "/register" },
];

// Replace these platform destinations with Medora's official profile URLs
// when its social accounts are published.
const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/",
    viewBox: "0 0 16 16",
    path: "M15.117 0H.883C.395 0 0 .395 0 .883v14.234c0 .488.395.883.883.883h7.663V9.804H6.46V7.39h2.086V5.607c0-2.066 1.262-3.19 3.106-3.19.883 0 1.642.064 1.863.094v2.16h-1.28c-1 0-1.195.476-1.195 1.176v1.54h2.39l-.31 2.416h-2.08V16h4.077c.488 0 .883-.395.883-.883V.883C16 .395 15.605 0 15.117 0",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/",
    viewBox: "0 0 16 16",
    path: "M14.154 16H1.846C.826 16 0 15.173 0 14.153V1.846C0 .826.826 0 1.846 0h12.308C15.174 0 16 .826 16 1.846v12.307c0 1.02-.826 1.847-1.846 1.847M8 4.923C6.3 4.923 4.923 6.3 4.923 8S6.3 11.077 8 11.077 11.077 9.7 11.077 8C11.077 6.3 9.7 4.923 8 4.923m6.154-2.462c0-.34-.275-.614-.616-.614h-1.846c-.34 0-.615.275-.615.615V4.31c0 .34.276.615.615.615h1.846c.34 0 .616-.276.616-.615V2.46zm0 4.31H12.76c.103.392.163.804.163 1.23 0 2.72-2.204 4.923-4.923 4.923-2.72 0-4.923-2.204-4.923-4.923 0-.426.06-.838.162-1.23H1.845v6.768c0 .34.275.615.616.615h11.076c.34 0 .616-.275.616-.615v-6.77z",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/",
    viewBox: "0 0 16 16",
    path: "M13.632 13.635h-2.37V9.922c0-.886-.018-2.025-1.234-2.025-1.235 0-1.424.964-1.424 1.96v3.778h-2.37V6H8.51V7.04h.03c.318-.6 1.092-1.233 2.247-1.233 2.4 0 2.845 1.58 2.845 3.637v4.188zM3.558 4.955c-.762 0-1.376-.617-1.376-1.377 0-.758.614-1.375 1.376-1.375.76 0 1.376.617 1.376 1.375 0 .76-.617 1.377-1.376 1.377zm1.188 8.68H2.37V6h2.376v7.635zM14.816 0H1.18C.528 0 0 .516 0 1.153v13.694C0 15.484.528 16 1.18 16h13.635c.652 0 1.185-.516 1.185-1.153V1.153C16 .516 15.467 0 14.815 0",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/",
    viewBox: "0 0 16 16",
    path: "M6.348 10.075V5.58l4.323 2.255-4.322 2.24zM15.84 4.8s-.156-1.102-.636-1.587c-.608-.637-1.29-.64-1.603-.678-2.238-.162-5.596-.162-5.596-.162h-.008s-3.358 0-5.597.162c-.314.038-.996.04-1.604.678C.316 3.698.16 4.8.16 4.8S0 6.097 0 7.39v1.215c0 1.294.16 2.59.16 2.59s.156 1.1.636 1.587c.608.637 1.408.617 1.764.684 1.28.123 5.44.16 5.44.16s3.362-.004 5.6-.166c.314-.038.996-.04 1.604-.678.48-.486.636-1.588.636-1.588S16 9.9 16 8.604V7.39c0-1.294-.16-2.59-.16-2.59",
  },
  {
    label: "X",
    href: "https://x.com/",
    viewBox: "0 0 24 24",
    path: "M18.9 2H22l-6.78 7.75L23.2 22h-6.25l-4.9-7.4L5.58 22H2.45l7.25-8.29L1.8 2h6.4l4.43 6.77L18.9 2Zm-1.1 18h1.73L7.27 3.89H5.41L17.8 20Z",
  },
];

export async function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#07574d] text-emerald-50">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand + disclaimer */}
          <div className="lg:col-span-5">
            <Link href="/" className="group inline-flex items-center gap-2.5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20 transition group-hover:bg-white/25">
                <Stethoscope size={22} strokeWidth={2.3} />
              </span>
              <span className="text-xl font-extrabold tracking-tight">
                medora<span className="text-emerald-300">.</span>
              </span>
            </Link>

            <p className="mt-4 max-w-md text-sm leading-7 text-emerald-100/75">
              A role-based telehealth and specialist care booking platform
              connecting patients with verified doctors, private clinics and
              diagnostic centres.
            </p>

            <div className="mt-5 rounded-2xl border border-amber-300/25 bg-amber-400/10 p-4">
              <p className="flex items-start gap-2 text-xs leading-6 text-amber-100/90">
                <ShieldAlert
                  className="mt-0.5 size-4 shrink-0 text-amber-300"
                  aria-hidden="true"
                />
                <span>
                  <strong className="font-bold text-amber-200">
                    Health disclaimer:
                  </strong>{" "}
                  Content on Medora, including guidance from the AI Health
                  Assistant, is for informational purposes only and does not
                  replace professional medical advice, diagnosis or treatment.
                  In an emergency, call your local emergency number
                  immediately.
                </span>
              </p>
            </div>
          </div>

          {/* Quick links */}
          <nav className="lg:col-span-2" aria-label="Quick links">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-300">
              Explore
            </h3>
            <ul className="mt-4 space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-emerald-100/75 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Support */}
          <nav className="lg:col-span-2" aria-label="Support links">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-300">
              Support
            </h3>
            <ul className="mt-4 space-y-3">
              {supportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-emerald-100/75 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Support contact */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-300">
              Need help?
            </h3>
            <p className="mt-4 text-sm leading-6 text-emerald-100/75">
              Create a support ticket from your Medora account to send a request
              that can be tracked in your dashboard.
            </p>
            <Link
              href="/contact"
              className="mt-4 inline-flex rounded-full bg-white px-4 py-2.5 text-xs font-bold text-[#07574d] transition hover:bg-emerald-50"
            >
              Contact support
            </Link>
            <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-emerald-100/70">
              <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-amber-300" />
              Medical emergency in Bangladesh? Call 999 or visit the nearest emergency department.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-5 border-t border-white/10 pt-7 sm:flex-row">
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-200/65">
              Follow Medora
            </span>
            <nav aria-label="Social media links" className="flex items-center gap-2">
              {socialLinks.map(({ label, href, viewBox, path }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${label}`}
                  title={label}
                  className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-emerald-50/80 transition hover:-translate-y-0.5 hover:border-emerald-200/50 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-200"
                >
                  <svg
                  viewBox={viewBox}
                  aria-hidden="true"
                  className="size-[18px] fill-current"
                  focusable="false"
                >
                  <path d={path} />
                </svg>
                </a>
              ))}
            </nav>
          </div>
          <p className="text-xs font-medium text-emerald-100/60">
            © {year} Medora. All rights reserved.
          </p>
          <p className="text-center text-xs text-emerald-100/50 sm:text-right">
            Medora healthcare platform · Secure checkout powered by Stripe
          </p>
        </div>
      </div>
    </footer>
  );
}
