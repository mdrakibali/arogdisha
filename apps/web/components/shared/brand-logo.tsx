import Link from "next/link"
import { cn } from "cn"

type BrandLogoProps = Readonly<{
  tone?: "light" | "dark"
  href?: string
  className?: string
}>

export function BrandLogo({
  tone = "light",
  href = "/",
  className,
}: BrandLogoProps) {
  const isDarkSurface = tone === "dark"

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring",
        className,
      )}
      aria-label="আরোগদিশা হোমপেজ"
    >
      <svg
        width="36"
        height="36"
        viewBox="0 0 42 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M21 4C13.82 4 8 9.82 8 17C8 26.5 21 38 21 38C21 38 34 26.5 34 17C34 9.82 28.18 4 21 4Z"
          fill="currentColor"
          className={isDarkSurface ? "text-primary-foreground" : "text-primary"}
        />
        <path
          d="M15.5 18.2L19.5 14.2M19.5 14.2H16.2M19.5 14.2V17.5M21.5 21.8L26.5 16.8M26.5 16.8H23.2M26.5 16.8V20.1"
          stroke="currentColor"
          className={isDarkSurface ? "text-primary" : "text-primary-foreground"}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        lang="en"
        className={cn(
          "font-english text-2xl font-bold tracking-tight lowercase leading-none",
          isDarkSurface ? "text-primary-foreground" : "text-primary",
        )}
      >
        arogdisha
      </span>
    </Link>
  )
}
