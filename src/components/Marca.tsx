/** Contorno do octagrama da marca (mesma geometria do favicon), usa a cor do texto. */
export function Octagrama({ className = "", traco = 30 }: { className?: string; traco?: number }) {
  return (
    <svg viewBox="143 143 794 794" aria-hidden="true" focusable="false" className={className}>
      <path d="M540 143 L667 270 L810 270 L810 413 L937 540 L810 667 L810 810 L667 810 L540 937 L413 810 L270 810 L270 667 L143 540 L270 413 L270 270 L413 270Z" fill="none" stroke="currentColor" strokeWidth={traco} strokeLinejoin="miter" />
    </svg>
  );
}
