import Image from "next/image"

import {
  ILLUSTRATIONS,
  type IllustrationName,
} from "@/constants/illustration.constant"

type IllustrationProps = {
  readonly name: IllustrationName
  /** Leave empty when the drawing only decorates text that says the same. */
  readonly alt?: string
  readonly className?: string
  readonly priority?: boolean
}

export function Illustration({
  name,
  alt = "",
  className,
  priority,
}: IllustrationProps) {
  const { width, height } = ILLUSTRATIONS[name]
  return (
    <Image
      src={`/illustrations/${name}.svg`}
      alt={alt}
      width={width}
      height={height}
      className={className}
      priority={priority}
      unoptimized
    />
  )
}
