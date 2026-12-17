import { AdminDirectoryTableClient } from "@/components/shared/admin-directory-table-client"
import type { AdminDirectoryRow } from "@/types/admin.type"

const PHARMACY_AMBULANCE_ROWS: readonly AdminDirectoryRow[] = [
  {
    id: "ph-sushri",
    name: "মেসার্স সুশ্রী মেডিকেল স্টোর (ফার্মেসি)",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "লাইসেন্স THA-000063",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
    editHref: "/verification",
  },
  {
    id: "amb-sadar",
    name: "ঠাকুরগাঁও সদর সরকারি অ্যাম্বুলেন্স সেবা",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "সরকারি জরুরি সেবা",
    status: "registry-matched",
    statusLabel: "রেজিস্ট্রি মিলিত",
    editHref: "/verification",
  },
] as const

export default function AdminPharmaciesAmbulancesPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          ফার্মেসি ও অ্যাম্বুলেন্স
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          স্থানীয় ফার্মেসির লাইসেন্স এবং অ্যাম্বুলেন্স সেবার যোগাযোগ যাচাই ও
          পরিচালনা করুন।
        </p>
      </div>

      <AdminDirectoryTableClient
        title="ফার্মেসি ও অ্যাম্বুলেন্স তালিকা"
        description="প্রকাশিত যোগাযোগ ও নিবন্ধনের তথ্য।"
        searchPlaceholder="নাম বা লাইসেন্স নম্বর খুঁজুন"
        nameColumnLabel="প্রতিষ্ঠান / সেবাদাতা"
        areaColumnLabel="এলাকা"
        codeColumnLabel="তথ্য / লাইসেন্স"
        addLabel="সেবা যোগ করুন"
        addHref="/pharmacies-ambulances/new"
        rows={PHARMACY_AMBULANCE_ROWS}
      />
    </div>
  )
}

