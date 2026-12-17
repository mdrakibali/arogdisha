import type {
  ManagedUserAccountStatus,
  ServicePriceRow,
} from "@/types/admin.type"

export const ACCOUNT_STATUS_OPTIONS = [
  { value: "all", label: "সব অবস্থা" },
  { value: "active", label: "সক্রিয়" },
  { value: "suspended", label: "সাময়িক স্থগিত" },
  { value: "blocked", label: "ব্লক করা" },
] as const

export const ACCOUNT_TYPE_OPTIONS = [
  { value: "all", label: "সব ধরন" },
  { value: "admin", label: "অ্যাডমিন" },
  { value: "user", label: "ব্যবহারকারী" },
] as const

export const USER_STATUS_META: Record<
  ManagedUserAccountStatus,
  { readonly label: string; readonly className: string }
> = {
  active: {
    label: "সক্রিয়",
    className: "bg-status-verified-bg text-status-verified",
  },
  suspended: {
    label: "সাময়িক স্থগিত",
    className: "bg-status-pending-bg text-status-pending",
  },
  blocked: {
    label: "ব্লক করা",
    className: "bg-destructive/10 text-destructive",
  },
}

export const INITIAL_SERVICE_ROWS: readonly ServicePriceRow[] = [
  { id: "svc-1", name: "CBC (Complete Blood Count)", fee: "৪৫০ টাকা" },
  { id: "svc-2", name: "রক্তের গ্রুপ ও ক্রস-ম্যাচিং", fee: "২৫০ টাকা" },
]
