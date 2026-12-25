"use client"

import { useActionState } from "react"
import { ThumbsDown, ThumbsUp } from "lucide-react"
import type { ChamberProposal } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { voteOnProposalAction } from "@/actions/proposal.action"
import { LinkButton } from "@/components/shared/link-button"
import { scheduleLines } from "@/lib/chamber-schedule"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { Button } from "@arogdisha/ui/components/ui/button"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"

/** Tells visitors that a chamber may have changed, and asks who knows. */
export function ChamberProposalNotice({
  proposal,
  doctorSlug,
  viewer,
}: {
  readonly proposal: ChamberProposal
  readonly doctorSlug: string
  readonly viewer: "signed-in" | "signed-out"
}) {
  const [state, action, pending] = useActionState(
    voteOnProposalAction.bind(null, proposal.id, proposal.version, doctorSlug),
    createInitialFormState(),
  )
  const { slots, agreed, needed } = proposal
  if (!slots)
    return (
      <p className="rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-base text-foreground">
        কেউ জানিয়েছেন এই চেম্বারের তথ্য বদলেছে। যাচাই চলছে, তাই যাওয়ার আগে ফোন
        করুন।
      </p>
    )
  return (
    <div className="space-y-3 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3">
      <div className="space-y-1">
        <p className="text-base font-semibold text-foreground">
          কেউ জানিয়েছেন সময় বদলেছে। আপনি কি জানেন?
        </p>
        <ul className="text-base text-foreground">
          {scheduleLines(slots).map(({ time, days }) => (
            <li key={time}>
              {days}: {time}
            </li>
          ))}
          {slots.length ? null : <li>এই চেম্বারে এখন আর বসেন না</li>}
        </ul>
        <p className="text-sm text-muted-foreground">
          {toBengaliNumber(needed)} জন “ঠিক আছে” বললে নতুন সময়টি দেখানো হবে। এখন
          পর্যন্ত {toBengaliNumber(agreed)} জন বলেছেন।
        </p>
      </div>
      <FormAlert state={state} />
      {state.success ? null : viewer === "signed-in" ? (
        <form action={action} className="flex flex-wrap gap-2">
          <Button
            type="submit"
            name="answer"
            value="yes"
            variant="action"
            size="lg"
            disabled={pending}
            className="gap-2"
          >
            <ThumbsUp className="size-4" aria-hidden="true" />
            ঠিক আছে
          </Button>
          <Button
            type="submit"
            name="answer"
            value="no"
            variant="outline"
            size="lg"
            disabled={pending}
            className="gap-2"
          >
            <ThumbsDown className="size-4" aria-hidden="true" />
            ঠিক নয়
          </Button>
        </form>
      ) : (
        <LinkButton
          href={`/login?next=${encodeURIComponent(`/doctors/${doctorSlug}`)}`}
          variant="outline"
          size="lg"
        >
          মতামত দিতে লগইন করুন
        </LinkButton>
      )}
    </div>
  )
}
