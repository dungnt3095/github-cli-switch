export const HeaderArt = () => (
  <svg
    className="pointer-events-none absolute top-0 right-0 h-full w-[520px]"
    viewBox="0 0 520 100"
    preserveAspectRatio="xMaxYMax slice"
    aria-hidden
  >
    <path d="M0 100C90 100 120 40 230 46s150 40 290-30v84z" fill="#8b6cf0" opacity=".22" />
    <path d="M90 100c80-4 130-44 220-30s130 6 210-26v56z" fill="#a78bfa" opacity=".2" />
    <circle cx="120" cy="50" r="42" fill="#8b6cf0" opacity=".4" />
    <g transform="translate(-210)" fill="none" stroke="#2e2463" strokeWidth="7" strokeLinecap="round">
      <path d="M316 32v36M346 42c0 18-20 12-30 22" />
      <circle cx="316" cy="28" r="6" />
      <circle cx="316" cy="73" r="6" />
      <circle cx="346" cy="37" r="6" />
    </g>
  </svg>
);
