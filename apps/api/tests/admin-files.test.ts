import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  deleteAdminFile,
  uploadAdminFile,
} from "../src/modules/admin/files/admin-files.service"
import { deleteR2Object, putR2Object } from "../src/utils/r2"
import { databaseFixture } from "./helpers/pg-fixture"

vi.mock("../src/utils/r2", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/utils/r2")>()),
  putR2Object: vi.fn(),
  deleteR2Object: vi.fn(),
}))

const fileId = "00000000-0000-4000-8000-000000000001"
const actorId = "fixture-admin"
const bytes = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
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

  it("rolls back file metadata and audit writes if object deletion fails", async () => {
    const { db, queries } = databaseFixture([], [["fixture-key"]], [])
    vi.mocked(deleteR2Object).mockRejectedValueOnce(
      new Error("Synthetic storage failure"),
    )
    await expect(deleteAdminFile(db, {}, actorId, fileId)).rejects.toThrow(
      "Synthetic storage failure",
    )
    expect(queries[1]?.query).toMatch(/^delete from "files"/)
    expect(queries[2]?.query).toMatch(/^insert into "audit_events"/)
    expect(queries.at(-1)?.query).toBe("rollback")
  })
})
