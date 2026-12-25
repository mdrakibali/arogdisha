import type { ContributionSummary } from "@arogdisha/contracts"

export type ContributionStatusTone = "approved" | "rejected" | "pending"

export function getContributionStatusMeta(
  status: ContributionSummary["status"],
): {
  readonly tone: ContributionStatusTone
  readonly className: string
} {
  switch (status) {
    case "APPROVED":
      return {
        tone: "approved",
        className: "bg-status-verified-bg text-status-verified",
      }
    case "REJECTED":
    case "WITHDRAWN":
      return {
        tone: "rejected",
        className: "bg-status-rejected-bg text-status-rejected",
      }
    default:
      return {
        tone: "pending",
        className: "bg-status-pending-bg text-status-pending",
      }
  }
}
