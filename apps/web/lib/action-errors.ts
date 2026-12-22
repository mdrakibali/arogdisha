import { ApiClientError } from "@arogdisha/api-client"
import { createFormActionError } from "@arogdisha/ui/lib/form-data"

export function apiActionError(
  error: unknown,
  inputs?: Record<string, string>,
) {
  if (error instanceof ApiClientError) {
    return createFormActionError<Record<string, string>>({
      message:
        error.statusCode === 429
          ? "অনুরোধের সীমা অতিক্রম হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।"
          : error.message,
      errors:
        error.details &&
        Object.fromEntries(
          Object.entries(error.details).map(([key, value]) => [key, [value]]),
        ),
      inputs,
    })
  }
  return createFormActionError<Record<string, string>>({
    message: "অনুরোধটি সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।",
    inputs,
  })
}

export function turnstileToken(formData: FormData) {
  const token = formData.get("cf-turnstile-response")
  if (
    typeof token === "string" &&
    token.length <= 2048 &&
    !/[,\s]/.test(token)
  ) {
    return token || undefined
  }
  return undefined
}
