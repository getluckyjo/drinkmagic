"use client";

import type { ReactNode } from "react";

export function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className="w-full bg-ink px-6 py-4 text-left font-semibold text-paper decoration-signal decoration-2 underline-offset-4 hover:underline disabled:opacity-70 sm:w-auto"
    >
      {pending ? "Sending…" : children}
    </button>
  );
}
