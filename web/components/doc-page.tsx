import type { ReactNode } from "react";
import { label, wrap } from "@/components/ui";

/** Long-form text pages: rules, privacy, terms. A numbered section list on a 12-column grid. */
export function DocSections({ sections }: { sections: ReadonlyArray<{ title: string; body: ReactNode }> }) {
  return (
    <div className={`${wrap} pb-24`}>
      {sections.map((s, i) => (
        <section key={s.title} className="grid gap-4 border-t border-ink py-8 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <p className={`${label} text-muted`}>{String(i + 1).padStart(2, "0")}</p>
            <h2 className="font-display mt-2 text-3xl font-extrabold uppercase leading-[0.9]">{taxCase(s.title)}</h2>
          </div>
          <div className="space-y-4 text-[17px] leading-[1.55] lg:col-span-8 [&_li]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
            {s.body}
          </div>
        </section>
      ))}
    </div>
  );
}

/** Keeps "501(c)(3)" in its legal lower case inside upper-case headings. */
function taxCase(title: string): ReactNode {
  return title.split(/(501\(c\)\(\d\))/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="normal-case">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export function DraftNotice({ children }: { children: ReactNode }) {
  return (
    <p className={`${label} mt-6 inline-block border-2 border-ink bg-white px-3 py-2`}>
      <span className="mr-2 inline-block border-2 border-signal px-1.5 py-0.5">Draft</span>
      {children}
    </p>
  );
}
