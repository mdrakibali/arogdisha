import type { ReactNode } from "react"

import {
  AdminIllustration,
  type AdminIllustrationName,
} from "@/components/shared/admin-illustration"

export function AdminEmptyState({
  title,
  description,
  illustration = "empty",
  children,
}: {
  readonly title: string
  readonly description?: string
  readonly illustration?: AdminIllustrationName
  readonly children?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card px-5 py-7 text-center">
      <AdminIllustration name={illustration} className="h-auto w-48" />
      <p className="text-lg font-semibold text-primary">{title}</p>
      {description ? (
        <p className="max-w-md text-sm text-muted-foreground sm:text-base">
          {description}
        </p>
      ) : null}
      {children ? <div className="pt-1">{children}</div> : null}
    </div>
  )
}
