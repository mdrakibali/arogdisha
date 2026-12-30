import { DONOR_CONDITIONS } from "@/constants/blood-donation.constant"

export function DonorConditions() {
  return (
    <section aria-labelledby="donor-conditions-heading" className="space-y-2">
      <h2
        id="donor-conditions-heading"
        className="text-lg font-bold text-primary"
      >
        কে রক্ত দিতে পারেন
      </h2>
      <ul className="list-disc space-y-1 pl-5 text-base text-foreground">
        {DONOR_CONDITIONS.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">
        রক্ত দেওয়ার আগে কেন্দ্রে পরীক্ষা করে নেওয়া হয়। সূত্র:{" "}
        <a
          href={DONOR_CONDITIONS.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-primary"
        >
          {DONOR_CONDITIONS.sourceLabel}
        </a>
      </p>
    </section>
  )
}
