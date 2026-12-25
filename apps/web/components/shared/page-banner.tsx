import type { ReactNode } from "react"
import Link from "next/link"
import { cn } from "cn"

import { Illustration } from "@/components/shared/illustration"
import type { IllustrationName } from "@/constants/illustration.constant"
import {
  PageBreadcrumb,
  type BreadcrumbItem,
} from "@arogdisha/ui/components/common/page-breadcrumb"

type PageBannerProps = {
  readonly headingId: string
  readonly title: string
  readonly description: string
  readonly breadcrumbs: readonly BreadcrumbItem[]
  readonly illustration: IllustrationName
  /** Forms and lists hide the drawing on phones so the content stays close. */
  readonly compact?: boolean
  readonly children?: ReactNode
}

export function PageBanner({
  headingId,
  title,
  description,
  breadcrumbs,
  illustration,
  compact = false,
  children,
}: PageBannerProps) {
  return (
    <section
      aria-labelledby={headingId}
      className="overflow-hidden border-b border-border bg-muted"
    >
      <div className="container grid items-end gap-x-8 md:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)]">
        <div
          className={cn(
            "space-y-3 self-center md:py-10",
            compact ? "py-5" : "pt-6 pb-4",
          )}
        >
          <PageBreadcrumb items={breadcrumbs} LinkComponent={Link} />
          <h1
            id={headingId}
            className="text-[1.75rem] font-bold leading-snug text-primary sm:text-4xl lg:text-[2.625rem]"
          >
            {title}
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {description}
          </p>
          {children}
        </div>
        <Illustration
          name={illustration}
          priority
          className={cn(
            "h-auto w-full max-w-sm justify-self-end md:max-w-none",
            compact && "hidden md:block",
          )}
        />
      </div>
    </section>
  )
}
