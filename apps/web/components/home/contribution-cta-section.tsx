import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function ContributionCtaSection() {
  return (
    <section
      aria-labelledby="contribution-cta-heading"
      className="bg-primary py-12 text-primary-foreground md:py-14"
    >
      <div className="container grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-3 lg:col-span-7">
          <h2
            id="contribution-cta-heading"
            className="text-2xl font-bold sm:text-3xl lg:text-4xl"
          >
            আপনার তথ্য, অন্যের উপকার
          </h2>
          <p className="text-base text-primary-foreground/90 sm:text-lg">
            নতুন ডাক্তার, ক্লিনিক বা ব্লাড ব্যাংকের তথ্য জানেন? সবার সঙ্গে শেয়ার করুন।
          </p>
          <p className="text-sm text-primary-foreground/80">
            জমা দেওয়া তথ্য যাচাইয়ের পর প্রকাশিত হবে।
          </p>
          <div className="pt-2">
            <LinkButton
              href="/contribute"
              variant="secondary"
              size="lg"
              className="font-semibold text-primary"
            >
              তথ্য যোগ করুন
            </LinkButton>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-background p-6 text-foreground lg:col-span-5">
          <div className="space-y-3">
            <h3 className="text-2xl font-bold text-primary">
              কোনো তথ্য ভুল বা পুরোনো?
            </h3>
            <p className="text-base text-muted-foreground">
              সঠিক তথ্য ও উৎস জানিয়ে সংশোধনের প্রস্তাব দিন।
            </p>
            <div className="pt-1">
              <LinkButton href="/corrections" variant="action" size="lg">
                তথ্য সংশোধন
              </LinkButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
