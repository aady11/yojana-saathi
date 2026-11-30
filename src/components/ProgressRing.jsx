/**
 * ProgressRing.jsx — a plain SVG progress ring for ticked documents.
 * No animation, no library. The accessible label carries the same information
 * as the ring so it is not colour-only.
 */

export default function ProgressRing({ value, total, label, caption }) {
  const safeTotal = Math.max(1, Number(total) || 0);
  const safeValue = Math.max(0, Math.min(Number(value) || 0, safeTotal));
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const ratio = safeValue / safeTotal;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div className="progress-ring" role="img" aria-label={label}>
      <svg viewBox="0 0 88 88" aria-hidden="true" focusable="false">
        <circle cx="44" cy="44" r={radius} fill="none" stroke="var(--line)" strokeWidth="5.5" />
        <circle
          cx="44"
          cy="44"
          r={radius}
          fill="none"
          stroke="var(--saffron)"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <div className="progress-ring-label">
        {safeValue}/{safeTotal}
        <span>{caption}</span>
      </div>
    </div>
  );
}
