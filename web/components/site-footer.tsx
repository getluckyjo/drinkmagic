import Link from "next/link";
import { Logo } from "@/components/logo";
import { NAV } from "@/components/site-header";
import { display, label, wrap } from "@/components/ui";

const MORE = [
  { href: "/start", label: "Run a campaign" },
  { href: "/promises", label: "Our promises" },
  { href: "/rules", label: "Campaign rules" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-ink text-paper">
      <div className={`${wrap} grid gap-10 py-12 sm:py-16 lg:grid-cols-12`}>
        <div className="lg:col-span-5">
          <Logo className="h-10 w-auto text-paper" />
          <p className={`${display} mt-6 text-4xl sm:text-5xl`}>Lobbying for the people.</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 lg:col-span-4">
          {[NAV, MORE].map((list, i) => (
            <ul key={i} className="space-y-3">
              {list.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className={`${label} underline-offset-4 hover:underline`}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </nav>
        <p className={`${label} leading-relaxed lg:col-span-3`}>
          Private beta. Pledges are not payments. Gifts open with the public launch in January 2027.
        </p>
      </div>
    </footer>
  );
}
