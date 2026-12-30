import "server-only"

import { ApiClientError } from "@arogdisha/api-client"
import { ZodError, config, z } from "zod"
import { bn } from "zod/locales"

import { fieldErrors } from "@/lib/form-errors"
import { formText } from "@/lib/form-values"

// Default validation messages reach the form, so they must be in Bangla.
config(bn())

export type AdminActionState = {
  status: "idle" | "success" | "error"
  message?: string
  errors?: Record<string, string>
  savedId?: string
}

/** The version a form was opened with. A missing one means a broken page. */
export const formVersion = (form: FormData) =>
  z.coerce.number().int().positive().parse(formText(form, "version"))

export function adminActionError(error: unknown): AdminActionState {
  if (error instanceof ApiClientError) {
    const message =
      {
        401: "সেশনের মেয়াদ শেষ হয়েছে। আবার লগইন করুন।",
        403: "এই কাজটি করার অনুমতি নেই।",
        409: "রেকর্ডটি পরিবর্তিত হয়েছে বা একই রেকর্ড আছে। নতুন তথ্য দেখে আবার চেষ্টা করুন।",
        429: "অনুরোধের সীমা অতিক্রম হয়েছে। কিছুক্ষণ পর চেষ্টা করুন।",
      }[error.statusCode] ??
      (error.statusCode < 500 ? error.message : "সেবার সঙ্গে যোগাযোগ করা যায়নি।")
    return { status: "error", message }
  }
  if (error instanceof ZodError) {
    const errors = fieldErrors(error)
    return Object.keys(errors).length
      ? {
          status: "error",
          message: "চিহ্নিত ঘরগুলো ঠিক করে আবার চেষ্টা করুন।",
          errors,
        }
      : {
          status: "error",
          message: "অনুরোধটি ঠিক নেই। পাতাটি আবার খুলে চেষ্টা করুন।",
        }
  }
  return { status: "error", message: "অনুরোধটি সম্পন্ন হয়নি। আবার চেষ্টা করুন।" }
}
