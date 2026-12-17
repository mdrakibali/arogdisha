import { z } from "zod"

export const verificationDecisionSchema = z.object({
  evidenceNotes: z.string().trim().optional(),
  decisionReason: z
    .string()
    .trim()
    .min(3, { message: "অডিটের জন্য সিদ্ধান্তের কারণ লিখুন।" }),
  intent: z.enum(["pending", "approve"]),
})

export const reviewModerationSchema = z.object({
  redactedText: z
    .string()
    .trim()
    .min(5, { message: "প্রকাশিতব্য টেক্সট অন্তত ৫ অক্ষরের হতে হবে।" }),
  moderationReason: z
    .string()
    .trim()
    .min(3, { message: "মডারেশনের কারণ উল্লেখ করুন।" }),
  decision: z.enum(["approve", "changes", "reject"]),
})

export const doctorEditorSchema = z.object({
  fullName: z.string().trim().min(2, { message: "ডাক্তারের নাম লিখুন।" }),
  bmdcRegistration: z.string().trim().optional(),
  specialty: z.string().trim().min(2, { message: "বিশেষজ্ঞতা লিখুন।" }),
  qualifications: z.string().trim().min(2, { message: "যোগ্যতা লিখুন।" }),
  workplace: z.string().trim().optional(),
  sourceUrl: z.string().trim().optional(),
  intent: z.enum(["draft", "submit"]),
})

export const facilityEditorSchema = z.object({
  name: z.string().trim().min(2, { message: "প্রতিষ্ঠানের নাম লিখুন।" }),
  area: z.string().trim().min(1, { message: "এলাকা নির্বাচন করুন।" }),
  address: z.string().trim().min(3, { message: "ঠিকানা লিখুন।" }),
  registryCode: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  mapsUrl: z.string().trim().optional(),
  sourceNote: z
    .string()
    .trim()
    .min(3, { message: "তথ্যের উৎস উল্লেখ করুন।" }),
})

