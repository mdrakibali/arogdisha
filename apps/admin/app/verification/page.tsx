import { RecordVerificationClient } from "@/components/verification/record-verification-client"

export default function AdminVerificationPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          তথ্য যাচাইকরণ
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          সরকারি উৎসের সাথে মিলিয়ে দেখুন, ক্ষেত্র-ভিত্তিক সঠিকতা যাচাই করুন
          এবং সিদ্ধান্ত সংরক্ষণ করুন।
        </p>
      </div>

      <RecordVerificationClient />
    </div>
  )
}

