"use client"

import { useEffect, useState } from "react"
import { HeartHandshake } from "lucide-react"
import type { MyBloodDonor, UpazilaItem } from "@arogdisha/contracts"

import { DonorForm } from "@/components/blood-donors/donor-form"
import { useSignedIn } from "@/components/shared/account-provider"
import { LinkButton } from "@/components/shared/link-button"
import { bloodGroupLabel } from "@/lib/community"
import { socialClient } from "@/lib/social-client"
import { Button } from "@arogdisha/ui/components/ui/button"

export function DonorJoinCard({
  name,
  upazilas,
}: {
  readonly name: string
  readonly upazilas: readonly UpazilaItem[]
}) {
  const signedIn = useSignedIn()
  const [profile, setProfile] = useState<MyBloodDonor | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!signedIn) return
    let active = true
    socialClient.getMyDonorProfile().then(
      ({ data }) => active && setProfile(data),
      () => undefined,
    )
    return () => {
      active = false
    }
  }, [signedIn])

  return (
    <section
      aria-labelledby="donor-join-heading"
      className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <HeartHandshake
            className="mt-0.5 size-7 shrink-0 text-destructive"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h2
              id="donor-join-heading"
              className="text-xl font-bold text-primary"
            >
              {profile
                ? `আপনি ${bloodGroupLabel(profile.bloodGroup)} রক্তদাতা`
                : "আপনিও রক্তদাতা হোন"}
            </h2>
            <p className="max-w-2xl text-base text-muted-foreground">
              {profile
                ? profile.isAvailable
                  ? "আপনার গ্রুপের রক্ত লাগলে নোটিফিকেশন পাবেন। রক্ত দিলে তারিখটি এখানে বদলে দিন।"
                  : "এখন তালিকায় আপনাকে দেখানো হচ্ছে না।"
                : "বয়স ১৮ থেকে ৬০, ওজন অন্তত ৫০ কেজি ও শরীর সুস্থ থাকলে নাম লেখান। রক্ত দেওয়ার আগে কেন্দ্রেই পরীক্ষা করে নেওয়া হয়।"}
            </p>
          </div>
        </div>
        {signedIn ? (
          <Button
            type="button"
            variant={profile || open ? "outline" : "action"}
            size="lg"
            className="shrink-0"
            onClick={() => setOpen(!open)}
          >
            {open ? "বন্ধ করুন" : profile ? "তথ্য বদলান" : "নাম লেখান"}
          </Button>
        ) : (
          <LinkButton
            href="/login?next=/blood-donors"
            variant="action"
            size="lg"
            className="shrink-0"
          >
            লগইন করে নাম লেখান
          </LinkButton>
        )}
      </div>
      {open ? (
        <div className="border-t border-border pt-4">
          <DonorForm
            key={profile ? "edit" : "new"}
            profile={profile}
            name={name}
            upazilas={upazilas}
            onSaved={(next) => {
              setProfile(next)
              setOpen(false)
            }}
          />
        </div>
      ) : null}
    </section>
  )
}
