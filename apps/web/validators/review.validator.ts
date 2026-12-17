import { z } from "zod"

export const reviewSubmissionSchema = z.object({
  rating: z.coerce
    .number()
    .int()
    .min(1, { message: "অনুগ্রহ করে ১ থেকে ৫-এর মধ্যে একটি রেটিং নির্বাচন করুন।" })
    .max(5, { message: "অনুগ্রহ করে ১ থেকে ৫-এর মধ্যে একটি রেটিং নির্বাচন করুন।" }),
  authorName: z
    .string()
    .trim()
    .min(2, { message: "অনুগ্রহ করে আপনার নাম লিখুন।" }),
  visitContext: z.string().trim().optional(),
  comment: z
    .string()
    .trim()
    .min(5, { message: "অনুগ্রহ করে অন্তত ৫ অক্ষরের একটি মন্তব্য লিখুন।" }),
})

