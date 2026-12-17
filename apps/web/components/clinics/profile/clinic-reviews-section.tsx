export function ClinicReviewsSection() {
  return (
    <section
      aria-labelledby="clinic-reviews-heading"
      className="bg-muted py-9 md:py-12"
    >
      <div className="container flex flex-col gap-4">
        <div>
          <h2
            id="clinic-reviews-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            রেটিং ও মানুষের রিভিউ
          </h2>
          <p className="text-base text-muted-foreground">
            প্রকাশিত রিভিউ থেকে রেটিং গণনা করা হয়।
          </p>
        </div>
        <div className="rounded-xl border border-border bg-background p-5 sm:p-6">
          <p className="text-lg font-semibold text-primary">
            এই প্রতিষ্ঠানের কোনো অনুমোদিত রিভিউ নেই।
          </p>
          <p className="mt-2 text-base text-muted-foreground">
            নমুনা তথ্যের জন্য কোনো রেটিং বা রিভিউ তৈরি করা হয়নি।
          </p>
        </div>
        <p className="text-sm text-muted-foreground sm:text-base">
          রিভিউ চিকিৎসার গুণমানের প্রমাণ নয়; কেবল অনুমোদিত রিভিউই প্রকাশিত হয়।
        </p>
      </div>
    </section>
  )
}
