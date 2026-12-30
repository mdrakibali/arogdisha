"use client"

import { useEffect, useMemo, useState } from "react"
import type { MyBloodDonor } from "@arogdisha/contracts"
import { toLatinDigits } from "@arogdisha/utils"

import { CardLookPicker } from "@/components/blood-donation/card-look-picker"
import { CardPhotoField } from "@/components/blood-donation/card-photo-field"
import { CardPreview } from "@/components/blood-donation/card-preview"
import { LinkButton } from "@/components/shared/link-button"
import { useAccountName } from "@/components/shared/account-provider"
import { todayInDhaka } from "@/lib/blood-donation"
import { BLOOD_GROUP_OPTIONS } from "@/lib/community"
import { loadDemoPeople, withDemo } from "@/lib/donor-card/demo"
import type { CardLook } from "@/lib/donor-card/draw"
import type {
  CardPhoto,
  CardTemplateId,
  DonorCardDetails,
} from "@/types/donor-card.type"
import { FormDatePicker } from "@arogdisha/ui/components/common/form-date-picker"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"

const MOST_TIMES = 300
/** Shown until a group is chosen, so the designs never look empty. */
const SAMPLE = { group: "O+", name: "আপনার নাম" } as const

/** Makes a picture to share from what the donor writes. Nothing is stored. */
export function DonorCardMaker({
  profile,
  template,
}: {
  readonly profile: MyBloodDonor | null
  readonly template: CardTemplateId
}) {
  const accountName = useAccountName()
  const [look, setLook] = useState<CardLook>({ template, palette: null })
  const [group, setGroup] = useState<string>(profile?.bloodGroup ?? "")
  const [name, setName] = useState(profile?.displayName ?? accountName ?? "")
  const [timesText, setTimesText] = useState("")
  const [lastDonatedOn, setLastDonatedOn] = useState(
    profile?.lastDonatedOn ?? "",
  )
  const [photo, setPhoto] = useState<CardPhoto | null>(null)
  const [people, setPeople] = useState<readonly CardPhoto[]>([])

  useEffect(() => {
    let old = false
    loadDemoPeople().then(
      (loaded) => {
        if (!old) setPeople(loaded)
      },
      // Without them the designs show the blood group in place of a person.
      () => undefined,
    )
    return () => {
      old = true
    }
  }, [])

  const times = Number(toLatinDigits(timesText.trim()))
  const timesWrong = !Number.isInteger(times) || times < 0 || times > MOST_TIMES
  const dateWrong = lastDonatedOn > todayInDhaka()

  const details = useMemo<DonorCardDetails>(
    () => ({
      group: group || SAMPLE.group,
      name: name.trim() || (group ? "" : SAMPLE.name),
      times: timesWrong ? null : times,
      lastDonatedOn: dateWrong ? "" : lastDonatedOn,
      photo,
    }),
    [group, name, times, timesWrong, lastDonatedOn, dateWrong, photo],
  )

  // Until a group is chosen the card is only a sample, so it shows a sample
  // person. A card to download never carries a face that is not the donor's.
  const shown = useMemo(
    () => (group ? details : withDemo(details, look.template, people)),
    [group, details, look.template, people],
  )

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-12">
      <div
        id="my-card"
        className="scroll-mt-20 lg:sticky lg:top-32 lg:order-last"
      >
        <CardPreview
          look={look}
          details={shown}
          notReady={
            !group
              ? "এটা নমুনা। নিজের কার্ড পেতে রক্তের গ্রুপ বেছে নিন।"
              : timesWrong || dateWrong
                ? "লাল লেখা ঘরটি আগে ঠিক করুন।"
                : null
          }
        />
      </div>
      <div className="min-w-0 space-y-6">
        <form
          className="space-y-5"
          onSubmit={(event) => event.preventDefault()}
          aria-label="কার্ডের তথ্য"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelect
              id="card-group"
              name="group"
              label="রক্তের গ্রুপ"
              placeholder="গ্রুপ বেছে নিন"
              options={BLOOD_GROUP_OPTIONS}
              value={group}
              onValueChange={setGroup}
              required
            />
            <FormInput
              id="card-name"
              name="name"
              label="নাম (ঐচ্ছিক)"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={40}
              placeholder="যেমন: রহিম উদ্দিন"
              autoComplete="name"
            />
            <FormInput
              id="card-times"
              name="times"
              label="কতবার রক্ত দিয়েছেন (ঐচ্ছিক)"
              value={timesText}
              onChange={(event) => setTimesText(event.target.value)}
              inputMode="numeric"
              maxLength={3}
              placeholder="যেমন: ৫"
              error={timesWrong ? "শুধু সংখ্যা লিখুন, যেমন ৫।" : undefined}
            />
            <FormDatePicker
              id="card-date"
              name="lastDonatedOn"
              label="শেষ কবে রক্ত দিয়েছেন (ঐচ্ছিক)"
              value={lastDonatedOn}
              max={todayInDhaka()}
              onValueChange={setLastDonatedOn}
              error={dateWrong ? "আজকের পরের তারিখ দেওয়া যাবে না।" : undefined}
            />
          </div>
          <CardPhotoField photo={photo} onChange={setPhoto} />
        </form>
        <CardLookPicker
          look={look}
          details={details}
          people={people}
          onChange={setLook}
        />
        <LinkButton
          href="#my-card"
          variant="action"
          size="lg"
          className="w-full text-base lg:hidden"
        >
          কার্ড দেখুন ও ডাউনলোড করুন
        </LinkButton>
      </div>
    </div>
  )
}
