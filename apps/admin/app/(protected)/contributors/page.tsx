import { ContributorsManagementClient } from "@/components/contributors/contributors-management-client"
import { getUsers } from "@/services/governance.service"
import type { AdminSearchParams } from "@/lib/admin-query"

export default async function AdminContributorsPage({
  searchParams,
}: {
  searchParams: AdminSearchParams
}) {
  const { data, meta } = await getUsers(searchParams)
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          ব্যবহারকারী ও অ্যাডমিন
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          ব্যবহারকারী (User) ও অ্যাডমিন (Admin) অ্যাকাউন্টের অবস্থা পরিচালনা এবং
          সাময়িক স্থগিত বা ব্লক নিয়ন্ত্রণ করুন।
        </p>
      </div>

      <ContributorsManagementClient users={data} meta={meta} />
    </div>
  )
}
