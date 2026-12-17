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
