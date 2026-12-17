import {
  doctorEditorSchema,
  facilityEditorSchema,
  reviewModerationSchema,
  verificationDecisionSchema,
} from "@/validators/admin.validator"

export type AdminFormState = {
  status: "idle" | "success" | "error"
  message?: string
  errors?: Record<string, string>
}

function collectZodErrors(issues: readonly { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string> = {}
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "")
    if (key && !errors[key]) {
      errors[key] = issue.message
    }
  }
  return errors
}

export async function submitVerificationAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const raw = {
    evidenceNotes: String(formData.get("evidenceNotes") ?? "").trim(),
    decisionReason: String(formData.get("decisionReason") ?? "").trim(),
    intent: String(formData.get("intent") ?? "pending") as "pending" | "approve",
  }
  const parsed = verificationDecisionSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      status: "error",
      message: "অনুগ্রহ করে সিদ্ধান্তের কারণ সঠিকভাবে লিখুন।",
      errors: collectZodErrors(parsed.error.issues),
    }
  }
  await new Promise((r) => setTimeout(r, 300))
  return {
    status: "success",
    message:
      parsed.data.intent === "approve"
        ? "চেক করা ক্ষেত্রগুলো অনুমোদিত ও অডিট লগে সংরক্ষিত হয়েছে (ডেমো)।"
        : "রেকর্ডটি পর্যালোচনাধীন অবস্থায় সংরক্ষিত হয়েছে (ডেমো)।",
  }
}

export async function submitReviewModerationAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const raw = {
    redactedText: String(formData.get("redactedText") ?? "").trim(),
    moderationReason: String(formData.get("moderationReason") ?? "").trim(),
    decision: String(formData.get("decision") ?? "approve") as
      | "approve"
      | "changes"
      | "reject",
  }
  const parsed = reviewModerationSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      status: "error",
      message: "অনুগ্রহ করে মডারেশনের কারণ ও টেক্সট যাচাই করুন।",
      errors: collectZodErrors(parsed.error.issues),
    }
  }
  await new Promise((r) => setTimeout(r, 300))
  const labelMap = {
    approve: "রিভিউ অনুমোদন ও প্রকাশ করা হয়েছে (ডেমো)।",
    changes: "তথ্যদাতার কাছে সংশোধনের অনুরোধ পাঠানো হয়েছে (ডেমো)।",
    reject: "রিভিউটি বাতিল / ব্যক্তিগত রাখা হয়েছে (ডেমো)।",
  } as const
  return {
    status: "success",
    message: labelMap[parsed.data.decision],
  }
}

export async function submitDoctorEditorAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const raw = {
    fullName: String(formData.get("fullName") ?? "").trim(),
    bmdcRegistration: String(formData.get("bmdcRegistration") ?? "").trim(),
    specialty: String(formData.get("specialty") ?? "").trim(),
    qualifications: String(formData.get("qualifications") ?? "").trim(),
    workplace: String(formData.get("workplace") ?? "").trim(),
    sourceUrl: String(formData.get("sourceUrl") ?? "").trim(),
    intent: String(formData.get("intent") ?? "draft") as "draft" | "submit",
  }
  const parsed = doctorEditorSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      status: "error",
      message: "অনুগ্রহ করে আবশ্যক ক্ষেত্রগুলো পূরণ করুন।",
      errors: collectZodErrors(parsed.error.issues),
    }
  }
  await new Promise((r) => setTimeout(r, 300))
  return {
    status: "success",
    message:
      parsed.data.intent === "submit"
        ? "ডাক্তার ও চেম্বারের তথ্য যাচাইয়ের জন্য জমা হয়েছে (ডেমো)।"
        : "খসড়া হিসেবে সংরক্ষিত হয়েছে (ডেমো)।",
  }
}

export async function submitFacilityEditorAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const raw = {
    name: String(formData.get("name") ?? "").trim(),
    area: String(formData.get("area") ?? "").trim(),
    address: String(formData.get("address") ?? "").trim(),
    registryCode: String(formData.get("registryCode") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    mapsUrl: String(formData.get("mapsUrl") ?? "").trim(),
    sourceNote: String(formData.get("sourceNote") ?? "").trim(),
  }
  const parsed = facilityEditorSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      status: "error",
      message: "অনুগ্রহ করে চিহ্নিত ঘরগুলো সঠিকভাবে পূরণ করুন।",
      errors: collectZodErrors(parsed.error.issues),
    }
  }
  await new Promise((r) => setTimeout(r, 300))
  return {
    status: "success",
    message: "প্রতিষ্ঠানের রেকর্ড সংরক্ষিত ও যাচাই কিউতে যুক্ত হয়েছে (ডেমো)।",
  }
}

