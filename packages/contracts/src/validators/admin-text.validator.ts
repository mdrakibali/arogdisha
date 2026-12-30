import { z } from "zod"

import { ThakurgaonUpazilaSlugSchema } from "./facility.validator"

const tooLong = (max: number) =>
  `সর্বোচ্চ ${max.toLocaleString("bn-BD")} অক্ষর লিখুন।`

/** A field that the database cannot store without a value. */
export const requiredText = (max: number, message: string, min = 2) =>
  z.string(message).trim().min(min, message).max(max, tooLong(max))

/** A field that may be missing. Null clears it. */
export const optionalText = (max: number) =>
  z.string().trim().max(max, tooLong(max)).nullable()

/** A missing amount is null, never 0. */
export const bdtAmountSchema = z
  .string()
  .regex(
    /^0*\d{1,10}(\.\d{1,2})?$/,
    "টাকার অঙ্ক সংখ্যায় লিখুন, যেমন: ৫০০। জানা না থাকলে খালি রাখুন।",
  )
  .nullable()

export const upazilaSlugSchema = z.enum(
  ThakurgaonUpazilaSlugSchema.options,
  "উপজেলা বেছে নিন।",
)
