import { AdminDirectoryTableClient } from "@/components/shared/admin-directory-table-client"
import { ADMIN_SPECIALTY_OPTIONS } from "@/constants/navigation.constant"
import type { AdminDirectoryRow } from "@/types/admin.type"

const SPECIALTY_ROWS: readonly AdminDirectoryRow[] =
  ADMIN_SPECIALTY_OPTIONS.map((item) => ({
    id: item.value,
    name: item.label,
    area: "সব উপজেলা",
    areaKey: "sadar",
    codeOrMeta: item.value,
    status: "verified",
    statusLabel: "সক্রিয়",
    editHref: "/doctors/new",
  }))

export default function AdminSpecialtiesPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          বিশেষজ্ঞতা ক্যাটালগ
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          ডাক্তার প্রোফাইলে সিলেক্ট করার জন্য নিয়ন্ত্রিত বিশেষজ্ঞতার তালিকা পরিচালনা করুন।
        </p>
      </div>

      <AdminDirectoryTableClient
        title="বিশেষজ্ঞতার তালিকা"
        description="নতুন ডাক্তার যোগ করার সময় এখান থেকে বিশেষজ্ঞতা নির্বাচন করা যাবে।"
        searchPlaceholder="বিশেষজ্ঞতার নাম বা স্লাগ খুঁজুন"
        nameColumnLabel="বিশেষজ্ঞতা"
        areaColumnLabel="পরিধি"
        codeColumnLabel="স্লাগ"
        addLabel="ডাক্তার এডিটর"
        addHref="/doctors/new"
        rows={SPECIALTY_ROWS}
      />
    </div>
  )
}

