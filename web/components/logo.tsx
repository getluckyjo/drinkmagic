export function Logo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 420 112"
      role="img"
      aria-label="LOBY"
      className={className}
    >
      <g fill="currentColor">
        <path d="M0 0h20v72h48v20H0z M80 0h80v92H80z M100 20v52h40V20z" fillRule="evenodd" />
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
