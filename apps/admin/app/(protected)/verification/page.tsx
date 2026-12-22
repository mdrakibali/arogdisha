import { VerificationQueue } from "@/components/verification/verification-queue"
import type { AdminSearchParams } from "@/lib/admin-query"
import { getVerification } from "@/services/verification.service"

export default async function AdminVerificationPage({
  searchParams,
}: {
  searchParams: AdminSearchParams
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          তথ্য যাচাইকরণ
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          সরকারি উৎসের সাথে মিলিয়ে দেখুন, ক্ষেত্র-ভিত্তিক সঠিকতা যাচাই করুন এবং
          সিদ্ধান্ত সংরক্ষণ করুন।
        </p>
      </div>

      <VerificationQueue {...await getVerification(searchParams)} />
    </div>
  )
}
