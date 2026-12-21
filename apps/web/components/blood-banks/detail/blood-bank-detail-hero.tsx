import Image from "next/image"

export function BloodBankDetailHero({
  photo,
  name,
}: {
  photo?: string
  name: string
}) {
  return (
    <section aria-labelledby="blood-bank-hero-heading" className="py-6">
      <div className="container grid gap-6 md:grid-cols-[minmax(0,640px)_1fr] md:items-start">
        <div className="relative aspect-[640/300] w-full overflow-hidden rounded-xl border border-border bg-muted">
          <Image
            src={photo ?? "/images/blood-banks/blood-lab-feature.png"}
            alt={photo ? name : "রক্ত পরিসঞ্চালন সেবা ল্যাবরেটরির প্রতীকী ছবি"}
            unoptimized={Boolean(photo)}
            fill
            sizes="(max-width: 768px) 100vw, 640px"
            className="object-cover"
          />
        </div>

        <div className="space-y-3">
          <h2
            id="blood-bank-hero-heading"
            className="text-2xl font-bold leading-snug text-primary sm:text-3xl"
          >
            রক্ত পরিসঞ্চালন সেবা
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            রক্তের গ্রুপ, কাগজপত্র, সেবার সময় ও মজুত সংশ্লিষ্ট কেন্দ্রে নিশ্চিত করুন।
          </p>
          {photo ? null : (
            <p className="text-sm text-muted-foreground">
              রক্ত পরিসঞ্চালন সেবার প্রতীকী ছবি।
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
