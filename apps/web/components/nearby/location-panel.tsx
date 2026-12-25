"use client"

import { LocateFixed, LoaderCircle } from "lucide-react"

import { Illustration } from "@/components/shared/illustration"
import {
  forgetLocation,
  requestLocation,
  type UserLocation,
} from "@/lib/user-location"
import { Button } from "@arogdisha/ui/components/ui/button"

const MESSAGES: Record<UserLocation["status"], string> = {
  idle: "অনুমতি দিলে কাছেরটা আগে দেখাব। আপনার অবস্থান শুধু এই ফোনেই থাকে, আমাদের কাছে আসে না।",
  asking: "ফোনের অনুমতির বার্তায় “Allow” চাপুন।",
  denied:
    "লোকেশনের অনুমতি বন্ধ আছে। ব্রাউজারের সেটিংস থেকে অনুমতি দিন, অথবা নিচে উপজেলা বেছে নিন।",
  failed:
    "অবস্থান পাওয়া যায়নি। ফোনের লোকেশন চালু আছে কি না দেখুন, অথবা নিচে উপজেলা বেছে নিন।",
  ready: "কাছেরটা আগে দেখানো হচ্ছে। এটি সোজা দূরত্ব; রাস্তার পথ কিছুটা বেশি হবে।",
}

export function LocationPanel({ location }: { location: UserLocation }) {
  const ready = location.status === "ready"
  const asking = location.status === "asking"
  return (
    <section
      aria-labelledby="location-heading"
      className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-accent/60 p-5 text-center sm:flex-row sm:gap-6 sm:text-left"
    >
      <Illustration
        name="spot-location"
        className={ready ? "hidden" : "h-auto w-44 shrink-0"}
      />
      <div className="min-w-0 flex-1 space-y-1">
        <h2
          id="location-heading"
          className="text-xl font-bold text-primary sm:text-2xl"
        >
          {ready ? "আপনার কাছের সেবা" : "আপনি এখন কোথায়?"}
        </h2>
        <p aria-live="polite" className="text-base text-foreground">
          {MESSAGES[location.status]}
        </p>
      </div>
      <Button
        type="button"
        variant={ready ? "outline" : "action"}
        size="lg"
        disabled={asking}
        onClick={() => (ready ? forgetLocation() : void requestLocation())}
        className="min-h-12 w-full shrink-0 gap-2 rounded-xl text-base font-semibold sm:w-auto"
      >
        {asking ? (
          <LoaderCircle
            className="size-5 motion-safe:animate-spin"
            aria-hidden="true"
          />
        ) : ready ? null : (
          <LocateFixed className="size-5" aria-hidden="true" />
        )}
        {asking
          ? "অবস্থান খোঁজা হচ্ছে"
          : ready
            ? "অবস্থান মুছুন"
            : "আমার অবস্থান ব্যবহার করুন"}
      </Button>
    </section>
  )
}
