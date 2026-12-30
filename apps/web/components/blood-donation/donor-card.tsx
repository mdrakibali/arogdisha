"use client"

import { useState } from "react"
import { MapPin, Phone } from "lucide-react"
import type { PublicBloodDonor } from "@arogdisha/contracts"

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
    <li className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-action/50 sm:p-5">
      <div className="flex items-center gap-4">
        <PersonPhoto
          name={donor.displayName}
          image={donor.imageUrl}
          className="size-16 text-xl"
        />
        <div className="min-w-0 flex-1 space-y-0.5">
          <h3 className="truncate text-xl leading-snug font-semibold text-primary">
            {donor.displayName}
          </h3>
          <p className="flex items-center gap-1.5 text-base text-muted-foreground">
            <MapPin
              className="size-4 shrink-0 text-action"
              aria-hidden="true"
            />
            {donor.upazilaName}
          </p>
          <p
            className={
              donor.readyOn
                ? "text-base text-muted-foreground"
                : "text-base font-medium text-action"
            }
          >
            {donor.readyOn
              ? `${dayLabel(donor.readyOn)} থেকে দিতে পারবেন`
              : "এখনই রক্ত দিতে পারবেন"}
          </p>
        </div>
        <span className="flex h-12 min-w-14 shrink-0 items-center justify-center self-start rounded-xl bg-destructive/10 px-2 text-2xl font-bold text-destructive">
          <span className="sr-only">রক্তের গ্রুপ </span>
          {bloodGroupLabel(donor.bloodGroup)}
        </span>
      </div>
      {phone ? (
        <LinkButton
          href={phoneHref(phone)}
          variant="action"
          size="lg"
          className="w-full gap-2 text-base"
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
          className="w-full gap-2 text-base"
        >
          <Phone className="size-4" aria-hidden="true" />
          কল করুন
        </Button>
      )}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </li>
  )
}
