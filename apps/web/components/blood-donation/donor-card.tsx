"use client"

import { useState } from "react"
import { CalendarCheck2, Clock, MapPin, Phone } from "lucide-react"
import type { PublicBloodDonor } from "@arogdisha/contracts"
import { cn } from "cn"

import { LinkButton } from "@/components/shared/link-button"
import { PersonPhoto } from "@/components/shared/person-photo"
import { bloodGroupLabel, dayLabel } from "@/lib/community"
import { phoneHref } from "@/lib/public-display"
import { socialClient, socialErrorMessage } from "@/lib/social-client"
import { Button } from "@arogdisha/ui/components/ui/button"

export function DonorCard({ donor }: { readonly donor: PublicBloodDonor }) {
  const [phone, setPhone] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isReady = !donor.readyOn

  /** One tap: the number is fetched and the phone starts the call. */
  async function call() {
    setBusy(true)
    setError(null)
    try {
      const { data } = await socialClient.openDonorContact(donor.id)
      setPhone(data.phone)
      const dial = phoneHref(data.phone)
      if (dial) window.location.assign(dial)
    } catch (cause) {
      setError(socialErrorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-xs transition-all hover:border-destructive/40 hover:shadow-md sm:p-5">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1 bg-transparent transition-colors group-hover:bg-destructive"
      />

      <div className="flex items-start gap-3.5">
        <PersonPhoto
          name={donor.displayName}
          image={donor.imageUrl}
          className="size-16 shrink-0 rounded-2xl text-xl ring-2 ring-destructive/15"
        />
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="truncate text-lg leading-snug font-bold text-primary sm:text-xl">
            {donor.displayName}
          </h3>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin
              className="size-4 shrink-0 text-action"
              aria-hidden="true"
            />
            <span className="truncate">{donor.upazilaName}</span>
          </p>
          <p
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold sm:text-sm",
              isReady
                ? "bg-accent text-action"
                : "bg-muted text-muted-foreground",
            )}
          >
            {isReady ? (
              <>
                <CalendarCheck2 className="size-3.5" aria-hidden="true" />
                এখনই দিতে পারবেন
              </>
            ) : (
              <>
                <Clock className="size-3.5" aria-hidden="true" />
                {dayLabel(donor.readyOn!)} থেকে
              </>
            )}
          </p>
        </div>

        <span className="flex h-14 min-w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-destructive to-destructive/80 px-2.5 text-2xl font-bold text-white shadow-sm">
          <span className="sr-only">রক্তের গ্রুপ </span>
          {bloodGroupLabel(donor.bloodGroup)}
        </span>
      </div>

      <div className="mt-auto">
        {phone ? (
          <LinkButton
            href={phoneHref(phone)}
            variant="action"
            size="lg"
            className="w-full gap-2 rounded-xl text-base"
          >
            <Phone className="size-4" aria-hidden="true" />
            {phone}
          </LinkButton>
        ) : (
          <Button
            type="button"
            variant="action"
            size="lg"
            disabled={busy}
            onClick={call}
            aria-label={`${donor.displayName}: কল করুন`}
            className="w-full gap-2 rounded-xl text-base"
          >
            <Phone className="size-4" aria-hidden="true" />
            কল করুন
          </Button>
        )}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </li>
  )
}
