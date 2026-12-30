"use client"

import { useActionState } from "react"
import { Star } from "lucide-react"

import type { AdminFacilityDetail } from "@arogdisha/contracts"
import { makePrimaryHospital } from "@/actions/hospital.action"
import type { AdminActionState } from "@/lib/admin-action"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"

/** Shows or sets which hospital leads the public home and hospital pages. */
export function PrimaryHospitalCard({
  record,
}: {
  record: AdminFacilityDetail
}) {
  const [state, action, pending] = useActionState(
    makePrimaryHospital.bind(null, record.id),
    { status: "idle" } satisfies AdminActionState,
  )
  const published = record.publicationStatus === "PUBLISHED"
  return (
    <div className="space-y-3 rounded-xl border border-border bg-accent/50 p-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Star
            className={
              record.isPrimary
                ? "mt-0.5 size-5 shrink-0 fill-action text-action"
                : "mt-0.5 size-5 shrink-0 text-action"
            }
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-primary">
              {record.isPrimary
                ? "এটি ওয়েবসাইটের প্রধান হাসপাতাল"
                : "এটি প্রধান হাসপাতাল নয়"}
            </p>
            <p className="text-sm text-muted-foreground">
              {record.isPrimary
                ? "হোম পেজ, হাসপাতাল পেজ ও গাইডে সবার আগে এটি দেখানো হয়।"
                : published
                  ? "প্রধান করলে হোম পেজ, হাসপাতাল পেজ ও গাইডে এটি সবার আগে আসবে।"
                  : "আগে রেকর্ডটি প্রকাশ করুন, তারপর প্রধান করা যাবে।"}
            </p>
          </div>
        </div>
        {record.isPrimary ? null : (
          <form action={action}>
            <SubmitButton
              variant="outline"
              pending={pending}
              disabled={!published}
              label="প্রধান হাসপাতাল করুন"
              pendingLabel="সংরক্ষণ হচ্ছে..."
            />
          </form>
        )}
      </div>
      {state.message ? (
        <FormAlert
          variant={state.status === "error" ? "error" : "success"}
          message={state.message}
        />
      ) : null}
    </div>
  )
}
