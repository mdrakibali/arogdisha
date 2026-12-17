type ClinicSourceSectionProps = {
  readonly isDemo: boolean
}

export function ClinicSourceSection({ isDemo }: ClinicSourceSectionProps) {
  return (
    <section
      aria-labelledby="clinic-source-heading"
      className="bg-background py-8"
    >
      <div className="container flex flex-col gap-2">
        <h2
          id="clinic-source-heading"
          className="text-lg font-semibold text-primary"
        >
          তথ্যের উৎস
        </h2>
        <p className="text-base text-muted-foreground">
          {isDemo
            ? "আরোগদিশা UI ডেমো ডেটাসেট — নাম, যোগাযোগ, মূল্য ও রিভিউ কাল্পনিক।"
            : "যাচাইকৃত উৎস সংযুক্ত হলে এখানে প্রকাশ করা হবে।"}
        </p>
      </div>
    </section>
  )
}
