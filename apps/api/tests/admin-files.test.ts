import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  deleteAdminFile,
  uploadAdminFile,
} from "../src/modules/admin/files/admin-files.service"
import { deleteR2Object, putR2Object } from "../src/utils/r2"
import {
  rejectImageMetadata,
  sanitizeUploadedImage,
} from "../src/utils/image-upload"
import { databaseFixture } from "./helpers/pg-fixture"

vi.mock("../src/utils/r2", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/utils/r2")>()),
  putR2Object: vi.fn(),
  deleteR2Object: vi.fn(),
}))

const fileId = "00000000-0000-4000-8000-000000000001"
const actorId = "fixture-admin"
const bytes = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a2ioAAAAASUVORK5CYII=",
  ),
  (character) => character.charCodeAt(0),
)
const file = new File([bytes], "fixture.png", { type: "image/png" })

beforeEach(() => {
  vi.mocked(putR2Object).mockReset()
  vi.mocked(deleteR2Object).mockReset().mockResolvedValue(undefined)
})

describe("authorized admin media storage", () => {
  it("rejects private evidence when a public bucket URL is configured", async () => {
    const { db, queries } = databaseFixture()
    await expect(
      uploadAdminFile(
        db,
        { R2_PUBLIC_URL: "https://assets.example.test" },
        actorId,
        file,
        "VERIFICATION_EVIDENCE",
      ),
    ).rejects.toMatchObject({ statusCode: 503 })
    expect(putR2Object).not.toHaveBeenCalled()
    expect(queries).toEqual([])
  })

  it("rolls back metadata and cleans the object if upload audit insertion fails", async () => {
    const { db, queries } = databaseFixture(
      [],
      [
        [
          fileId,
          actorId,
          "fixture-key",
          file.name,
          file.type,
          file.size,
          "FACILITY_PHOTO",
          new Date(),
        ],
      ],
      new Error("Synthetic audit failure"),
    )
    await expect(
      uploadAdminFile(db, {}, actorId, file, "FACILITY_PHOTO"),
    ).rejects.toThrow()
    expect(queries.at(-1)?.query).toBe("rollback")
    const uploadedKey = vi.mocked(putR2Object).mock.calls[0]?.[1]
    expect(uploadedKey).toMatch(/^facility_photo\//)
    expect(deleteR2Object).toHaveBeenCalledWith({}, uploadedKey)
  })

  it("commits metadata and audit before deleting the object and logs pending cleanup", async () => {
    const { db, queries } = databaseFixture(
      [],
      [["fixture-key"]],
      [{ attached: false }],
      [],
      [],
    )
    const env = { R2_BUCKET: {} as R2Bucket }
    vi.mocked(deleteR2Object).mockRejectedValueOnce(
      new Error("Synthetic storage failure"),
    )
    await expect(
      deleteAdminFile(db, env, actorId, fileId),
    ).resolves.toMatchObject({ deleted: true })
    expect(queries[3]?.query).toMatch(/^delete from "files"/)
    expect(queries[4]?.query).toMatch(/^insert into "audit_events"/)
    expect(queries.at(-1)?.query).toBe("commit")
    expect(deleteR2Object).toHaveBeenCalledWith(env, "fixture-key")
  })

  it("rejects attached files without deleting their objects", async () => {
    const { db, queries } = databaseFixture(
      [],
      [["fixture-key"]],
      [{ attached: true }],
    )
    await expect(
      deleteAdminFile(db, { R2_BUCKET: {} as R2Bucket }, actorId, fileId),
    ).rejects.toMatchObject({ statusCode: 409 })
    expect(queries.at(-1)?.query).toBe("rollback")
    expect(deleteR2Object).not.toHaveBeenCalled()
  })

  it("strips embedded EXIF and PNG text chunks from camera-style uploads", () => {
    const jpegWithExif = Uint8Array.of(255, 216, 255, 225, 0, 2, 255, 217)
    const pngWithText = new Uint8Array(bytes.length + 12)
    pngWithText.set(bytes.subarray(0, 33))
    pngWithText.set(new TextEncoder().encode("tEXt"), 37)
    pngWithText.set(bytes.subarray(33), 45)
    expect(() =>
      rejectImageMetadata("image/jpeg", jpegWithExif.buffer),
    ).toThrow()
    expect(() => rejectImageMetadata("image/png", pngWithText.buffer)).toThrow()
    expect(sanitizeUploadedImage("image/png", bytes.buffer).byteLength).toBe(
      bytes.byteLength,
    )
  })

  it("drops trailing metadata bytes after PNG IEND without failing real camera uploads", () => {
    const withTrailing = new Uint8Array(bytes.length + 6)
    withTrailing.set(bytes)
    withTrailing.set([1, 2, 3, 4, 5, 6], bytes.length)
    expect(sanitizeUploadedImage("image/png", withTrailing.buffer)).toEqual(
      bytes,
    )
  })
})
