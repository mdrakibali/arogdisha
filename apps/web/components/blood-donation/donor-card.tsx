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
    <li className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs transition-all hover:border-action/40 hover:shadow-md">
      <div className="flex items-center gap-3.5">
        <PersonPhoto
          name={donor.displayName}
          image={donor.imageUrl}
          className="size-15 shrink-0 rounded-full text-base ring-2 ring-action/20 ring-offset-2 ring-offset-card"
        />
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="truncate text-lg leading-snug font-bold text-primary">
            {donor.displayName}
          </h3>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin
              className="size-3.5 shrink-0 text-action"
              aria-hidden="true"
            />
            <span className="truncate">{donor.upazilaName}</span>
          </p>
        </div>

        <span className="flex h-12 min-w-13 shrink-0 items-center justify-center rounded-xl bg-destructive/10 px-2.5 text-xl font-bold text-destructive ring-1 ring-destructive/20">
          <span className="sr-only">রক্তের গ্রুপ </span>
          {bloodGroupLabel(donor.bloodGroup)}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
        <p
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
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

        {phone ? (
          <LinkButton
            href={phoneHref(phone)}
            variant="action"
            size="default"
            className="gap-1.5 rounded-xl px-4 text-sm font-semibold"
          >
            <Phone className="size-4" aria-hidden="true" />
            {phone}
          </LinkButton>
        ) : (
          <Button
            type="button"
            variant="action"
            size="default"
            disabled={busy}
            onClick={call}
            aria-label={`${donor.displayName}: কল করুন`}
            className="gap-1.5 rounded-xl px-4 text-sm font-semibold"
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
