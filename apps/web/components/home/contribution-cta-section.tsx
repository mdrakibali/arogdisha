import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function ContributionCtaSection() {
  return (
    <section
      aria-labelledby="contribution-cta-heading"
      className="bg-primary py-8 text-primary-foreground sm:py-10 md:py-12"
    >
      <div className="container grid items-center gap-6 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-2.5 sm:space-y-3 lg:col-span-7">
          <h2
            id="contribution-cta-heading"
            className="text-xl font-bold sm:text-3xl lg:text-4xl"
          >
            আপনার তথ্য, অন্যের উপকার
          </h2>
          <p className="text-sm text-primary-foreground/90 sm:text-lg">
            নতুন ডাক্তার, ক্লিনিক বা ব্লাড ব্যাংকের তথ্য জানেন? সবার সঙ্গে শেয়ার করুন।
          </p>
          <p className="text-xs text-primary-foreground/80 sm:text-sm">
            জমা দেওয়া তথ্য যাচাইয়ের পর প্রকাশিত হবে।
          </p>
          <div className="pt-1.5">
            <LinkButton
              href="/contribute"
              variant="secondary"
              size="lg"
              className="min-h-11 w-full rounded-lg font-semibold text-primary sm:w-auto"
            >
              তথ্য যোগ করুন
            </LinkButton>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-background p-5 text-foreground sm:p-6 lg:col-span-5">
          <div className="space-y-2.5 sm:space-y-3">
            <h3 className="text-lg font-bold text-primary sm:text-2xl">
              কোনো তথ্য ভুল বা পুরোনো?
            </h3>
            <p className="text-sm text-muted-foreground sm:text-base">
              সঠিক তথ্য ও উৎস জানিয়ে সংশোধনের প্রস্তাব দিন।
            </p>
            <div className="pt-1">
              <LinkButton
                href="/corrections"
                variant="action"
                size="lg"
                className="min-h-11 w-full rounded-lg sm:w-auto"
              >
                তথ্য সংশোধন
              </LinkButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
