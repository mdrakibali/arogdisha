const CROSS = "M-7-22H7V-7H22V7H7V22H-7V7H-22V-7H-7z"
const SPARKLE = "M0-11Q1.5-1.5 11 0Q1.5 1.5 0 11Q-1.5 1.5-11 0Q-1.5-1.5 0-11z"

/** A blank result card, like the ones on the phone in the drawing. */
function Card({
  x,
  y,
  children,
}: {
  readonly x: number
  readonly y: number
  readonly children: React.ReactNode
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width="206"
        height="70"
        rx="13"
        className="fill-card drop-shadow-md"
      />
      <g
        className="fill-none stroke-primary"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </g>
      <rect
        x="72"
        y="23"
        width="100"
        height="8"
        rx="4"
        className="fill-primary/20"
      />
      <rect
        x="72"
        y="40"
        width="70"
        height="8"
        rx="4"
        className="fill-primary/20"
      />
    </g>
  )
}

/**
 * Fills the space above the hero drawing on wide screens. It uses the drawing's
 * own 720 × 520 grid, so everything above the drawing has a negative y.
 */
export function HeroDecoration() {
  return (
    <svg
      viewBox="0 0 720 520"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden size-full overflow-visible lg:block"
    >
      <defs>
        <linearGradient
          id="hero-arc"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="-190"
          x2="0"
          y2="230"
          className="text-action"
        >
          <stop stopColor="currentColor" stopOpacity=".35" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#hero-arc)" strokeWidth="1.5">
        <circle cx="355" cy="180" r="372" />
        <circle cx="325" cy="180" r="322" />
      </g>

      <g
        className="fill-none stroke-action/35"
        strokeWidth="2.2"
        strokeLinejoin="round"
      >
        <path d={CROSS} transform="translate(30 -92)" />
        <path d={CROSS} transform="translate(706 12) scale(.85)" />
        <path
          d="M436-66C462-104 498-72 530-92S570-134 606-122S640-108 656-98"
          strokeDasharray="6 7"
          strokeLinecap="round"
        />
      </g>

      <g className="fill-action/45">
        <path d={SPARKLE} transform="translate(408 -88)" />
        <path d={SPARKLE} transform="translate(88 44) scale(1.15)" />
        <path
          fillRule="evenodd"
          d="M668-88C658-101 653-108 653-115A15 15 0 0 1 683-115C683-108 678-101 668-88zM668-109.5A5.5 5.5 0 1 0 668-120.5A5.5 5.5 0 0 0 668-109.5z"
        />
      </g>

      <Card x={138} y={-52}>
        <circle cx="37" cy="25" r="9.5" />
        <path d="M27.5 23Q37 23 41 17Q43 22 46.5 23" />
        <path d="M18 54V50Q18 39 30 38.5L37 46L44 38.5Q56 39 56 50V54z" />
        <path d="M28 39V46M46 39V44" />
        <circle cx="46" cy="47" r="2.5" />
      </Card>
      <circle cx="327" cy="-37" r="6" className="fill-success" />

      <Card x={420} y={-52}>
        <path d="M37 56C27 44 22 37 22 29A15 15 0 0 1 52 29C52 37 47 44 37 56z" />
        <circle cx="37" cy="29" r="5.5" />
      </Card>
    </svg>
  )
}
