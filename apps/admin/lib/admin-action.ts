import "server-only"

import { ApiClientError } from "@arogdisha/api-client"
import { ZodError, config } from "zod"
import { bn } from "zod/locales"

// Default validation messages reach the form, so they must be in Bangla.
config(bn())

export type AdminActionState = {
  status: "idle" | "success" | "error"
  message?: string
  errors?: Record<string, string>
  savedId?: string
}

export const formText = (data: FormData, key: string) => {
  const value = data.get(key)
  return typeof value === "string" ? value.trim() : ""
}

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
    return {
      status: "error",
      message: error.issues.map(({ message }) => message).join(" "),
      errors: Object.fromEntries(
        error.issues.map(({ path, message }) => [
          String(path[0] ?? ""),
          message,
        ]),
      ),
    }
  }
  return { status: "error", message: "অনুরোধটি সম্পন্ন হয়নি। আবার চেষ্টা করুন।" }
}
