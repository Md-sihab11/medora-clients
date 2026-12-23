import type { Metadata } from "next";
import {
  Headphones,
  MessageSquareText,
  ShieldAlert,
  Stethoscope,
  CreditCard,
  UserRound,
} from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { ContactEnquiryForm } from "@/components/contact/contact-enquiry-form";
import { serverGet } from "@/lib/server-api";
import type { Clinic } from "@/lib/types";

export const metadata: Metadata = {
  title: "Contact & Support",
  description: "Create and track a support ticket with the Medora team.",
};

const TOPICS = [
  {
    icon: Stethoscope,
    title: "Appointments & consultations",
    help: "Ask about a booking, appointment status or your specialist's availability.",
  },
  {
    icon: CreditCard,
    title: "Payments",
    help: "Report a checkout problem or ask about a payment status recorded by Medora.",
  },
  {
    icon: UserRound,
    title: "Account & doctor applications",
    help: "Ask about account access, profile information or doctor application status.",
  },
];

export default async function ContactPage() {
  const clinicResult = await serverGet<Clinic[]>("/api/clinics");
  const clinics = (clinicResult.data ?? []).filter((clinic) => clinic.isActive);
  const mapClinic = clinics.find((clinic) => clinic.address?.trim() && clinic.city?.trim());
  return (
    <>
      <section className="border-b border-border bg-[var(--brand-tint)] dark:bg-muted/30">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card px-4 py-2 text-xs font-bold text-primary">
            <Headphones className="size-3.5" />
            Medora support
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-[var(--brand-ink)] sm:text-5xl dark:text-foreground">Contact & support</h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            Create a support ticket from your Medora account. Your request and any administrator reply are saved in the platform.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-extrabold tracking-tight text-foreground">Send us a message</h2>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">Use this form for general enquiries. You do not need to sign in.</p>
              <ContactEnquiryForm />
            </div>
            <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <h2 className="text-lg font-extrabold tracking-tight text-foreground">Need a tracked support ticket?</h2>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">Signed-in Patients and Doctors can create a ticket linked to their account and follow administrator replies in their dashboard.</p>
              <ContactForm />
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
              <h2 className="text-lg font-extrabold tracking-tight text-foreground">What can we help with?</h2>
              <ul className="mt-5 space-y-5">
                {TOPICS.map((topic) => {
                  const Icon = topic.icon;
                  return <li key={topic.title} className="flex gap-3.5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></span>
                    <div><p className="text-sm font-bold text-foreground">{topic.title}</p><p className="mt-1 text-xs leading-6 text-muted-foreground">{topic.help}</p></div>
                  </li>;
                })}
              </ul>
            </div>

            <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 dark:border-rose-500/25 dark:bg-rose-500/10">
              <span className="flex size-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"><ShieldAlert className="size-5" /></span>
              <h3 className="mt-4 text-sm font-extrabold text-rose-700 dark:text-rose-400">Medical emergency?</h3>
              <p className="mt-1.5 text-xs leading-6 text-rose-600/90 dark:text-rose-300/90">Medora is not an emergency service. If someone is in immediate danger, call 999 or go to the nearest emergency department.</p>
            </div>
            <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
              <h2 className="text-lg font-extrabold tracking-tight text-foreground">Clinic contact numbers</h2>
              {clinics.filter((clinic) => clinic.phone).length ? <ul className="mt-4 space-y-3">
                {clinics.filter((clinic) => clinic.phone).slice(0, 6).map((clinic) => <li key={clinic.id} className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
                  <div><p className="text-sm font-bold text-foreground">{clinic.name}</p><p className="text-xs text-muted-foreground">{clinic.city}</p></div>
                  <a href={"tel:" + clinic.phone} className="text-sm font-bold text-primary hover:underline">{clinic.phone}</a>
                </li>)}
              </ul> : <p className="mt-3 text-sm text-muted-foreground">No public clinic phone numbers are currently listed. Use the enquiry form above for general support.</p>}
            </div>
            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
              <div className="p-6"><h2 className="text-lg font-extrabold tracking-tight text-foreground">Find a listed Medora clinic</h2><p className="mt-1 text-xs leading-6 text-muted-foreground">Map search is based on an active clinic address from the Medora directory.</p></div>
              {mapClinic ? <iframe title={"Map location for " + mapClinic.name} src={"https://www.google.com/maps?q=" + encodeURIComponent([mapClinic.name,mapClinic.address,mapClinic.city].filter(Boolean).join(", ")) + "&output=embed"} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-64 w-full border-0" /> : <p className="px-6 pb-6 text-sm text-muted-foreground">An interactive map will appear when an active clinic has a published street address and city.</p>}
            </div>
            <p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground"><MessageSquareText className="mt-0.5 size-3.5 shrink-0 text-primary" /> Signed-in users can view ticket status and administrator replies from their dashboard.</p>
          </div>
        </div>
      </section>
    </>
  );
}
