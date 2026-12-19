import { ApiError } from "./apiError"

const blocked = ["/JavaScript", "/JS", "/Launch", "/EmbeddedFile", "/RichMedia"]

function includesAscii(bytes: Uint8Array, token: string) {
  const needle = new TextEncoder().encode(token)
  outer: for (let i = 0; i <= bytes.length - needle.length; i++) {
    for (let j = 0; j < needle.length; j++) {
      if (bytes[i + j] !== needle[j]) continue outer
    }
    return true
  }
  return false
}

export function assertSafePdf(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer)
  const header = new TextDecoder().decode(bytes.subarray(0, 5))
  if (header !== "%PDF-")
    throw ApiError.badRequest(
      "ফাইলের বিষয়বস্তু নির্বাচিত ফাইল ধরনের সাথে মেলে না।",
    )
  if (blocked.some((token) => includesAscii(bytes, token)))
    throw ApiError.badRequest("এই PDF ফাইলটি গ্রহণযোগ্য নয়।")
}
