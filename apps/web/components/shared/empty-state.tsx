import type { ReactNode } from "react"

import { Illustration } from "@/components/shared/illustration"
import type { IllustrationName } from "@/constants/illustration.constant"

type EmptyStateProps = {
  readonly title: string
  readonly description?: string
  readonly illustration?: IllustrationName
  readonly children?: ReactNode
}

export function EmptyState({
  title,
  description,
  illustration = "spot-empty",
  children,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-5 py-8 text-center">
      <Illustration name={illustration} className="h-auto w-52" />
      <p className="text-lg font-semibold text-primary">{title}</p>
      {description ? (
        <p className="max-w-lg text-base text-muted-foreground">
          {description}
        </p>
      ) : null}
      {children}
    </div>
  )
}
