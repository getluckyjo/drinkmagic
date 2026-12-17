// Shapes returned by the form server actions to their client forms.

import type { Preferences } from "@/lib/types";

export type FieldErrors = Record<string, string>;

export type PledgeState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors: FieldErrors; values: Record<string, string> }
  | { status: "sent"; preview: boolean; email: string };

export type ConfirmState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "confirmed"; campaignTitle: string; campaignSlug: string; amountCents: number };

export type ApplicationState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors: FieldErrors; values: Record<string, string> }
  | { status: "received"; preview: boolean; email: string };

export type SignInState =
  | { status: "idle" }
  | { status: "error"; message: string; email: string }
  | { status: "sent"; email: string };

export interface PreferencesState {
  status: "idle" | "saved" | "error";
  message: string;
  data: Preferences;
}
