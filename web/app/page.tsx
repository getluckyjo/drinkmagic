const distinctions = [
  { name: "Change.org", line: "Sign a petition." },
  { name: "GoFundMe", line: "Help a person." },
  { name: "ActBlue / WinRed", line: "Fund a candidate." },
];

const steps = [
  {
    title: "Pick a campaign",
    body: "Every campaign has a named goal, a public budget and milestones, run by a registered nonprofit.",
  },
  {
    title: "Fund it together",
    body: "Small amounts from many people pay for research, legal expertise, public awareness and professional advocacy.",
  },
  {
    title: "Follow every dollar",
    body: "Gifts go straight to the nonprofit and are released against milestones. LOBY never holds the money and publishes its own books.",
  },
];

export default function Home() {
  return (
    <>
      <header className="bg-ink text-white">
        <div className="mx-auto max-w-5xl px-6 pt-10 pb-16 sm:pt-14 sm:pb-20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-lime">
              Private beta
            </span>
            <span className="text-xs text-white/60">Public launch: January 2027</span>
          </div>
          <h1 className="mt-8 -ml-1 text-[5.5rem] font-black leading-none tracking-tighter text-lime sm:text-[8rem]">
            loby.
          </h1>
          <p className="mt-6 text-3xl font-bold sm:text-4xl">Lobbying for the people.</p>
          <p className="mt-3 max-w-xl text-lg text-white/80">
            A crowdfunding platform for legislative and societal change.
          </p>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-6 py-14">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">The opportunity</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            What if the people had lobbyists too?
          </h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">
            Corporations have lobbyists. Candidates have super PACs. LOBY lets ordinary Americans
            pool small amounts to fund professional, lawful advocacy for the causes they believe
            in, and to see every dollar at work.
          </p>
        </section>

        <section className="mx-auto max-w-5xl border-t border-rule px-6 py-12">
          <p className="text-xs font-bold uppercase tracking-wide text-ink">How it works</p>
          <ol className="mt-6 grid gap-8 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title}>
                <span className="text-sm font-black text-muted">0{i + 1}</span>
                <h3 className="mt-1 text-xl font-bold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-5xl border-t border-rule px-6 py-12">
          <p className="text-xs font-bold uppercase tracking-wide text-ink">The distinction</p>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {distinctions.map((d) => (
              <div key={d.name} className="py-3">
                <p className="text-lg font-bold">{d.name}</p>
                <p className="text-muted">{d.line}</p>
              </div>
            ))}
            <div className="bg-lime px-4 py-3">
              <p className="text-lg font-bold">LOBY</p>
              <p>Fund the change.</p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl border-t border-rule px-6 py-12">
          <p className="text-xs font-bold uppercase tracking-wide text-ink">Fair, visible fees</p>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">
            LOBY charges a small fee only on money that reaches a campaign, passes card costs on at
            cost, never pre-sets a tip, and publishes its own books, founder pay included.
          </p>
        </section>
      </main>

      <footer className="bg-ink text-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-12 sm:flex-row sm:items-end sm:justify-between">
          <p className="text-3xl font-bold leading-tight sm:text-4xl">
            Don&apos;t just sign a petition.
            <span className="block text-lime">Fund a movement.</span>
          </p>
          <p className="text-sm text-white/60">
            Beta preview. Campaigns and pledging open soon.
          </p>
        </div>
      </footer>
    </>
  );
}
