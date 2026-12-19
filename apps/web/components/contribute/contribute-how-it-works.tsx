import { CONTRIBUTE_HOW_IT_WORKS_STEPS } from "@/constants/contribute.constant"

type ContributeHowItWorksProps = {
  readonly steps?: readonly string[]
}

export function ContributeHowItWorks({
  steps = CONTRIBUTE_HOW_IT_WORKS_STEPS,
}: ContributeHowItWorksProps) {
  return (
    <aside
      aria-labelledby="how-it-works-heading"
      className="space-y-3 rounded-xl border border-border bg-muted p-5 lg:sticky lg:top-24"
    >
      <h2
        id="how-it-works-heading"
        className="text-xl font-bold text-primary sm:text-2xl"
      >
        কীভাবে তথ্য প্রকাশ হবে?
      </h2>
      <ol className="space-y-2.5 text-base text-foreground">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </aside>
  )
}
