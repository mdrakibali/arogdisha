import type {
  AdminDirectoryRow,
  AdminDoctorRow,
  AdminDrawerDetail,
} from "@/types/admin.type"

export function buildFacilityDrawerDetail(
  row: AdminDirectoryRow,
  labels: {
    readonly nameColumnLabel: string
    readonly areaColumnLabel: string
    readonly codeColumnLabel: string
  },
): AdminDrawerDetail {
  return {
    id: row.id,
    title: row.name,
    subtitle: `${row.area} · ${labels.codeColumnLabel}`,
    status: row.status,
    statusLabel: row.statusLabel,
    editHref: row.editHref,
    fields: [
      { label: labels.nameColumnLabel, value: row.name },
      { label: labels.areaColumnLabel, value: row.area },
      { label: labels.codeColumnLabel, value: row.codeOrMeta },
      { label: "যাচাই অবস্থা", value: row.statusLabel },
    ],
  }
}

export function buildDoctorDrawerDetail(
  doc: AdminDoctorRow,
): AdminDrawerDetail {
  return {
    id: doc.id,
    title: doc.name,
    subtitle: doc.specialty,
    status: doc.status,
    statusLabel: doc.statusLabel,
    editHref: `/doctors/${doc.slug}`,
    fields: [
      { label: "ডাক্তারের নাম", value: doc.name },
      { label: "বিশেষজ্ঞ বিভাগ", value: doc.specialty },
      { label: "চেম্বারসমূহ", value: doc.chambersLabel },
      { label: "যাচাই অবস্থা", value: doc.statusLabel },
    ],
  }
}
