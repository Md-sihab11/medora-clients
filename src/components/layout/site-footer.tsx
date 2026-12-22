
export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-[#f7faf8] px-5 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
        <p className="text-xl font-extrabold tracking-tight text-[#07574d]">
          medora<span className="text-emerald-500">.</span>
        </p>

        <p className="text-sm text-slate-500">
          © {new Date().getFullYear()} Medora. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
