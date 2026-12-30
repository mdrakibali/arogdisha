import { ContributorsManagementClient } from "@/components/contributors/contributors-management-client"
import { ROLE_GUIDE } from "@/constants/role.constant"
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
          কে কী কাজ করতে পারবেন তা ঠিক করুন। দরকার হলে অ্যাকাউন্ট স্থগিত করুন।
        </p>
      </div>

      <details className="rounded-xl border border-border bg-card p-4 sm:p-5">
        <summary className="cursor-pointer text-base font-semibold text-primary">
          কোন ভূমিকায় কী করা যায়
        </summary>
        <dl className="mt-3 divide-y divide-border">
          {Object.values(ROLE_GUIDE).map(({ label, can }) => (
            <div key={label} className="grid gap-1 py-3 sm:grid-cols-4">
              <dt className="font-semibold text-primary">{label}</dt>
              <dd className="text-foreground sm:col-span-3">{can}</dd>
            </div>
          ))}
        </dl>
      </details>

      <ContributorsManagementClient users={data} meta={meta} />
    </div>
  )
}
