import { complaintSubmissionSchema } from "@/validators/complaint.validator"
import {
  createFormActionSuccess,
  createValidationErrorState,
  extractFormStrings,
} from "@arogdisha/ui/lib/form-data"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

export async function submitComplaintAction(
  _prevState: FormActionState<Record<string, string>>,
  formData: FormData,
): Promise<FormActionState<Record<string, string>>> {
  const rawInputs = extractFormStrings(formData)
  const parsed = complaintSubmissionSchema.safeParse(rawInputs)

  if (!parsed.success) {
    return createValidationErrorState<Record<string, string>>({
      fieldErrors: parsed.error.flatten().fieldErrors,
      inputs: rawInputs,
    })
  }

  return createFormActionSuccess({
    message:
      "আপনার অভিযোগ পর্যালোচনার জন্য জমা হয়েছে। আপনার পরিচয় জনসম্মুখে প্রকাশ করা হবে না।",
    inputs: rawInputs,
  })
}

