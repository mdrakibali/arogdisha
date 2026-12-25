import { Illustration } from "@/components/shared/illustration"
import type { BrokerTrick } from "@/constants/broker-warning.constant"

export function BrokerTrickCard({ trick }: { trick: BrokerTrick }) {
  return (
    <li className="overflow-hidden rounded-2xl border border-border bg-card">
      <Illustration name={trick.illustration} className="h-auto w-full" />
      <div className="space-y-3 p-5">
        <h3 className="text-xl font-bold text-primary">{trick.title}</h3>
        <p className="rounded-xl bg-destructive/10 px-4 py-3 text-base text-foreground sm:text-lg">
          <span className="block text-sm font-semibold text-destructive">
            সে বলতে পারে
          </span>
          “{trick.says}”
        </p>
        <p className="rounded-xl bg-accent px-4 py-3 text-base text-foreground sm:text-lg">
          <span className="block text-sm font-semibold text-primary">
            আপনি যা করবেন
          </span>
          {trick.answer}
        </p>
      </div>
    </li>
  )
}
