export type GlobalSearchCategoryId =
  | "all"
  | "hospital"
  | "doctor"
  | "diagnostic"
  | "test"
  | "pharmacy"
  | "blood-bank"

export interface SearchAreaOption {
  readonly value: string
  readonly label: string
}

export interface SearchCategoryTab {
  readonly id: GlobalSearchCategoryId
  readonly label: string
}

export interface GlobalSearchResultItem {
  readonly id: string
  readonly title: string
  readonly subtitle: string
  readonly categoryId: Exclude<GlobalSearchCategoryId, "all">
  readonly areaKey: string
  readonly href: string
  readonly keywords: readonly string[]
}

