import type { ComponentProps } from "react"
import Link from "next/link"
import { cn } from "cn"

import { buttonVariants } from "@arogdisha/ui/components/ui/button"

type LinkButtonProps = ComponentProps<"a"> &
  Parameters<typeof buttonVariants>[0]

/** A link that looks like a button. Site pages open without a full reload. */
export function LinkButton({
  className,
  variant = "default",
  size = "default",
  href,
  ...props
}: LinkButtonProps) {
  const shared = {
    "data-slot": "button",
    className: cn(buttonVariants({ variant, size, className })),
    ...props,
  }
  return href?.startsWith("/") ? (
    <Link href={href} {...shared} />
  ) : (
    <a href={href} {...shared} />
  )
}
