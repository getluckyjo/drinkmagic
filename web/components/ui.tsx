import Link from "next/link";
import type { ReactNode } from "react";
import { percent } from "@/lib/format";

// Shared building blocks for "The People's Ledger": square corners, 1px ink rules,
// condensed uppercase display type, mono labels, orange used sparingly.

export const wrap = "mx-auto w-full max-w-[1320px] px-5 sm:px-8";
export const label = "font-mono text-xs font-medium uppercase tracking-[0.08em]";
export const display = "font-display font-extrabold uppercase leading-[0.9] tracking-[-0.02em] text-balance";
export const prose = "text-[17px] leading-[1.55]";

export function PageHeader({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className={`${wrap} pt-12 pb-10 sm:pt-16`}>
      <p className={label}>{eyebrow}</p>
      <h1 className={`${display} mt-4 max-w-5xl text-[clamp(48px,7vw,104px)] leading-[0.86]`}>
        {title}
      </h1>
      {intro && <p className="mt-6 max-w-2xl text-lg leading-[1.55] sm:text-[19px]">{intro}</p>}
      {children}
    </header>
  );
}

export function SectionHead({ eyebrow, title, id }: { eyebrow: string; title: ReactNode; id?: string }) {
  return (
    <div id={id} className="scroll-mt-6">
      <p className={label}>{eyebrow}</p>
      <h2 className={`${display} mt-3 text-4xl sm:text-5xl`}>{title}</h2>
    </div>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "solid",
}: {
  href: string;
  children: ReactNode;
  variant?: "solid" | "outline" | "solid-light" | "outline-light";
}) {
  const base =
    "inline-block px-6 py-4 font-semibold decoration-signal decoration-2 underline-offset-4 hover:underline";
  const look = {
    solid: "bg-ink text-paper",
    outline: "border-2 border-ink text-ink",
    // For dark backgrounds, such as the homepage hero over its video.
    "solid-light": "bg-paper text-ink",
    "outline-light": "border-2 border-paper text-paper",
  }[variant];
  return (
    <Link href={href} className={`${base} ${look}`}>
      {children}
    </Link>
  );
}

export function Progress({ value, max, label: text }: { value: number; max: number; label: string }) {
  const pct = percent(value, max);
  return (
    <div
      role="progressbar"
      aria-label={text}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className="h-3 w-full border border-ink"
    >
      <div className="h-full bg-ink" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function ExampleBanner() {
  return (
    <div className="border-y-2 border-ink bg-white">
      <p className={`${wrap} ${label} py-3`}>
        <span className="mr-2 inline-block border-2 border-signal px-2 py-0.5 text-ink">Example</span>
        This is an example campaign. The organization, people and figures are invented to show how
        LOBY campaigns work. Nothing you enter here is saved.
      </p>
    </div>
  );
}

export function Notice({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <div className="border-2 border-ink bg-white p-5">
      {title && <p className={`${label} mb-2`}>{title}</p>}
      <div className="text-[16px] leading-[1.55]">{children}</div>
    </div>
  );
}

export function ExampleTag() {
  return <span className={`${label} inline-block border-2 border-signal px-2 py-0.5 text-ink`}>Example</span>;
}
