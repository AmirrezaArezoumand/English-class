import type { ReactNode } from "react";

/** The reference's solid gold icons, drawn here so they stay sharp at any size. */
const shapes = {
  abc: (
    <>
      {[
        ["A", 14, 3, "var(--block-a)"],
        ["B", 3, 25, "var(--block-b)"],
        ["C", 25, 25, "var(--block-c)"],
      ].map(([letter, x, y, color]) => (
        <g key={letter}>
          <rect x={x} y={y} width="20" height="20" rx="4" style={{ fill: color as string }} />
          <text x={Number(x) + 10} y={Number(y) + 15.5} fill="#fff" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize="15" textAnchor="middle">
            {letter}
          </text>
        </g>
      ))}
    </>
  ),
  book: (
    <>
      <path d="M2 12c8-4 15-4 22 1 7-5 14-5 22-1v31c-8-3-15-3-22 2-7-5-14-5-22-2z" style={{ fill: "var(--book-cover)" }} />
      <path d="M5 9c7-4 13-3 19 2v30c-6-4-12-5-19-2zM43 9c-7-4-13-3-19 2v30c6-4 12-5 19-2z" style={{ fill: "var(--book-page)" }} />
      <path d="M9 15c4-1.5 7-1 11 1M9 22c4-1.5 7-1 11 1M9 29c4-1.5 7-1 11 1M39 15c-4-1.5-7-1-11 1M39 22c-4-1.5-7-1-11 1M39 29c-4-1.5-7-1-11 1" stroke="var(--surface)" strokeWidth="1.6" fill="none" opacity="0.6" />
    </>
  ),
  headphones: (
    <>
      <path d="M8 30v-6a16 16 0 0 1 32 0v6" fill="none" style={{ stroke: "var(--phones)" }} strokeWidth="5" strokeLinecap="round" />
      <rect x="4" y="26" width="12" height="18" rx="6" style={{ fill: "var(--phones)" }} />
      <rect x="32" y="26" width="12" height="18" rx="6" style={{ fill: "var(--phones)" }} />
      <rect x="13" y="28" width="5" height="14" rx="2.5" fill="#f4f6fb" />
      <rect x="30" y="28" width="5" height="14" rx="2.5" fill="#f4f6fb" />
    </>
  ),
  chart: (
    <>
      <path d="M5 33h8v12H5zM16 27h8v18h-8zM27 22h8v23h-8zM38 16h8v29h-8z" style={{ fill: "var(--bars)" }} />
      <path d="M4 24 17 13l8 5L40 5M30 4h11v11" fill="none" style={{ stroke: "var(--arrow)" }} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  trophy: (
    <>
      <path d="M13 5h22v12a11 11 0 0 1-22 0zM21 27h6v10h-6zM13 37h22v7H13z" />
      <path d="M13 9H6c0 8 3 12 9 13M35 9h7c0 8-3 12-9 13" fill="none" stroke="url(#gold)" strokeWidth="4" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type GoldIconName = keyof typeof shapes;

export function GoldIcon({ name, className }: { name: GoldIconName; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className={className} fill="url(#gold)">
      {shapes[name]}
    </svg>
  );
}

/** Rendered once in the layout: the gradient every gold icon and gold line icon points at. */
export function GoldGradient() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: "var(--icon-light)" }} />
          <stop offset="0.55" style={{ stopColor: "var(--icon)" }} />
          <stop offset="1" style={{ stopColor: "var(--icon-dark)" }} />
        </linearGradient>
        <linearGradient id="gold-ui" x1="0" y1="0" x2="0" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: "var(--icon-light)" }} />
          <stop offset="0.55" style={{ stopColor: "var(--icon)" }} />
          <stop offset="1" style={{ stopColor: "var(--icon-dark)" }} />
        </linearGradient>
      </defs>
    </svg>
  );
}
