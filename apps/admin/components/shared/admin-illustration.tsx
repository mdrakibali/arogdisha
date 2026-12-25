import Image from "next/image"

/** Drawings in `public/illustrations`. Decorative: nearby text says the same. */
const SIZES = {
  done: { width: 360, height: 240 },
  empty: { width: 360, height: 240 },
  error: { width: 360, height: 240 },
  forbidden: { width: 360, height: 240 },
  login: { width: 560, height: 620 },
  lost: { width: 360, height: 240 },
  overview: { width: 420, height: 220 },
} as const

export type AdminIllustrationName = keyof typeof SIZES

export function AdminIllustration({
  name,
  className,
}: {
  readonly name: AdminIllustrationName
  readonly className?: string
}) {
  return (
    <Image
      src={`/illustrations/${name}.svg`}
      alt=""
      {...SIZES[name]}
      className={className}
      unoptimized
    />
  )
}
