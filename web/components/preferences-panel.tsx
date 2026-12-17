"use client";

import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import { updatePreferences } from "@/app/actions/preferences";
import type { PreferencesState } from "@/app/actions/types";
import { label, Notice } from "@/components/ui";
import { money } from "@/lib/format";
import type { Preferences } from "@/lib/types";

const base =
  "px-4 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.08em] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal";
const outline = `${base} border border-ink hover:bg-ink hover:text-paper`;
const solid = `${base} border border-ink bg-ink text-paper hover:underline decoration-signal decoration-2 underline-offset-4`;

export function PreferencesPanel({ token, initial }: { token: string; initial: Preferences }) {
  const [state, action, pending] = useActionState<PreferencesState, FormData>(updatePreferences, {
    status: "idle",
    message: "",
    data: initial,
  });
  const [confirming, setConfirming] = useState<string | null>(null);
  const d = state.data;
  const act = { action, token, pending };

  return (
    <div className="space-y-12">
      <div aria-live="polite">
        {state.status !== "idle" && (
          <Notice title={state.status === "error" ? "Not saved" : "Saved"}>
            <p>{state.message}</p>
          </Notice>
        )}
      </div>

      <p className="text-lg">
        Emails go to <strong className="break-all">{d.email}</strong>.
      </p>

      {d.unsubscribed && (
        <Notice title="Unsubscribed from everything">
          <p>
            No campaign updates, no monthly ledger and no email when gifts open. We&rsquo;ll only email
            you a receipt if you make a gift, or if something changes your pledge, like a campaign being
            cancelled. Turn anything back on below.
          </p>
        </Notice>
      )}

      <section aria-labelledby="pledges-heading">
        <h2 id="pledges-heading" className={label}>
          Campaigns you back
        </h2>
        {d.pledges.length === 0 ? (
          <p className="mt-4">You have no active pledges.</p>
        ) : (
          <ul className="mt-4 border-b border-ink">
            {d.pledges.map((p) => (
              <li key={p.id} className="border-t border-ink py-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <p className="font-semibold">
                    {p.campaignSlug ? (
                      <Link href={`/campaigns/${p.campaignSlug}`} className="underline underline-offset-4">
                        {p.campaignTitle}
                      </Link>
                    ) : (
                      p.campaignTitle
                    )}
                  </p>
                  <p className="font-mono">
                    {money(p.amountCents)} {p.confirmed ? "pledged" : "· not confirmed"}
                  </p>
                </div>
                {p.orgName && <p className="mt-1 text-sm text-muted">Run by {p.orgName}</p>}
                {!p.confirmed && (
                  <p className="mt-2 text-sm">It counts once you click the link in the email we sent you.</p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {p.confirmed && (
                    <>
                      <p className="mr-1 text-[15px]">
                        Updates from this campaign: <strong>{p.updatesOn ? "on" : "off"}</strong>
                      </p>
                      <ActionButton {...act} intent={p.updatesOn ? "pledge-updates-off" : "pledge-updates-on"} pledge={p.id}>
                        {p.updatesOn ? "Stop updates" : "Get updates"}
                      </ActionButton>
                    </>
                  )}
                  {confirming !== p.id && (
                    <button type="button" className={outline} onClick={() => setConfirming(p.id)}>
                      Cancel pledge
                    </button>
                  )}
                </div>

                {confirming === p.id && (
                  <div className="mt-4 border-2 border-ink bg-white p-4">
                    <p>
                      Cancel your {money(p.amountCents)} pledge? It stops counting in the campaign&rsquo;s total,
                      and we won&rsquo;t ask you to give when gifts open.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <ActionButton {...act} intent="pledge-cancel" pledge={p.id} solid>
                        Yes, cancel it
                      </ActionButton>
                      <button type="button" className={outline} onClick={() => setConfirming(null)}>
                        Keep my pledge
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="ledger-heading">
        <h2 id="ledger-heading" className={label}>
          LOBY&rsquo;s monthly ledger
        </h2>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-ink py-5">
          <p>
            What came in and what went out, once a month: <strong>{d.newsOn ? "on" : "off"}</strong>
          </p>
          <ActionButton {...act} intent={d.newsOn ? "news-off" : "news-on"}>
            {d.newsOn ? "Stop the ledger" : "Send me the ledger"}
          </ActionButton>
        </div>
      </section>

      {!d.unsubscribed && (
        <section aria-labelledby="everything-heading">
          <h2 id="everything-heading" className={label}>
            Everything
          </h2>
          <div className="mt-4 border-y border-ink py-5">
            <p>
              Unsubscribe from campaign updates, the ledger and the one email when gifts open. Your
              pledges stay and still count; cancel them above if you want to. We&rsquo;ll still send a
              receipt if you make a gift, and tell you if something changes your pledge.
            </p>
            <div className="mt-4">
              <ActionButton {...act} intent="unsubscribe-all" solid>
                Unsubscribe from everything
              </ActionButton>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function ActionButton({
  action,
  token,
  pending,
  intent,
  pledge,
  solid: isSolid,
  children,
}: {
  action: (fd: FormData) => void;
  token: string;
  pending: boolean;
  intent: string;
  pledge?: string;
  solid?: boolean;
  children: ReactNode;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="intent" value={intent} />
      {pledge && <input type="hidden" name="pledge" value={pledge} />}
      <button type="submit" disabled={pending} className={isSolid ? solid : outline}>
        {children}
      </button>
    </form>
  );
}
