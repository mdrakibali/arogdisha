import type { ReactNode } from "react"

import type { IllustrationName } from "@/constants/illustration.constant"

export interface FilterOption {
  readonly id: string
  readonly label: string
}

export interface FilterGroupConfig {
  readonly id: string
  readonly title: string
  readonly options: readonly FilterOption[]
  readonly selectedIds: readonly string[]
  readonly onToggle: (id: string) => void
}

export type FilterSidebarProps = {
  readonly ariaLabel: string
  readonly groups: readonly FilterGroupConfig[]
  readonly onApply: () => void
  readonly extraFields?: ReactNode
  readonly onReset?: () => void
}

export type ActiveFilterChipsProps = {
  readonly groups: readonly FilterGroupConfig[]
  readonly onReset?: () => void
}

export type FilterGroupListProps = {
  readonly groups: readonly FilterGroupConfig[]
  readonly extraFields?: ReactNode
  readonly idPrefix: string
}

export type DirectorySearchProps = {
  readonly illustration?: IllustrationName
  readonly headingId: string
  readonly breadcrumb: string
  readonly title: string
  readonly description: string
  readonly searchLabel: string
  readonly searchQuery: string
  readonly selectedArea: string
  readonly areaOptions: readonly {
    readonly value: string
    readonly label: string
  }[]
  readonly onSearchQueryChange: (value: string) => void
  readonly onAreaChange: (value: string) => void
  readonly onSearchSubmit: () => void
  readonly showContributeButton?: boolean
  readonly contributeHref?: string
  readonly extraAction?: {
    readonly label: string
    readonly href: string
    readonly external?: boolean
  }
}
