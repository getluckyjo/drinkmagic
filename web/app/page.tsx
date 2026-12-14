const nav = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#ledger", label: "The ledger" },
  { href: "#about", label: "About" },
];

const steps = [
  {
    tag: "01 / Choose",
    title: "Pick a campaign.",
    body: "Every campaign has a named goal, a public budget and milestones, and is run by a registered US nonprofit.",
  },
  {
    tag: "02 / Pool",
    title: "Fund it together.",
    body: "Small amounts from many people pay for research, legal expertise, public awareness and professional advocacy.",
  },
  {
    tag: "03 / Verify",
    title: "Follow the money.",
    body: "Gifts go straight to the nonprofit, which reports against each milestone in public. LOBY never holds the money, and publishes its own books.",
  },
];

const models = [
  { model: "Petitions", example: "Change.org", line: "Sign a petition." },
  { model: "Personal crowdfunding", example: "GoFundMe", line: "Help a person." },
  { model: "Candidate fundraising", example: "ActBlue / WinRed", line: "Fund a candidate." },
];

const ledger = [
  {
    item: "Platform fee",
    terms: "5% on the first $50k a campaign raises. 3% from $50k to $250k. 1% above.",
  },
  {
    item: "Payment processing",
    terms: "Card costs passed on at cost. No markup.",
  },
  {
    item: "Tips",
    terms: "None pre-set. LOBY never adds a default tip.",
  },
  {
    item: "Nonprofit disbursement",
    terms: "Gifts go straight to the campaign's nonprofit. LOBY never holds the money.",
  },
  {
    item: "Founder pay",
    terms: "Published with LOBY's own books.",
  },
];

function Logo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 420 112"
      role="img"
      aria-label="LOBY"
      className={className}
    >
      <g fill="currentColor">
        <path
          d="M0 0h20v72h48v20H0z M80 0h80v92H80z M100 20v52h40V20z"
          fillRule="evenodd"
        />
        <path
          d="M172 0h62l18 16v25l-12 9 12 10v32h-80z M192 20v20h35l5-5V25l-5-5z M192 60v12h40V60z"
          fillRule="evenodd"
        />
        <path d="M264 0h24l24 37L336 0h24l-38 60v32h-20V60z" />
        <path d="M370 72h50v20h-50z" fill="var(--signal)" />
      </g>
    </svg>
  );
}

const wrap = "mx-auto w-full max-w-[1320px] px-5 sm:px-8";
const label = "font-mono text-xs font-medium uppercase tracking-[0.08em]";
const display = "font-display font-extrabold uppercase leading-[0.9] tracking-[-0.02em]";

export default function Home() {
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
          <a href="#main" aria-label="LOBY, back to top" className="text-ink">
            <Logo className="h-7 w-auto sm:h-8" />
          </a>
          <p className={`${label} sm:order-last`}>
            Beta <span aria-hidden="true">•</span> Jan 2027
          </p>
          <nav aria-label="Main" className="w-full sm:w-auto">
            <ul className="flex gap-6">
              {nav.map((n) => (
                <li key={n.href}>
                  <a
                    href={n.href}
                    className={`${label} underline-offset-4 hover:underline`}
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="main" className="flex-1">
        {/* Hero */}
        <section className={`${wrap} grid gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:gap-8`}>
          <div className="lg:col-span-7">
            <p className={label}>Influence is not just for the powerful.</p>
            <h1
              className={`${display} mt-6 text-[clamp(64px,10vw,150px)] leading-[0.84] tracking-[-0.03em]`}
            >
              The people
              <br />
              need a
              <br />
              lobby, too.
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-[1.55] sm:text-[19px]">
              Pool small contributions to fund professional, lawful advocacy for the issues you
              believe in. See where the money goes.
            </p>
            <a
              href="#how-it-works"
              className="mt-8 inline-block bg-ink px-6 py-4 font-semibold text-paper decoration-signal decoration-2 underline-offset-4 hover:underline"
            >
              Explore the model <span aria-hidden="true">→</span>
            </a>
          </div>

          <aside
            aria-label="The LOBY manifesto"
            className="self-center border-2 border-ink p-6 lg:col-span-5 lg:-rotate-2"
          >
            <p className={label}>LOBY / Lobbying for the people</p>
            <ul className={`${display} mt-4 text-[clamp(40px,5vw,64px)]`}>
              <li className="border-t border-ink py-4">Your money.</li>
              <li className="border-t border-ink py-4">Your cause.</li>
              <li className="flex items-center justify-between gap-4 border-t border-ink py-4">
                Your voice.
                <span aria-hidden="true" className="h-4 w-12 shrink-0 bg-signal" />
              </li>
            </ul>
            <p className={`${label} border-t border-ink pt-4`}>
              Collective power. Public accountability.
            </p>
          </aside>
        </section>

        {/* Strip */}
        <div className="bg-ink text-paper">
          <div className={`${wrap} py-8`}>
            <span aria-hidden="true" className="mb-4 block h-1.5 w-16 bg-signal" />
            <p className={`${display} text-[clamp(36px,5.5vw,72px)]`}>
              Don&rsquo;t just sign. Fund the change.
            </p>
          </div>
        </div>

        {/* How it works */}
        <section id="how-it-works" className={`${wrap} scroll-mt-6 pt-16 sm:pt-24`}>
          <p className={label}>How it works</p>
          <h2 className={`${display} mt-3 text-5xl sm:text-6xl`}>Three steps. No mystery.</h2>
          <ol className="mt-10 grid border-y border-ink md:grid-cols-3">
            {steps.map((s) => (
              <li
                key={s.tag}
                className="border-b border-ink py-8 last:border-b-0 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
              >
                <p className={`${label} text-muted`}>{s.tag}</p>
                <h3 className={`${display} mt-3 text-4xl`}>{s.title}</h3>
                <p className="mt-4 text-[17px] leading-[1.55]">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Distinction */}
        <section className={`${wrap} pt-16 sm:pt-24`}>
          <p className={label}>The distinction</p>
          <h2 className={`${display} mt-3 text-5xl sm:text-6xl`}>More than a signature.</h2>
          <table className="mt-10 w-full border-collapse text-left">
            <caption className="sr-only">How LOBY differs from other ways to take part</caption>
            <thead>
              <tr className={`${label} text-muted`}>
                <th scope="col" className="pb-3 font-medium">Model</th>
                <th scope="col" className="hidden pb-3 font-medium sm:table-cell">Example</th>
                <th scope="col" className="pb-3 text-right font-medium">What you do</th>
              </tr>
            </thead>
            <tbody className="text-lg sm:text-xl">
              {models.map((m) => (
                <tr key={m.model} className="border-t border-ink">
                  <th scope="row" className="py-5 pr-4 font-normal">{m.model}</th>
                  <td className={`${label} hidden py-5 pr-4 text-muted sm:table-cell`}>
                    {m.example}
                  </td>
                  <td className="py-5 text-right font-semibold">{m.line}</td>
                </tr>
              ))}
              <tr className="bg-ink text-paper">
                <th scope="row" className={`${display} px-5 py-5 text-3xl`}>LOBY</th>
                <td className={`${label} hidden py-5 pr-4 sm:table-cell`}>
                  Registered US nonprofits
                </td>
                <td className={`${display} px-5 py-5 text-right text-3xl`}>Fund the change.</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* Ledger */}
        <section id="ledger" className={`${wrap} scroll-mt-6 pt-16 sm:pt-24`}>
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className={label}>The ledger</p>
              <h2 className={`${display} mt-3 text-5xl sm:text-6xl`}>Every cost, in public.</h2>
              <p className="mt-6 max-w-md text-[17px] leading-[1.55]">
                The terms for the US launch. Each campaign&rsquo;s budget and ledger open with the
                first campaigns.
              </p>
            </div>
            <dl className="border-b border-ink lg:col-span-8">
              {ledger.map((r) => (
                <div
                  key={r.item}
                  className="grid gap-2 border-t border-ink py-5 sm:grid-cols-[14rem_1fr] sm:gap-8"
                >
                  <dt className={`${label} pt-1`}>{r.item}</dt>
                  <dd className="text-lg leading-[1.5]">{r.terms}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* About */}
        <section id="about" className={`${wrap} scroll-mt-6 py-16 sm:py-24`}>
          <div className="grid gap-8 border-t border-ink pt-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className={label}>About</p>
              <h2 className={`${display} mt-3 text-5xl sm:text-6xl`}>Lobbying for the people.</h2>
            </div>
            <div className="grid gap-8 text-[17px] leading-[1.55] sm:grid-cols-2 lg:col-span-8">
              <p>
                Corporations have lobbyists. Candidates have super PACs. LOBY is a crowdfunding
                platform for legislative and societal change: it lets ordinary Americans pool small
                amounts to fund professional, lawful advocacy, and see where every dollar goes.
              </p>
              <p>
                Campaigns are run by registered US 501(c)(3) and 501(c)(4) nonprofits, for any
                lawful cause, from either side. No candidates, PACs or ballot measures. LOBY does
                not promise outcomes. It shows the work and the money.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-ink text-paper">
        <div className={`${wrap} grid gap-10 py-12 sm:py-16 lg:grid-cols-12`}>
          <div className="lg:col-span-6">
            <Logo className="h-10 w-auto text-paper" />
            <p className={`${display} mt-6 text-4xl sm:text-5xl`}>Lobbying for the people.</p>
          </div>
          <nav aria-label="Footer" className="lg:col-span-3">
            <ul className="space-y-3">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className={`${label} underline-offset-4 hover:underline`}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className={`${label} leading-relaxed lg:col-span-3`}>
            Private beta preview. Campaigns and pledging open soon. Public launch January 2027.
          </p>
        </div>
      </footer>
    </>
  );
}
