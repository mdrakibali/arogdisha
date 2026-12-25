import type { PageItem } from "../types/pagination.type"

const BN_NUMBER = new Intl.NumberFormat("bn-BD")

export function formatBnNumber(value: number): string {
  return BN_NUMBER.format(value)
}

export function buildPageRange(current: number, total: number): PageItem[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages: PageItem[] = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) pages.push("ellipsis")
  for (let p = start; p <= end; p++) pages.push(p)
  if (end < total - 1) pages.push("ellipsis")
  pages.push(total)

  return pages
}
