import { ApiError } from "./apiError"

const decoder = new TextDecoder()

function safeJpeg(bytes: Uint8Array) {
  let offset = 2
  let scanning = false
  while (offset < bytes.length) {
    if (scanning) offset = bytes.indexOf(0xff, offset)
    if (offset < 0 || bytes[offset++] !== 0xff) return false
    while (bytes[offset] === 0xff) offset++
    const marker = bytes[offset++]
    if (scanning && (marker === 0 || (marker >= 0xd0 && marker <= 0xd7)))
      continue
    if (marker === 0xd9) return offset === bytes.length
    // APP1–APP15 and COM may contain EXIF, XMP, IPTC or comments.
    if ((marker >= 0xe1 && marker <= 0xef) || marker === 0xfe) return false
    if (offset + 2 > bytes.length) return false
    const size = bytes[offset] * 256 + bytes[offset + 1]
    if (size < 2 || offset + size > bytes.length) return false
    offset += size
    scanning = marker === 0xda
  }
  return false
}

function safePng(bytes: Uint8Array, view: DataView) {
  const allowed = new Set([
    "IHDR",
    "PLTE",
    "IDAT",
    "IEND",
    "tRNS",
    "sRGB",
    "gAMA",
    "cHRM",
    "pHYs",
  ])
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const size = view.getUint32(offset)
    const type = decoder.decode(bytes.subarray(offset + 4, offset + 8))
    if (!allowed.has(type) || size > bytes.length - offset - 12) return false
    offset += size + 12
    if (type === "IEND") return size === 0 && offset === bytes.length
  }
  return false
}

function safeWebp(bytes: Uint8Array, view: DataView) {
  if (bytes.length < 20 || view.getUint32(4, true) !== bytes.length - 8)
    return false
  const allowed = new Set(["VP8 ", "VP8L", "VP8X", "ALPH"])
  let offset = 12
  while (offset + 8 <= bytes.length) {
    const type = decoder.decode(bytes.subarray(offset, offset + 4))
    const size = view.getUint32(offset + 4, true)
    if (!allowed.has(type) || size > bytes.length - offset - 8) return false
    offset += 8 + size + (size % 2)
  }
  return offset === bytes.length
}

export function rejectImageMetadata(mimeType: string, buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer)
  const view = new DataView(buffer)
  const safe =
    mimeType === "image/jpeg"
      ? safeJpeg(bytes)
      : mimeType === "image/png"
        ? safePng(bytes, view)
        : mimeType === "image/webp"
          ? safeWebp(bytes, view)
          : true
  if (!safe)
    throw ApiError.badRequest("মেটাডাটা ছাড়া একটি সমর্থিত ছবি আপলোড করুন।")
}
