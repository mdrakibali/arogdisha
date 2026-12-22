import { AdminDirectoryTableClient } from "@/components/shared/admin-directory-table-client"
import type { AdminSearchParams } from "@/lib/admin-query"
import { listAdminDoctors } from "@/services/directory.service"

export default async function AdminDoctorsPage({
  searchParams,
}: {
  searchParams: AdminSearchParams
}) {
  const { data, meta } = await listAdminDoctors(searchParams)
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">ডাক্তার</h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          একটি ডাক্তার পরিচয়ের অধীনে একাধিক চেম্বার ও সময়সূচি পরিচালনা করুন।
        </p>
      </div>
      <AdminDirectoryTableClient
        title="ডাক্তার ডিরেক্টরি"
        description="প্রকাশিত উৎসভিত্তিক প্রোফাইল; BMDC ও বর্তমান চেম্বারের তথ্য নিশ্চিত করা প্রয়োজন।"
        searchPlaceholder="নাম, বিশেষজ্ঞতা বা BMDC খুঁজুন"
        nameColumnLabel="ডাক্তার"
        areaColumnLabel="বিশেষজ্ঞতা"
        codeColumnLabel="চেম্বার"
        statusColumnLabel="অবস্থা"
        addLabel="ডাক্তার যোগ করুন"
        addHref="/doctors/new"
        records={data}
        meta={meta}
      />
    </div>
  )
}
