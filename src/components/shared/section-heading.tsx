type SectionHeadingProps = {
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  align?: "center" | "left";
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: SectionHeadingProps) {
  const alignment = align === "center" ? "items-center text-center" : "items-start text-left";

  return (
    <div className={`flex flex-col gap-3 ${alignment}`}>
      {eyebrow ? (
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
          <span className="h-px w-6 bg-primary/50" aria-hidden="true" />
          {eyebrow}
          {align === "center" ? <span className="h-px w-6 bg-primary/50" aria-hidden="true" /> : null}
        </span>
      ) : null}

      <h2 className="max-w-2xl text-3xl font-extrabold tracking-tight text-[var(--brand-ink)] sm:text-4xl dark:text-foreground">
        {title}
      </h2>

      {description ? (
        <p className="max-w-2xl text-base leading-7 text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}
