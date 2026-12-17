import Image from "next/image"

export function BloodBankPhotoFeature() {
  return (
    <section aria-labelledby="blood-bank-feature-heading" className="py-6">
      <div className="container grid gap-6 md:grid-cols-[minmax(0,540px)_1fr] md:items-start">
        <div className="relative aspect-[540/260] w-full overflow-hidden rounded-xl border border-border bg-muted">
          <Image
            src="/images/blood-banks/blood-lab-feature.png"
            alt="রক্ত পরিসঞ্চালন কেন্দ্রের ল্যাবরেটরির প্রতীকী ছবি"
            fill
            sizes="(max-width: 768px) 100vw, 540px"
            className="object-cover"
          />
        </div>

        <div className="space-y-2.5">
          <h2
            id="blood-bank-feature-heading"
            className="text-2xl font-bold leading-snug text-primary sm:text-[30px]"
          >
            রক্তের প্রয়োজনে নির্ভরযোগ্য যোগাযোগ
          </h2>
          <p className="text-base text-muted-foreground sm:text-xl">
            প্রকাশিত তথ্য খুঁজুন। মজুত ও সময়সূচি সরাসরি নিশ্চিত করুন।
          </p>
          <p className="text-sm text-muted-foreground sm:text-[15px]">
            প্রতীকী ছবি
          </p>
        </div>
      </div>
    </section>
  )
}

