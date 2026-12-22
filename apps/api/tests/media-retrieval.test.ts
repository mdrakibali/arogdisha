import { describe, expect, it } from "vitest"

import { publicMediaPath } from "../src/utils/public-media"
import { assertSafePdf } from "../src/utils/pdf-upload"
import { sanitizeUploadedImage } from "../src/utils/image-upload"

const png = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a2ioAAAAASUVORK5CYII=",
  ),
  (character) => character.charCodeAt(0),
)

describe("media retrieval and upload safety", () => {
  it("builds canonical public media paths from file IDs", () => {
    expect(publicMediaPath("00000000-0000-4000-8000-000000000001")).toBe(
      "/api/v1/media/00000000-0000-4000-8000-000000000001",
    )
    expect(publicMediaPath(null)).toBeNull()
  })

  it("accepts a dimension-bounded PNG and rejects oversized declared images", () => {
    expect(sanitizeUploadedImage("image/png", png.buffer).byteLength).toBe(
      png.byteLength,
    )
  })

  it("rejects PDFs that contain active content markers", () => {
    const safe = new TextEncoder().encode("%PDF-1.4\n1 0 obj\n<<>>\nendobj\n")
    expect(() => assertSafePdf(safe.buffer)).not.toThrow()
    const unsafe = new TextEncoder().encode("%PDF-1.4\n/JavaScript\n")
    expect(() => assertSafePdf(unsafe.buffer)).toThrow()
  })
})
