import { and, eq } from "drizzle-orm"

import type { Database } from "../../../db"
import { files, informationSources, upazilas } from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"

/** Rejects (400) a non-null source id that does not reference an information source. */
export async function assertSourceExists(
  db: Pick<Database, "select">,
  sourceId: string | null | undefined,
) {
  if (!sourceId) return
  const [source] = await db
    .select({ id: informationSources.id })
    .from(informationSources)
    .where(eq(informationSources.id, sourceId))
    .limit(1)
  if (!source) throw ApiError.badRequest("অবৈধ তথ্যসূত্র।")
}

export async function findUpazilaId(
  db: Pick<Database, "select">,
  slug: string,
): Promise<string> {
  const [upazila] = await db
    .select({ id: upazilas.id })
    .from(upazilas)
    .where(eq(upazilas.slug, slug))
    .limit(1)
  if (!upazila) throw ApiError.badRequest("অবৈধ উপজেলা।")
  return upazila.id
}

export async function assertDirectoryImage(
  db: Pick<Database, "select">,
  id: string | null | undefined,
  purpose: "DOCTOR_PHOTO" | "FACILITY_PHOTO",
) {
  if (!id) return
  const [file] = await db
    .select({ id: files.id })
    .from(files)
    .where(and(eq(files.id, id), eq(files.purpose, purpose)))
    .limit(1)
    .for("share")
  if (!file) throw ApiError.badRequest("এই রেকর্ডের জন্য ছবিটি গ্রহণযোগ্য নয়।")
}
