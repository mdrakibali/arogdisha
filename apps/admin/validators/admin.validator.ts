import {
  AdminMedicalTestInputSchema,
  AdminSourceInputSchema,
  AdminSpecialtyInputSchema,
  AdminTestPriceUpsertSchema,
  AdminVerificationInputSchema,
  AdminEmergencyContactInputSchema,
} from "@arogdisha/contracts"
import { z } from "zod"

import {
  formAmount,
  formPhone,
  formText,
  optionalFormText,
} from "@/lib/form-values"

/** An optional note that says where the information came from. */
export const sourceNoteSchema = AdminSourceInputSchema.shape.notes
  .unwrap()
  .unwrap()

const decisionReason = AdminVerificationInputSchema.shape.reason

export function parseCatalogForm(
  kind: "specialty" | "medical-test",
  form: FormData,
) {
  const name = formText(form, "name")
  return kind === "specialty"
    ? {
        kind,
        body: AdminSpecialtyInputSchema.parse({
          name,
          iconName: optionalFormText(form, "iconName"),
          description: optionalFormText(form, "description"),
        }),
      }
    : {
        kind,
        body: AdminMedicalTestInputSchema.parse({
          name,
          category: formText(form, "category"),
          shortName: optionalFormText(form, "shortName"),
        }),
      }
}

export function parseEmergencyForm(form: FormData, isNew: boolean) {
  const area = formText(form, "upazilaSlug")
  return AdminEmergencyContactInputSchema.extend({
    notes: sourceNoteSchema,
  }).parse({
    title: formText(form, "title"),
    phone: formPhone(form, "phone") ?? "",
    category: formText(form, "category"),
    // Changing the area is not part of an update.
    ...(isNew ? { upazilaSlug: area && area !== "all" ? area : null } : {}),
    is247: form.get("is247") === "on",
    notes: formText(form, "notes"),
  })
}

/** A price needs a source: the saved one, or a new note. The amount may be missing. */
export function parsePriceForm(form: FormData, hasSource: boolean) {
  const effectiveDate = optionalFormText(form, "effectiveDate")
  const noteMessage = effectiveDate
    ? "তারিখ দিলে তথ্যের উৎসও লিখুন।"
    : "এই মূল্য কোথা থেকে জানলেন, লিখুন।"
  const { notes, ...price } = z
    .object({
      facilityId: z.uuid("প্রতিষ্ঠান বেছে নিন।"),
      testId: z.uuid("পরীক্ষা বেছে নিন।"),
      priceBdt: AdminTestPriceUpsertSchema.shape.priceBdt,
      effectiveDate: z.iso.date("তারিখটি আবার বেছে নিন।").nullable(),
      // The date is stored in front of the note, inside the same 500 characters.
      notes: sourceNoteSchema
        .max(460, "উৎসের বিবরণ ৪৬০ অক্ষরের মধ্যে লিখুন।")
        .min(hasSource && !effectiveDate ? 0 : 3, noteMessage),
    })
    .parse({
      facilityId: formText(form, "facilityId"),
      testId: formText(form, "testId"),
      priceBdt: formAmount(form, "priceBdt"),
      effectiveDate,
      notes: formText(form, "notes"),
    })
  return {
    ...price,
    notes: effectiveDate ? `কার্যকর তারিখ: ${effectiveDate}\n${notes}` : notes,
  }
}

export function parseVerificationForm(form: FormData) {
  const { reason, evidenceNotes } = z
    .object({ reason: decisionReason, evidenceNotes: z.string() })
    .refine(
      (input) =>
        !input.evidenceNotes ||
        input.reason.length + input.evidenceNotes.length < 400,
      {
        path: ["evidenceNotes"],
        message: "কারণ ও নোট মিলিয়ে ৪০০ অক্ষরের মধ্যে লিখুন।",
      },
    )
    .parse({
      reason: formText(form, "reason"),
      evidenceNotes: formText(form, "evidenceNotes"),
    })
  return evidenceNotes ? `${reason}\n${evidenceNotes}` : reason
}

const REVISION_PREFIX = "সংশোধন করে আবার জমা দিন। "

export function parseReviewForm(
  form: FormData,
  decision: "approve" | "reject" | "changes",
) {
  const input = z
    .object({
      reason: decisionReason.max(
        400 - REVISION_PREFIX.length,
        "কারণটি আরও ছোট করে লিখুন।",
      ),
      redactedComment:
        decision === "approve"
          ? z
              .string()
              .min(1, "ওয়েবসাইটে যে লেখা দেখা যাবে, সেটি লিখুন।")
              .max(1000, "সর্বোচ্চ ১,০০০ অক্ষর লিখুন।")
          : z.string(),
    })
    .parse({
      reason: formText(form, "reason"),
      redactedComment: formText(form, "redactedComment"),
    })
  return decision === "changes"
    ? { ...input, reason: REVISION_PREFIX + input.reason }
    : input
}

export function parseContributionForm(form: FormData) {
  const notes = sourceNoteSchema.refine(
    ({ length }) => length !== 1,
    "উৎসের বিবরণ আরেকটু লিখুন।",
  )
  return z.object({ reason: decisionReason, notes }).parse({
    reason: formText(form, "reason"),
    notes: formText(form, "notes"),
  })
}
