import type { AdminRecordStatus } from "@/types/admin.type"

export function statusBadge(status: string): {
  status: AdminRecordStatus
  label: string
} {
  switch (status) {
    case "VERIFIED":
      return { status: "verified", label: "যাচাইকৃত" }
    case "ACTIVE":
      return { status: "verified", label: "সক্রিয়" }
    case "APPROVED":
      return { status: "approved", label: "অনুমোদিত" }
    case "PUBLISHED":
      return { status: "approved", label: "প্রকাশিত" }
    case "NEEDS_REVERIFICATION":
      return { status: "needs-verification", label: "পুনরায় যাচাই প্রয়োজন" }
    case "NEEDS_REVISION":
      return { status: "needs-verification", label: "সংশোধন প্রয়োজন" }
    case "VISIBLE":
      return { status: "approved", label: "দেখা যাচ্ছে" }
    case "HIDDEN":
      return { status: "rejected", label: "লুকানো" }
    case "REJECTED":
      return { status: "rejected", label: "প্রত্যাখ্যাত" }
    case "SUSPENDED":
      return { status: "private", label: "স্থগিত" }
    case "DRAFT":
      return { status: "private", label: "খসড়া" }
    case "WITHDRAWN":
      return { status: "private", label: "প্রত্যাহৃত" }
    default:
      return { status: "pending", label: "পর্যালোচনাধীন" }
  }
}

export function formatAdminDate(value: string | null | undefined) {
  return value
    ? new Intl.DateTimeFormat("bn-BD", {
        dateStyle: "medium",
        timeZone: "Asia/Dhaka",
      }).format(new Date(value))
    : "—"
}

export const formatAdminDateTime = (value: string) =>
  new Intl.DateTimeFormat("bn-BD", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  }).format(new Date(value))

export const FACILITY_TYPE_LABELS = {
  hospital: "হাসপাতাল",
  clinic_diagnostic: "ক্লিনিক ও ডায়াগনস্টিক",
  blood_bank: "ব্লাড ব্যাংক",
  pharmacy: "ফার্মেসি",
} as const

export function exportAdminCsv(filename: string, rows: string[][]) {
  const cell = (value: string) =>
    `"${(/^[=+@-]/.test(
      Array.from(value.trimStart())
        .filter((char) => char.charCodeAt(0) >= 32)
        .join(""),
    )
      ? "'" + value
      : value
    ).replaceAll('"', '""')}"`
  const url = URL.createObjectURL(
    new Blob(
      ["\uFEFF", rows.map((row) => row.map(cell).join(",")).join("\r\n")],
      { type: "text/csv;charset=utf-8" },
    ),
  )
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1_000)
}
