import { AdminDirectoryTableClient } from "@/components/shared/admin-directory-table-client"
import type { AdminSearchParams } from "@/lib/admin-query"
import { listAdminTransport } from "@/services/directory.service"

import { TransportTabs } from "@/components/shared/transport-tabs"
export default async function AdminPharmaciesAmbulancesPage({
  searchParams,
}: {
  searchParams: AdminSearchParams
}) {
  const result = await listAdminTransport(searchParams)
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          ফার্মেসি ও অ্যাম্বুলেন্স
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          স্থানীয় ফার্মেসির লাইসেন্স এবং অ্যাম্বুলেন্স সেবার যোগাযোগ যাচাই ও পরিচালনা
          করুন।
        </p>
      </div>

      <TransportTabs />
      <AdminDirectoryTableClient
        title="ফার্মেসি ও অ্যাম্বুলেন্স তালিকা"
        description="প্রকাশিত যোগাযোগ ও নিবন্ধনের তথ্য।"
        searchPlaceholder="নাম বা লাইসেন্স নম্বর খুঁজুন"
        nameColumnLabel="প্রতিষ্ঠান / সেবাদাতা"
        areaColumnLabel="এলাকা"
        codeColumnLabel="তথ্য / লাইসেন্স"
        addLabel="সেবা যোগ করুন"
        addHref="/pharmacies-ambulances/new"
        records={result.data}
        meta={result.meta}
      />
    </div>
  )
}
