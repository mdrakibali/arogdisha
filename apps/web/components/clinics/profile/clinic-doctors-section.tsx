import Link from "next/link"

export function ClinicDoctorsSection() {
  return (
    <section
      aria-labelledby="clinic-doctors-heading"
      className="bg-background py-9 md:py-12"
    >
      <div className="container flex flex-col gap-4">
        <h2
          id="clinic-doctors-heading"
          className="text-2xl font-bold text-primary sm:text-3xl"
        >
          এই প্রতিষ্ঠানে যুক্ত ডাক্তার
        </h2>
        <div className="flex flex-col items-start gap-3 rounded-xl border border-border bg-muted p-5 sm:p-6">
          <p className="text-lg font-semibold text-primary">
            চেম্বারের উদাহরণ
          </p>
          <p className="text-base text-muted-foreground">
            মেডিসিন · শিশু · গাইনি ও প্রসূতি — ডেমো বিশেষজ্ঞ বিভাগ। প্রকৃত চেম্বার তালিকা প্রতিষ্ঠানে নিশ্চিত করুন।
          </p>
          <Link
            href="/doctors"
            className="inline-flex min-h-11 items-center rounded-md px-2 font-semibold text-action underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            ডাক্তারদের তালিকা দেখুন
          </Link>
        </div>
      </div>
    </section>
  )
}
