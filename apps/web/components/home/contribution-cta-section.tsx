import { LinkButton } from "@/components/shared/link-button"
import { Illustration } from "@/components/shared/illustration"

export function ContributionCtaSection() {
  return (
    <section
      aria-labelledby="contribution-cta-heading"
      className="bg-background py-8 sm:py-14"
    >
      <div className="container">
        <div className="grid items-end gap-x-10 gap-y-4 overflow-hidden rounded-3xl bg-accent px-5 sm:px-10 lg:grid-cols-2">
          <div className="space-y-4 self-center pt-10 lg:py-14">
            <h2
              id="contribution-cta-heading"
              className="text-2xl font-bold leading-snug text-primary sm:text-3xl lg:text-4xl"
            >
              আপনার জানা একটি তথ্য
              <br />
              অন্যের পথ সহজ করে
            </h2>
            <p className="max-w-lg text-base text-foreground sm:text-lg">
              এলাকার নতুন ডাক্তার, বদলে যাওয়া চেম্বারের সময় বা ভুল ফোন নম্বর চোখে
              পড়েছে? লিখে পাঠান, যাচাইয়ের পর সবাই দেখতে পাবে।
            </p>
            <div className="flex flex-wrap gap-3">
              <LinkButton href="/contribute" variant="action" size="lg">
                নতুন তথ্য দিন
              </LinkButton>
              <LinkButton href="/corrections" variant="outline" size="lg">
                ভুল তথ্য ঠিক করুন
              </LinkButton>
            </div>
          </div>
          <Illustration name="community-cta" className="h-auto w-full" />
        </div>
      </div>
    </section>
  )
}
