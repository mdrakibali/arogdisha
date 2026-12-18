import { AdminDirectoryTableClient } from "@/components/shared/admin-directory-table-client"
import { ADMIN_MEDICAL_TEST_OPTIONS } from "@/constants/navigation.constant"
import type { AdminDirectoryRow } from "@/types/admin.type"

const MEDICAL_TEST_ROWS: readonly AdminDirectoryRow[] =
  ADMIN_MEDICAL_TEST_OPTIONS.map((item) => ({
    id: item.value,
    name: item.label,
    area: "সব উপজেলা",
    areaKey: "sadar",
    codeOrMeta: item.value,
    status: "verified",
    statusLabel: "সক্রিয়",
    editHref: `/medical-tests/${item.value}`,
  }))

export default function AdminMedicalTestsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          মেডিকেল টেস্ট ক্যাটালগ
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          পরীক্ষার মূল্য তুলনায় ব্যবহারের জন্য অনুমোদিত ডায়াগনস্টিক টেস্টের ক্যাটালগ।
        </p>
      </div>

      <AdminDirectoryTableClient
        title="অনুমোদিত টেস্ট তালিকা"
        description="পরীক্ষার মূল্য এডিটরে এখান থেকে টেস্ট সিলেক্ট করা যাবে।"
        searchPlaceholder="টেস্টের নাম বা স্লাগ খুঁজুন"
        nameColumnLabel="টেস্টের নাম"
        areaColumnLabel="পরিধি"
        codeColumnLabel="স্লাগ"
        addLabel="টেস্ট যোগ করুন"
        addHref="/medical-tests/new"
        rows={MEDICAL_TEST_ROWS}
      />
    </div>
  )
}

