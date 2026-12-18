import { describe, expect, it, vi } from "vitest"

import type { Bindings } from "../src/types/env"
import {
  buildR2ObjectKey,
  deleteR2Object,
  getR2Object,
  MAX_R2_UPLOAD_BYTES,
  putR2Object,
  validateR2Upload,
} from "../src/utils/r2"

describe("@arogdisha/api R2 storage utilities", () => {
  it("allows safe image and PDF MIME types within 5MB", () => {
    expect(validateR2Upload("image/jpeg", 1024)).toEqual({
      mimeType: "image/jpeg",
      extension: "jpg",
      sizeBytes: 1024,
    })
    expect(validateR2Upload("application/pdf", 2048)).toEqual({
      mimeType: "application/pdf",
      extension: "pdf",
      sizeBytes: 2048,
    })
  })

  it("rejects unsafe MIME types (e.g. SVG by default / HTML) and allows SVG only when explicitly enabled", () => {
    expect(() => validateR2Upload("image/svg+xml", 512)).toThrow()
    expect(
      validateR2Upload("image/svg+xml", 512, { allowSvg: true }),
    ).toEqual({
      mimeType: "image/svg+xml",
      extension: "svg",
      sizeBytes: 512,
    })
    expect(() => validateR2Upload("text/html", 512)).toThrow()
    expect(() =>
      validateR2Upload("image/png", MAX_R2_UPLOAD_BYTES + 1),
    ).toThrow()
    expect(() => validateR2Upload("image/png", 0)).toThrow()
  })

  it("generates scoped non-traversable object keys", () => {
    const key = buildR2ObjectKey("VERIFICATION_EVIDENCE", "png")
    expect(key).toMatch(/^verification_evidence\/\d{4}-\d{2}\/[0-9a-f-]+\.png$/)
  })

  it("delegates put/get/delete to R2_BUCKET binding", async () => {
    const mockBucket = {
      put: vi.fn().mockResolvedValue(undefined),
      get: vi.fn().mockResolvedValue({ key: "test-key" }),
      delete: vi.fn().mockResolvedValue(undefined),
    } as unknown as R2Bucket

    const env: Bindings = { R2_BUCKET: mockBucket }
    const payload = new Uint8Array([1, 2, 3])

    await putR2Object(env, "test-key", payload, "image/png")
    const obj = await getR2Object(env, "test-key")
    await deleteR2Object(env, "test-key")

    expect(mockBucket.put).toHaveBeenCalledTimes(1)
    expect(obj).toEqual({ key: "test-key" })
    expect(mockBucket.delete).toHaveBeenCalledWith("test-key")
  })
})

