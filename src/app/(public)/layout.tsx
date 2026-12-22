import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

/**
 * The header reads URL data (`usePathname`) and the session cookie at
 * runtime, so it streams in behind a Suspense boundary — required for
 * prerendering dynamic routes such as `/doctors/[doctorId]`.
 */
function HeaderFallback() {
  return (
    <div
      aria-hidden="true"
      className="sticky top-0 z-50 h-[72px] border-b border-white/10 bg-[#07574d] shadow-lg shadow-emerald-950/10"
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-5 sm:px-8">
        <div className="h-10 w-36 rounded-xl bg-white/10" />
        <div className="hidden gap-2 lg:flex">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-8 w-24 rounded-full bg-white/10" />
          ))}
        </div>
        <div className="h-10 w-28 rounded-full bg-white/10" />
      </div>
    </div>
  );
}

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Suspense fallback={<HeaderFallback />}>
        <SiteHeader />
      </Suspense>
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
