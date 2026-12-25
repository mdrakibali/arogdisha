import { Illustration } from "@/components/shared/illustration"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function BrokerWarningCallout() {
  return (
    <section aria-labelledby="broker-callout-heading" className="py-7 md:py-9">
      <div className="container">
        <div className="grid items-end overflow-hidden rounded-2xl border border-destructive/25 bg-destructive/5 md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
          <div className="space-y-3 self-center p-5 sm:p-7">
            <h2
              id="broker-callout-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              দালালের হাতে টাকা দেবেন না
            </h2>
            <p className="text-base text-foreground sm:text-lg">
              সিট, পরীক্ষা বা ওষুধের নামে অচেনা কেউ টাকা চাইলে না বলুন। টাকা শুধু
              কাউন্টারে, রসিদ নিয়ে।
            </p>
            <LinkButton href="/broker-warning" variant="outline" size="lg">
              দালাল কী বলে, দেখে নিন
            </LinkButton>
          </div>
          <Illustration name="banner-broker" className="h-auto w-full" />
        </div>
      </div>
    </section>
  )
}
