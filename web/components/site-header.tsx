import Link from "next/link";
import { Logo } from "@/components/logo";
import { label, wrap } from "@/components/ui";

export const NAV = [
  { href: "/campaigns", label: "Campaigns" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/ledger", label: "The ledger" },
  { href: "/about", label: "About" },
] as const;

export function SiteHeader() {
  return (
    <>
      <a
        href="#main"
        className={`${label} sr-only bg-ink px-4 py-3 text-paper focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10`}
      >
        Skip to content
      </a>
      <header className={wrap}>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-ink py-5">
          <Link href="/" aria-label="LOBY home" className="text-ink">
            <Logo className="h-7 w-auto sm:h-8" />
          </Link>
          <div className="flex items-center gap-5 lg:order-last">
            <p className={`${label} hidden sm:block`}>
              Beta <span aria-hidden="true">•</span> Jan 2027
            </p>
            <Link
              href="/start"
              className={`${label} border-2 border-ink px-3 py-2 hover:bg-ink hover:text-paper`}
            >
              Run a campaign
            </Link>
          </div>
          <nav aria-label="Main" className="w-full lg:w-auto">
            <ul className="flex flex-wrap gap-x-4 gap-y-2 sm:gap-x-6">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className={`${label} underline-offset-4 hover:underline`}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
    </>
  );
}
