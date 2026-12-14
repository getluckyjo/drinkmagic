import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import { label } from "@/components/ui";

export type Tile = { icon: IconName; title: string; body: ReactNode };

// A ruled grid of icon tiles, the same look as the Start page's six steps.
// `dark` flips it for use on an ink background.
export function StepTiles({
  items,
  prefix = "Step",
  dark,
  numbered = true,
  four,
}: {
  items: ReadonlyArray<Tile>;
  prefix?: string;
  dark?: boolean;
  numbered?: boolean;
  four?: boolean;
}) {
  const line = dark ? "border-paper bg-paper" : "border-ink bg-ink";
  const cell = dark ? "bg-ink text-paper" : "bg-paper";
  const chip = dark ? "bg-paper text-ink" : "bg-ink text-paper";
  const List = numbered ? "ol" : "ul";
  return (
    <List className={`mt-10 grid gap-px border-2 sm:grid-cols-2 ${four ? "lg:grid-cols-4" : "lg:grid-cols-3"} ${line}`}>
      {items.map((s, i) => (
        <li key={s.title} className={`flex gap-4 p-6 ${cell}`}>
          <span className={`flex h-12 w-12 shrink-0 items-center justify-center ${chip}`}>
            <Icon name={s.icon} />
          </span>
          <div>
            {numbered && (
              <p className={`${label} ${dark ? "opacity-70" : "text-muted"}`}>
                {prefix} 0{i + 1}
              </p>
            )}
            <h3 className={`text-xl font-semibold ${numbered ? "mt-1" : ""}`}>{s.title}</h3>
            <p className="mt-1 text-[16px] leading-[1.5]">{s.body}</p>
          </div>
        </li>
      ))}
    </List>
  );
}
