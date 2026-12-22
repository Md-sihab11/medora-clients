// Prerendered once and reused: the copyright year must not change between
// render passes (Cache Components rejects unstable `new Date()` reads).
"use cache";

import Link from "next/link";
import {
  Mail,
  Phone,
  ShieldAlert,
  Stethoscope,
} from "lucide-react";

/** Brand glyphs (lucide v1 no longer ships social logos). */
function XLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94z" />
    </svg>
  );
}

function InstagramLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.83v1.64h.05c.53-1 1.84-2.06 3.78-2.06 4.04 0 4.79 2.66 4.79 6.12V21h-4v-5.4c0-1.29-.02-2.94-1.79-2.94-1.8 0-2.07 1.4-2.07 2.85V21H9z" />
    </svg>
  );
}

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

const socialLinks = [
  { label: "X (Twitter)", href: "https://x.com", icon: XLogo },
  { label: "Facebook", href: "https://facebook.com", icon: FacebookLogo },
  { label: "Instagram", href: "https://instagram.com", icon: InstagramLogo },
  { label: "LinkedIn", href: "https://linkedin.com", icon: LinkedInLogo },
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

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-300">
              24/7 helplines
            </h3>

            <ul className="mt-4 space-y-3">
              <li>
                <a
                  href="tel:+8809610000000"
                  className="flex items-center gap-2.5 text-sm text-emerald-100/75 transition hover:text-white"
                >
                  <Phone className="size-4 text-emerald-300" aria-hidden="true" />
                  +880 9610 000 000
                </a>
              </li>
              <li>
                <a
                  href="tel:999"
                  className="flex items-center gap-2.5 text-sm text-emerald-100/75 transition hover:text-white"
                >
                  <ShieldAlert className="size-4 text-amber-300" aria-hidden="true" />
                  Emergency: 999
                </a>
              </li>
              <li>
                <a
                  href="mailto:support@medora.health"
                  className="flex items-center gap-2.5 text-sm text-emerald-100/75 transition hover:text-white"
                >
                  <Mail className="size-4 text-emerald-300" aria-hidden="true" />
                  support@medora.health
                </a>
              </li>
            </ul>

            <div className="mt-5 flex gap-2.5">
              {socialLinks.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex size-9 items-center justify-center rounded-lg bg-white/10 text-emerald-100 transition hover:bg-white/20 hover:text-white"
                  >
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 sm:flex-row">
          <p className="text-xs font-medium text-emerald-100/60">
            © {year} Medora. All rights reserved.
          </p>
          <p className="text-center text-xs text-emerald-100/50 sm:text-right">
            Built for the CareSync telehealth assignment · Secure payments
            powered by Stripe
          </p>
        </div>
      </div>
    </footer>
  );
}
