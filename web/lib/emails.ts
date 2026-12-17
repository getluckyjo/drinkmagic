import "server-only";
import { config } from "@/lib/config";
import { DEDUCTIBILITY, NONPROFIT_LABEL, money } from "@/lib/format";
import type { NonprofitType } from "@/lib/types";

// Email templates. Plain text first; the HTML is the same words in the brand's colors.
// Voice: plainspoken, short, no hype, never promises an outcome.

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

interface Block {
  p?: string;
  button?: { label: string; url: string };
  small?: string;
}

/**
 * Builds the plain text and HTML. Emails to backers pass their preferences page, which goes
 * in the footer with LOBY's postal address once that is set.
 */
function render(heading: string, blocks: Block[], preferencesUrl?: string): { text: string; html: string } {
  const address = config.postalAddress;
  const text = [
    heading.toUpperCase(),
    "",
    ...blocks.flatMap((b) => [
      b.p ?? (b.button ? `${b.button.label}: ${b.button.url}` : b.small ?? ""),
      "",
    ]),
    "LOBY. Lobbying for the people.",
    ...(preferencesUrl ? [`Change your emails, unsubscribe or cancel a pledge: ${preferencesUrl}`] : []),
    ...(address ? [address] : []),
  ].join("\n");
  const body = blocks
    .map((b) => {
      if (b.p) return `<p style="margin:0 0 16px;font-size:16px;line-height:1.55">${esc(b.p)}</p>`;
      if (b.button)
        return `<p style="margin:24px 0"><a href="${esc(b.button.url)}" style="display:inline-block;background:#20211D;color:#F5F0E5;padding:14px 22px;text-decoration:none;font-weight:600">${esc(b.button.label)}</a></p>`;
      return `<p style="margin:0 0 16px;font-size:13px;line-height:1.5;color:#625F55">${esc(b.small ?? "")}</p>`;
    })
    .join("");
  const html = `<!doctype html><html><body style="margin:0;background:#F5F0E5;color:#20211D;font-family:Arial,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="margin:0 0 24px;font:700 22px Arial,sans-serif;letter-spacing:1px">LOBY<span style="color:#E74725">_</span></p>
<h1 style="margin:0 0 20px;font:800 28px/1.1 'Arial Narrow',Arial,sans-serif;text-transform:uppercase">${esc(heading)}</h1>
${body}
<div style="margin:32px 0 0;border-top:1px solid #20211D;padding-top:12px;font-size:12px;line-height:1.5;color:#625F55">
<p style="margin:0">LOBY. Lobbying for the people.</p>
${preferencesUrl ? `<p style="margin:8px 0 0"><a href="${esc(preferencesUrl)}" style="color:#20211D">Change your emails, unsubscribe or cancel a pledge</a></p>` : ""}
${address ? `<p style="margin:8px 0 0">${esc(address)}</p>` : ""}
</div>
</div></body></html>`;
  return { text, html };
}

export function pledgeConfirmEmail(a: {
  campaignTitle: string;
  orgName: string;
  nonprofitType: NonprofitType;
  amountCents: number;
  confirmUrl: string;
  preferencesUrl: string;
}) {
  return {
    subject: `Confirm your ${money(a.amountCents)} pledge`,
    ...render("Confirm your pledge", [
      { p: `You pledged ${money(a.amountCents)} to "${a.campaignTitle}", run by ${a.orgName}.` },
      { p: "Your pledge only counts once you confirm it. The link works for 7 days." },
      { button: { label: "Confirm my pledge", url: a.confirmUrl } },
      {
        small:
          "A pledge is not a payment. When gifts open, we’ll email you once to ask whether you want to turn it into a gift. If you didn’t make this pledge, ignore this email and nothing happens.",
      },
      { p: DEDUCTIBILITY[a.nonprofitType] },
    ], a.preferencesUrl),
  };
}

export function pledgeAlreadyConfirmedEmail(a: { campaignTitle: string; campaignUrl: string; preferencesUrl: string }) {
  return {
    subject: "You’ve already pledged to this campaign",
    ...render("You’ve already pledged", [
      { p: `Someone, probably you, tried to pledge again to "${a.campaignTitle}" with this email address.` },
      { p: "Your confirmed pledge hasn’t changed. To change the amount, reply to this email and we’ll update it." },
      { button: { label: "See the campaign", url: a.campaignUrl } },
    ], a.preferencesUrl),
  };
}

export function pledgeConfirmedEmail(a: {
  campaignTitle: string;
  orgName: string;
  nonprofitType: NonprofitType;
  amountCents: number;
  campaignUrl: string;
  preferencesUrl: string;
}) {
  return {
    subject: `Pledge confirmed: ${a.campaignTitle}`,
    ...render("Your pledge counts", [
      { p: `Your ${money(a.amountCents)} pledge to "${a.campaignTitle}" is confirmed and now shows in the campaign's total.` },
      {
        p: `What happens next: when gifts open, we'll email you once to ask whether you want to turn your pledge into a gift. It goes straight to ${a.orgName}, a ${NONPROFIT_LABEL[a.nonprofitType]}. ${DEDUCTIBILITY[a.nonprofitType]}`,
      },
      { p: "Until then you’ll hear about milestones and monthly updates from the campaign, and nothing else unless you asked for it." },
      { button: { label: "See the campaign", url: a.campaignUrl } },
      { small: "Every email from us has a link at the bottom to change what you get or cancel your pledge." },
    ], a.preferencesUrl),
  };
}

export function applicationReceivedEmail(a: { contactName: string; campaignTitle: string }) {
  return {
    subject: "We’ve received your campaign application",
    ...render("Application received", [
      { p: `Thanks, ${a.contactName}. We've received your application for "${a.campaignTitle}".` },
      {
        p: "What happens next: we check your organization’s IRS and state records, then reply within 5 working days, usually to book a 30-minute call. If it’s a fit, we build the campaign page with you: goal, budget, milestones and the people doing the work.",
      },
      { small: "Questions? Reply to this email." },
    ]),
  };
}

export function applicationAlertEmail(a: {
  legalName: string;
  ein: string;
  nonprofitType: NonprofitType;
  campaignTitle: string;
  budgetCents: number;
  contactEmail: string;
}) {
  return {
    subject: `New application: ${a.campaignTitle}`,
    ...render("New campaign application", [
      { p: `${a.legalName} (EIN ${a.ein}, ${NONPROFIT_LABEL[a.nonprofitType]})` },
      { p: `Campaign: ${a.campaignTitle}. Budget estimate: ${money(a.budgetCents)}.` },
      { p: `Contact: ${a.contactEmail}` },
      { small: "Review it in the applications table in Supabase." },
    ]),
  };
}
