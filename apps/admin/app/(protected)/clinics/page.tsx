import { AdminDirectoryTableClient } from "@/components/shared/admin-directory-table-client"
import type { AdminSearchParams } from "@/lib/admin-query"
import { listAdminFacilities } from "@/services/directory.service"

export default async function AdminClinicsPage({
  searchParams,
}: {
  searchParams: AdminSearchParams
}) {
  const result = await listAdminFacilities(
    searchParams,
    "clinic_diagnostic",
    "/clinics",
  )
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          ক্লিনিক ও ডায়াগনস্টিক
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          স্থানীয় ডায়াগনস্টিক ও ক্লিনিকের রেকর্ড তৈরি ও হালনাগাদ করুন।
        </p>
      </div>

      <AdminDirectoryTableClient
        title="প্রতিষ্ঠানের ডিরেক্টরি"
        description="প্রকাশিত রেকর্ড, যোগাযোগ, অবস্থান ও পরীক্ষার মূল্য পরিচালনা করুন।"
        searchPlaceholder="ক্লিনিকের নাম বা রেজিস্ট্রেশন খুঁজুন"
        nameColumnLabel="প্রতিষ্ঠান"
        areaColumnLabel="এলাকা"
        codeColumnLabel="রেজিস্ট্রি কোড"
        addLabel="ক্লিনিক যোগ করুন"
        addHref="/clinics/new"
        records={result.data}
        meta={result.meta}
      />
    </div>
  )
}
