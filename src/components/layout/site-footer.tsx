// Prerendered once and reused: the copyright year must not change between
// render passes (Cache Components rejects unstable `new Date()` reads).
"use cache";

import Link from "next/link";
import {
  Facebook,
  Instagram,
  Linkedin,
  ShieldAlert,
  Stethoscope,
  Youtube,
} from "lucide-react";

const quickLinks = [
  { label: "Find Specialists", href: "/doctors" },
  { label: "Departments", href: "/departments" },
  { label: "Clinics", href: "/clinics" },
  { label: "How It Works", href: "/how-it-works" },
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
  { label: "Facebook", href: "https://www.facebook.com/", Icon: Facebook },
  { label: "Instagram", href: "https://www.instagram.com/", Icon: Instagram },
  { label: "LinkedIn", href: "https://www.linkedin.com/", Icon: Linkedin },
  { label: "YouTube", href: "https://www.youtube.com/", Icon: Youtube },
  { label: "X", href: "https://x.com/", Icon: null },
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
              {socialLinks.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${label}`}
                  title={label}
                  className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-emerald-50/80 transition hover:-translate-y-0.5 hover:border-emerald-200/50 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-200"
                >
                  {Icon ? (
                    <Icon className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[17px] fill-current">
                      <path d="M18.9 2H22l-6.78 7.75L23.2 22h-6.25l-4.9-7.4L5.58 22H2.45l7.25-8.29L1.8 2h6.4l4.43 6.77L18.9 2Zm-1.1 18h1.73L7.27 3.89H5.41L17.8 20Z" />
                    </svg>
                  )}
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
