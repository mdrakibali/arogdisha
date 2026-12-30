import Image from "next/image"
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
        "inline-flex shrink-0 items-center rounded-md focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring",
        isDarkSurface && "rounded-lg bg-background px-2.5 py-1",
        className,
      )}
      aria-label="আরোগদিশা হোমপেজ"
    >
      <Image
        src="/images/brand/arogdisha-logo.webp"
        alt="আরোগদিশা"
        width={144}
        height={48}
        priority
        unoptimized
        className={cn(
          "w-auto object-contain",
          isDarkSurface ? "h-9" : "h-10 sm:h-11",
        )}
      />
    </Link>
  )
}
