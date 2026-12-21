import Link from "next/link"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

export function ContributeSuccessCard({
  state,
}: {
  state: FormActionState<Record<string, string>>
}) {
  return (
    <div className="space-y-3">
      <FormAlert state={state} />
      {state.inputs?.id ? (
        <Link
          className="text-action underline"
          href={`/account/contributions/${encodeURIComponent(state.inputs.id)}`}
        >
          জমা দেওয়া তথ্য দেখুন
        </Link>
      ) : null}
    </div>
  )
}
