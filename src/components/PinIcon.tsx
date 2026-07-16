export function PinIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 1.5c-2.49 0-4.5 2-4.5 4.47 0 3.35 4.5 8.53 4.5 8.53s4.5-5.18 4.5-8.53c0-2.47-2.01-4.47-4.5-4.47Z"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <circle cx="8" cy="6" r="1.6" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}
