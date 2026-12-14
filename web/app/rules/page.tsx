import type { Metadata } from "next";
import { photos, PhotoBand } from "@/components/campaign-photos";
import { DocSections } from "@/components/doc-page";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Campaign rules" };

const sections = [
  {
    title: "Who can run a campaign",
    body: (
      <>
        <p>Registered US 501(c)(3) and 501(c)(4) organizations that are:</p>
        <ul>
          <li>listed with the IRS under that status, and not on its revocation list;</li>
          <li>registered and in good standing in their home state;</li>
          <li>not barred from soliciting by any state charity regulator.</li>
        </ul>
        <p>We check these before a campaign opens, and again before any money moves.</p>
      </>
    ),
  },
  {
    title: "What campaigns are for",
    body: (
      <>
        <p>
          Lawful advocacy for a specific change: a bill, a rule, a court case, a public decision.
          Campaigns fund research, legal work, public awareness, organizing and professional
          lobbying.
        </p>
        <p>
          Any cause, from either side. We apply the same rules to every campaign, and publish them
          here.
        </p>
      </>
    ),
  },
  {
    title: "What campaigns can't do",
    body: (
      <ul>
        <li>Support or oppose candidates or parties, or fund PACs.</li>
        <li>Fund ballot measures. (Not in our first version; state reporting rules apply.)</li>
        <li>Raise money for individuals, or sell products or rewards.</li>
        <li>Promote violence, harassment or hatred, or break the law.</li>
        <li>Promise outcomes. Campaigns promise work, and report on it.</li>
      </ul>
    ),
  },
  {
    title: "What every campaign publishes",
    body: (
      <ul>
        <li>The specific change it wants, and why now.</li>
        <li>The organization, its tax status and EIN, and whether gifts are tax-deductible.</li>
        <li>A budget, line by line, in the order lines get funded.</li>
        <li>Milestones: things it will deliver, with dates.</li>
        <li>The people doing the work, including any registered lobbyists.</li>
      </ul>
    ),
  },
  {
    title: "Reporting",
    body: (
      <ul>
        <li>An update at least every month.</li>
        <li>A report on each milestone within 14 days of its due date, done or not.</li>
        <li>Spending reported against the budget, with receipts LOBY can sample.</li>
        <li>A final report on every dollar within 60 days of the campaign&rsquo;s end.</li>
      </ul>
    ),
  },
  {
    title: "Changes",
    body: (
      <p>
        A campaign can change its budget or milestones only with LOBY&rsquo;s approval. Every change is
        published as an update, with the old and new figures and the reason, and backers are told.
      </p>
    ),
  },
  {
    title: "When things go wrong",
    body: (
      <ul>
        <li>No update for 45 days: we say so on the campaign page and pause new pledges and gifts.</li>
        <li>A missed milestone: the campaign must explain it in public, and say what happens next.</li>
        <li>Loss of tax-exempt status or good standing: the campaign closes at once and backers are told.</li>
        <li>Serious breach of these rules: we close the campaign and publish why.</li>
      </ul>
    ),
  },
  {
    title: "501(c)(3) lobbying limits",
    body: (
      <p>
        Charities can lobby only within legal limits, either under the 501(h) election or the
        &ldquo;substantial part&rdquo; test, and grassroots lobbying has a lower cap. We ask about this when
        you apply, and the campaign budget has to fit your limits. If unsure, ask your accountant
        or lawyer before you apply.
      </p>
    ),
  },
  {
    title: "Complaints",
    body: (
      <p>
        If you think a campaign breaks these rules, tell us. We reply to every complaint, and
        publish the outcome when we act on one.
      </p>
    ),
  },
];

export default function RulesPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        eyebrow="Campaign rules"
        title="Clear rules, applied evenly."
        intro="Being open to every side only works if the rules are public and the same for everyone. These are ours."
      />
      <DocSections sections={sections} />
      <PhotoBand photo={photos.focus} id="rules-heading" eyebrow="Same rules for everyone" title="Every side. One rulebook.">
        <p>Any lawful cause can apply. Every campaign plays by the rules on this page, in public.</p>
      </PhotoBand>
    </main>
  );
}
