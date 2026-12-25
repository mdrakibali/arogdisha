"use client"

import { useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Check,
  Droplets,
  FlaskConical,
  Pill,
  RotateCcw,
  Siren,
  Stethoscope,
} from "lucide-react"
import { cn } from "cn"

import { LinkButton } from "@/components/shared/link-button"
import { Illustration } from "@/components/shared/illustration"
import type { GuideNeed, GuideNeedIcon } from "@/types/hospital-guide.type"
import { toBengaliNumber } from "@arogdisha/utils"
import { Button } from "@arogdisha/ui/components/ui/button"

const NEED_ICONS: Record<GuideNeedIcon, typeof Stethoscope> = {
  doctor: Stethoscope,
  test: FlaskConical,
  emergency: Siren,
  medicine: Pill,
  blood: Droplets,
  admitted: BedDouble,
}

type GuideRouteProps = {
  readonly needs: readonly GuideNeed[]
  readonly initialNeedId: string
}

/** Pick a need, then walk its steps one at a time, like a trip in progress. */
export function GuideRoute({ needs, initialNeedId }: GuideRouteProps) {
  const [needId, setNeedId] = useState(initialNeedId)
  const [current, setCurrent] = useState(0)
  const need = needs.find((item) => item.id === needId) ?? needs[0]
  if (!need) return null

  const done = current >= need.steps.length
  const step = need.steps[Math.min(current, need.steps.length - 1)]
  if (!step) return null

  function choose(id: string) {
    setNeedId(id)
    setCurrent(0)
  }

  return (
    <section
      id="route"
      aria-labelledby="guide-route-heading"
      className="scroll-mt-24 py-9 md:py-12"
    >
      <div className="container space-y-6">
        <h2
          id="guide-route-heading"
          className="text-2xl font-bold text-primary sm:text-3xl"
        >
          আপনার কী দরকার?
        </h2>

        <div
          role="group"
          aria-label="প্রয়োজন বেছে নিন"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
        >
          {needs.map((item) => {
            const Icon = NEED_ICONS[item.icon]
            const active = item.id === need.id
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => choose(item.id)}
                className={cn(
                  "flex min-h-24 cursor-pointer flex-col items-start justify-between gap-2 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-primary hover:border-action/50 hover:bg-muted",
                )}
              >
                <Icon
                  className={cn(
                    "size-6",
                    active
                      ? "text-primary-foreground"
                      : item.icon === "emergency" || item.icon === "blood"
                        ? "text-destructive"
                        : "text-action",
                  )}
                  aria-hidden="true"
                />
                <span>
                  <span className="block text-base font-semibold leading-snug">
                    {item.label}
                  </span>
                  <span
                    className={cn(
                      "block text-sm",
                      active
                        ? "text-primary-foreground/80"
                        : "text-muted-foreground",
                    )}
                  >
                    {item.hint}
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        <div className="grid overflow-hidden rounded-2xl border border-border bg-background lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex flex-col border-border lg:border-r">
            <Illustration
              name={done ? "spot-done" : step.illustration}
              className={cn(
                "aspect-[400/230] w-full bg-accent",
                done ? "object-contain p-4" : "object-cover object-bottom",
              )}
            />
            <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
              <div aria-live="polite" className="flex-1 space-y-2">
                <p className="text-sm font-semibold text-action">
                  {done
                    ? "সব ধাপ শেষ"
                    : `ধাপ ${toBengaliNumber(current + 1)} / ${toBengaliNumber(need.steps.length)}`}
                </p>
                <h3 className="text-xl font-bold leading-snug text-primary sm:text-2xl">
                  {done ? "সুস্থ থাকুন, সাবধানে বাড়ি ফিরুন" : step.title}
                </h3>
                <p className="text-base leading-relaxed text-foreground sm:text-lg">
                  {done
                    ? "কোনো তথ্য বদলে গেছে দেখলে আমাদের জানান। পরের রোগীর উপকার হবে।"
                    : step.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {done ? (
                  <Button
                    type="button"
                    variant="action"
                    size="lg"
                    onClick={() => setCurrent(0)}
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    আবার শুরু করুন
                  </Button>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      disabled={current === 0}
                      onClick={() => setCurrent(current - 1)}
                    >
                      <ArrowLeft className="size-4" aria-hidden="true" />
                      আগের ধাপ
                    </Button>
                    <Button
                      type="button"
                      variant="action"
                      size="lg"
                      className="flex-1 sm:flex-none"
                      onClick={() => setCurrent(current + 1)}
                    >
                      হয়েছে, এরপর কী?
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                  </>
                )}
                {need.link ? (
                  <LinkButton
                    href={need.link.href}
                    variant="ghost"
                    size="lg"
                    className="text-action"
                  >
                    {need.link.label}
                  </LinkButton>
                ) : null}
              </div>
            </div>
          </div>

          <ol
            aria-label={`${need.label}: সব ধাপ`}
            className="border-t border-border bg-muted p-5 sm:p-6 lg:border-t-0"
          >
            {need.steps.map((item, index) => {
              const passed = index < current
              const active = index === current
              const last = index === need.steps.length - 1
              return (
                <li key={item.title} className="relative pb-6 last:pb-0">
                  {last ? null : (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-9 bottom-0 left-[1.0625rem] border-l-2",
                        passed ? "border-action" : "border-dashed border-input",
                      )}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setCurrent(index)}
                    aria-current={active ? "step" : undefined}
                    className="flex min-h-9 w-full cursor-pointer items-start gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full border-2 text-base font-bold",
                        passed &&
                          "border-action bg-action text-action-foreground",
                        active &&
                          "border-primary bg-primary text-primary-foreground ring-4 ring-accent",
                        !passed &&
                          !active &&
                          "border-input bg-background text-muted-foreground",
                      )}
                    >
                      {passed ? (
                        <Check className="size-4" aria-label="শেষ" />
                      ) : (
                        toBengaliNumber(index + 1)
                      )}
                    </span>
                    <span
                      className={cn(
                        "pt-1 text-base leading-snug",
                        active
                          ? "font-bold text-primary"
                          : "font-medium text-foreground",
                      )}
                    >
                      {item.title}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
        <p className="text-sm text-muted-foreground sm:text-base">
          এটি সরকারি হাসপাতালের সাধারণ নিয়ম। কাউন্টার, কক্ষ ও সময় বদলাতে পারে, তাই
          হাসপাতালে মিলিয়ে নিন।
        </p>
      </div>
    </section>
  )
}
