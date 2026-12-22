import { SubmissionsQueue } from "@/components/submissions/submissions-queue"
import type { AdminSearchParams } from "@/lib/admin-query"
import { getSubmissions } from "@/services/moderation.service"

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: AdminSearchParams
}) {
  const { data, meta } = await getSubmissions(searchParams)
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          নতুন তথ্য ও সংশোধন
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          নাগরিকদের পাঠানো নতুন প্রতিষ্ঠান ও তথ্য সংশোধনের অনুরোধ (আগে বনাম প্রস্তাবিত)
          পর্যালোচনা করুন।
        </p>
      </div>
      <SubmissionsQueue data={data} meta={meta} />
    </div>
  )
}
