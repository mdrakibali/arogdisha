import { AdminDirectoryTableClient } from "@/components/shared/admin-directory-table-client"
import type { AdminDirectoryRow } from "@/types/admin.type"

const TEST_PRICE_ROWS: readonly AdminDirectoryRow[] = [
  {
    id: "tp-cbc",
    name: "CBC (Complete Blood Count) — আলফা ডায়াগনস্টিক",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "৪৫০ টাকা",
    status: "verified",
    statusLabel: "যাচাইকৃত",
    editHref: "/test-prices/tp-cbc",
  },
  {
    id: "tp-rbs",
    name: "RBS (Random Blood Sugar) — নিউ দেশ ডায়াগনস্টিক",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "১৫০ টাকা",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
    editHref: "/test-prices/tp-rbs",
  },
] as const

export default function AdminTestPricesPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          পরীক্ষার মূল্য
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          প্রতিষ্ঠানভিত্তিক ডায়াগনস্টিক পরীক্ষার প্রকাশিত মূল্য ও উৎস যাচাই করুন।
        </p>
      </div>

      <AdminDirectoryTableClient
        title="প্রকাশিত পরীক্ষার মূল্য তালিকা"
        description="মূল্য না থাকা মানে বিনামূল্যে সেবা নয় — উৎস নিশ্চিত করে প্রকাশ করুন।"
        searchPlaceholder="পরীক্ষা বা প্রতিষ্ঠানের নাম খুঁজুন"
        nameColumnLabel="পরীক্ষা ও প্রতিষ্ঠান"
        areaColumnLabel="এলাকা"
        codeColumnLabel="প্রকাশিত মূল্য"
        addLabel="মূল্য যোগ করুন"
        addHref="/test-prices/new"
        rows={TEST_PRICE_ROWS}
      />
    </div>
  )
}
