import { correctionRequestSchema } from "@/validators/correction.validator"

export type CorrectionActionState = {
  status: "idle" | "success" | "error"
  message?: string
  errors?: Record<string, string>
  inputs?: {
    targetType: string
    targetName: string
    fieldName: string
    suggestedValue: string
    sourceNote: string
  }
}

export async function submitCorrectionAction(
  _prevState: CorrectionActionState,
  formData: FormData,
): Promise<CorrectionActionState> {
  const raw = {
    targetType: String(formData.get("targetType") ?? "").trim(),
    targetName: String(formData.get("targetName") ?? "").trim(),
    fieldName: String(formData.get("fieldName") ?? "").trim(),
    suggestedValue: String(formData.get("suggestedValue") ?? "").trim(),
    sourceNote: String(formData.get("sourceNote") ?? "").trim(),
  }

  const parsed = correctionRequestSchema.safeParse(raw)
  if (!parsed.success) {
    const errors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "")
      if (key && !errors[key]) {
        errors[key] = issue.message
      }
    }
    return {
      status: "error",
      message: "অনুগ্রহ করে চিহ্নিত ঘরগুলো সঠিকভাবে পূরণ করুন।",
      errors,
      inputs: raw,
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 350))

  return {
    status: "success",
    message:
      "আপনার তথ্য সংশোধনের অনুরোধ জমা হয়েছে। যাচাই ও অনুমোদনের পর তা হালনাগাদ করা হবে।",
    inputs: {
      targetType: parsed.data.targetType,
      targetName: "",
      fieldName: "",
      suggestedValue: "",
      sourceNote: "",
    },
  }
}
