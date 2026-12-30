"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { MapPin, Phone } from "lucide-react"
import type { PublicBloodDonor } from "@arogdisha/contracts"

import { useSignedIn } from "@/components/shared/account-provider"
import { LinkButton } from "@/components/shared/link-button"
import { bloodGroupLabel, dayLabel } from "@/lib/community"
import { phoneHref } from "@/lib/public-display"
import { socialClient, socialErrorMessage } from "@/lib/social-client"
import { Button } from "@arogdisha/ui/components/ui/button"

export function DonorCard({ donor }: { readonly donor: PublicBloodDonor }) {
  const signedIn = useSignedIn()
  const router = useRouter()
  const [phone, setPhone] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function open() {
    if (!signedIn) {
      router.push("/login?next=/blood-donors")
      return
    }
    setBusy(true)
    setError(null)
    try {
      setPhone((await socialClient.openDonorContact(donor.id)).data.phone)
    } catch (cause) {
      setError(socialErrorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-3.5">
        <span className="flex h-14 min-w-14 shrink-0 items-center justify-center rounded-xl bg-destructive/10 px-2 text-2xl font-bold text-destructive">
          {bloodGroupLabel(donor.bloodGroup)}
        </span>
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold text-primary">
            {donor.displayName}
          </h3>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-4 text-action" aria-hidden="true" />
            {donor.upazilaName}
          </p>
        </div>
      </div>
      <p className="text-sm text-foreground">
        {donor.readyOn
          ? `${dayLabel(donor.readyOn)} থেকে আবার রক্ত দিতে পারবেন`
          : "এখন রক্ত দিতে পারবেন"}
      </p>
      <div className="mt-auto">
        {phone ? (
          <LinkButton
            href={phoneHref(phone)}
            variant="action"
            size="lg"
            className="w-full gap-2"
          >
            <Phone className="size-4" aria-hidden="true" />
            {phone}
          </LinkButton>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={busy}
            onClick={open}
            className="w-full gap-2 text-primary"
          >
            <Phone className="size-4" aria-hidden="true" />
            নম্বর দেখুন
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
