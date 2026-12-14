// Shapes returned by the form server actions to their client forms.

export type FieldErrors = Record<string, string>;

export type PledgeState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors: FieldErrors; values: Record<string, string> }
  | { status: "sent"; preview: boolean; email: string };

export type ConfirmState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "confirmed"; campaignTitle: string; campaignSlug: string; amountCents: number };
