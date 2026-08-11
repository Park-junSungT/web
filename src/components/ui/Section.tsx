import type { ReactNode } from "react";

type SectionProps = {
  id?: string;
  /** Labels the section for screen readers via its heading. */
  labelledBy?: string;
  className?: string;
  children: ReactNode;
};

export function Section({ id, labelledBy, className = "", children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`relative px-6 py-24 sm:px-8 sm:py-32 ${className}`}
    >
      <div className="mx-auto w-full max-w-3xl">{children}</div>
    </section>
  );
}

/** Small mono label above a heading. */
export function Eyebrow({
  children,
  tone = "warm",
}: {
  children: ReactNode;
  tone?: "warm" | "teal" | "grey";
}) {
  const color =
    tone === "warm"
      ? "text-warm-glow"
      : tone === "teal"
        ? "text-signal-teal"
        : "text-stone-grey";

  return (
    <p
      className={`mb-5 font-mono text-sm tracking-[0.18em] uppercase ${color}`}
    >
      {children}
    </p>
  );
}
