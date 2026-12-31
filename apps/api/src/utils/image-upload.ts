import { ApiError } from "./apiError"

const decoder = new TextDecoder()
const maxDimension = 8192

function rejectUnsafeImage(): never {
  throw ApiError.badRequest("একটি সমর্থিত ও নিরাপদ ছবি আপলোড করুন।")
}

function jpegSize(bytes: Uint8Array) {
  let offset = 2
  while (offset + 8 < bytes.length) {
    if (bytes[offset] !== 0xff) return
    while (bytes[offset] === 0xff) offset++
    const marker = bytes[offset++]
    if (marker === 0xd9 || marker === 0xda) return
    if (offset + 2 > bytes.length) return
    const size = bytes[offset] * 256 + bytes[offset + 1]
    if (size < 2 || offset + size > bytes.length) return
    if (marker >= 0xc0 && marker <= 0xc3)
      return {
        height: bytes[offset + 3] * 256 + bytes[offset + 4],
        width: bytes[offset + 5] * 256 + bytes[offset + 6],
      }
    offset += size
  }
}

function sanitizeJpeg(bytes: Uint8Array) {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) rejectUnsafeImage()
  const parts: Uint8Array[] = [bytes.subarray(0, 2)]
  let offset = 2
  let scanning = false
  while (offset < bytes.length) {
    if (scanning) {
      const next = bytes.indexOf(0xff, offset)
      if (next < 0) rejectUnsafeImage()
      parts.push(bytes.subarray(offset, next))
      offset = next
    }
    if (bytes[offset++] !== 0xff) rejectUnsafeImage()
    while (bytes[offset] === 0xff) offset++
    const marker = bytes[offset++]
    if (scanning && (marker === 0 || (marker >= 0xd0 && marker <= 0xd7))) {
      parts.push(Uint8Array.of(0xff, marker))
      continue
    }
    if (marker === 0xd9) {
      parts.push(Uint8Array.of(0xff, 0xd9))
      // Ignore harmless trailing metadata (MPF/SEF/XMP) after EOI without copying it.
      break
    }
    if (offset + 2 > bytes.length) rejectUnsafeImage()
    const size = bytes[offset] * 256 + bytes[offset + 1]
    if (size < 2 || offset + size > bytes.length) rejectUnsafeImage()
    const strip = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe
    if (!strip) parts.push(bytes.subarray(offset - 2, offset + size))
    offset += size
    scanning = marker === 0xda
  }
  const output = concat(parts)
  const size = jpegSize(output)
  if (!size) rejectUnsafeImage()
  return { bytes: output, ...size }
}

function sanitizePng(bytes: Uint8Array, view: DataView) {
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
  const parts: Uint8Array[] = [bytes.subarray(0, 8)]
  let width = 0
  let height = 0
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const size = view.getUint32(offset)
    const type = decoder.decode(bytes.subarray(offset + 4, offset + 8))
    if (size > bytes.length - offset - 12) rejectUnsafeImage()
    if (type === "IHDR") {
      width = view.getUint32(offset + 8)
      height = view.getUint32(offset + 12)
    }
    if (allowed.has(type))
      parts.push(bytes.subarray(offset, offset + size + 12))
    offset += size + 12
    if (type === "IEND") {
      if (size !== 0) rejectUnsafeImage()
      // Ignore harmless trailing bytes after IEND without copying them.
      return { bytes: concat(parts), width, height }
    }
  }
  rejectUnsafeImage()
}

function sanitizeWebp(bytes: Uint8Array, view: DataView) {
  if (bytes.length < 20) rejectUnsafeImage()
  const parts: Uint8Array[] = [bytes.subarray(0, 12)]
  let width = 0
  let height = 0
  let offset = 12
  while (offset + 8 <= bytes.length) {
    const type = decoder.decode(bytes.subarray(offset, offset + 4))
    const size = view.getUint32(offset + 4, true)
    if (size > bytes.length - offset - 8) rejectUnsafeImage()
    const payload = bytes.subarray(offset + 8, offset + 8 + size)
    if (type === "VP8X" && payload.length >= 10) {
      width = 1 + payload[4] + payload[5] * 256 + payload[6] * 65536
      height = 1 + payload[7] + payload[8] * 256 + payload[9] * 65536
    }
    if (type === "VP8 " && payload.length >= 10) {
      width = payload[6] + (payload[7] & 0x3f) * 256
      height = payload[8] + (payload[9] & 0x3f) * 256
    }
    if (type === "VP8L" && payload.length >= 5) {
      const bits =
        payload[1] +
        payload[2] * 256 +
        payload[3] * 65536 +
        payload[4] * 16777216
      width = (bits & 0x3fff) + 1
      height = ((bits >> 14) & 0x3fff) + 1
    }
    if (!["EXIF", "XMP ", "ICCP"].includes(type))
      parts.push(bytes.subarray(offset, offset + 8 + size + (size % 2)))
    offset += 8 + size + (size % 2)
  }
  if (offset !== bytes.length) rejectUnsafeImage()
  const output = concat(parts)
  new DataView(output.buffer).setUint32(4, output.length - 8, true)
  return { bytes: output, width, height }
}

function concat(parts: Uint8Array[]) {
  const output = new Uint8Array(
    parts.reduce((sum, part) => sum + part.length, 0),
  )
  let offset = 0
  for (const part of parts) {
    output.set(part, offset)
    offset += part.length
  }
  return output
}

function assertDimensions(width: number, height: number) {
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > maxDimension ||
    height > maxDimension
  )
    rejectUnsafeImage()
}

export function sanitizeUploadedImage(mimeType: string, buffer: ArrayBuffer) {
  if (mimeType === "application/pdf") return new Uint8Array(buffer)
  const bytes = new Uint8Array(buffer)
  const view = new DataView(buffer)
  const sanitized =
    mimeType === "image/jpeg"
      ? sanitizeJpeg(bytes)
      : mimeType === "image/png"
        ? sanitizePng(bytes, view)
        : mimeType === "image/webp"
          ? sanitizeWebp(bytes, view)
          : undefined
  if (!sanitized) rejectUnsafeImage()
  assertDimensions(sanitized.width, sanitized.height)
  return sanitized.bytes
}

export function rejectImageMetadata(mimeType: string, buffer: ArrayBuffer) {
  const sanitized = sanitizeUploadedImage(mimeType, buffer)
  if (sanitized.byteLength !== buffer.byteLength)
    throw ApiError.badRequest("মেটাডাটা ছাড়া একটি সমর্থিত ছবি আপলোড করুন।")
}
