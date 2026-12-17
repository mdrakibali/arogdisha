import { reviewSubmissionSchema } from "@/validators/review.validator"
import {
  createFormActionSuccess,
  createValidationErrorState,
  extractFormStrings,
} from "@arogdisha/ui/lib/form-data"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

export async function submitReviewAction(
  _prevState: FormActionState<Record<string, string>>,
  formData: FormData,
): Promise<FormActionState<Record<string, string>>> {
  const rawInputs = extractFormStrings(formData)
  const parsed = reviewSubmissionSchema.safeParse(rawInputs)

  if (!parsed.success) {
    return createValidationErrorState<Record<string, string>>({
      fieldErrors: parsed.error.flatten().fieldErrors,
      inputs: rawInputs,
    })
  }

  return createFormActionSuccess({
    message:
      "ধন্যবাদ! আপনার রিভিউ জমা হয়েছে। যাচাই ও অনুমোদনের পর এটি প্রকাশিত হবে।",
    inputs: rawInputs,
  })
}

