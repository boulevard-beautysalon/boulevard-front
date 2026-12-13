/** Thin plus; rotate 45° to turn it into a close cross (FAQ toggles). */
export default function PlusIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" aria-hidden className={className}>
      <path d="M16 4v24M4 16h24" />
    </svg>
  );
}
