"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { setApplicationStatus } from "@/app/actions/admin";

export const STATUS_LABEL: Record<string, string> = {
  new: "New",
  in_review: "In review",
  call_booked: "Call booked",
  approved: "Approved",
  declined: "Declined",
  withdrawn: "Withdrawn",
};

function Saving() {
  const { pending } = useFormStatus();
  return (
    <span aria-live="polite" className="font-mono text-xs text-muted">
      {pending ? "Saving…" : ""}
    </span>
  );
}

/** Changes an application's status as soon as a new one is picked. */
export function StatusSelect({ id, status, disabled }: { id: string; status: string; disabled?: boolean }) {
  const form = useRef<HTMLFormElement>(null);
  return (
    <form ref={form} action={setApplicationStatus} className="flex items-center gap-3">
      <input type="hidden" name="id" value={id} />
      <label className="sr-only" htmlFor={`status-${id}`}>Status</label>
      <select
        id={`status-${id}`}
        name="status"
        defaultValue={status}
        disabled={disabled}
        onChange={() => form.current?.requestSubmit()}
        className="border-2 border-ink bg-white px-3 py-2 font-mono text-sm disabled:opacity-60"
      >
        {Object.entries(STATUS_LABEL).map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
      <noscript>
        <button type="submit" className="border-2 border-ink px-3 py-2 font-mono text-sm">Save</button>
      </noscript>
      <Saving />
    </form>
  );
}
