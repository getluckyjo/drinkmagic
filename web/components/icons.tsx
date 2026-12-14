import type { ReactNode } from "react";

// Line icons on a 24px grid, drawn to match the site's 2px ink rules. Decorative only:
// every icon sits next to words that say the same thing, so screen readers skip them.

const shapes: Record<string, ReactNode> = {
  apply: (
    <>
      <path d="M4 20h4L19 9l-4-4L4 16v4z" />
      <path d="M13 7l4 4" />
    </>
  ),
  checks: (
    <>
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" />
      <path d="M8.5 12l2.5 2.5 4.5-4.5" />
    </>
  ),
  call: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  build: (
    <>
      <rect x="3" y="3" width="18" height="18" />
      <path d="M3 9h18M9 21V9" />
    </>
  ),
  agree: (
    <>
      <path d="M14 3H5v18h14V8z" />
      <path d="M14 3v5h5" />
      <path d="M8 17c1.5-2 2.5-2 3 0s1.5 1 2.5-.5" />
    </>
  ),
  launch: (
    <>
      <path d="M5 21V4" />
      <path d="M5 4h12l-2.5 4L17 12H5" />
    </>
  ),
  page: (
    <>
      <rect x="3" y="4" width="18" height="16" />
      <path d="M3 9h18M7 13h6M7 16h10" />
    </>
  ),
  wallet: (
    <>
      <rect x="3" y="6" width="18" height="14" />
      <path d="M3 10h18M15 15h3" />
      <path d="M6 6l9-3 1 3" />
    </>
  ),
  megaphone: (
    <>
      <path d="M3 10v4h4l8 5V5L7 10H3z" />
      <path d="M19 9a4 4 0 0 1 0 6" />
    </>
  ),
  percent: (
    <>
      <path d="M19 5L5 19" />
      <circle cx="7" cy="7" r="2.5" />
      <circle cx="17" cy="17" r="2.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  receipt: (
    <>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
  ban: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M5.6 5.6l12.8 12.8" />
    </>
  ),
  scale: (
    <>
      <path d="M12 3v18M7 21h10M5 7h14" />
      <path d="M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z" />
    </>
  ),
};

export type IconName = keyof typeof shapes;

export function Icon({ name, className = "h-6 w-6" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {shapes[name]}
    </svg>
  );
}
