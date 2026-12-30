import { asc, eq } from "drizzle-orm"

import type { Database } from "../../db"
import { upazilas } from "../../db/schema"
import { ApiError } from "../../utils/apiError"

export async function listThakurgaonUpazilas(db: Database) {
  return db
    .select({
      id: upazilas.id,
      slug: upazilas.slug,
      name: upazilas.name,
      district: upazilas.district,
    })
    .from(upazilas)
    .orderBy(asc(upazilas.name))
}

export async function findUpazilaId(
  db: Pick<Database, "select">,
  slug: string,
): Promise<string> {
  const [row] = await db
    .select({ id: upazilas.id })
    .from(upazilas)
    .where(eq(upazilas.slug, slug))
  if (!row) throw ApiError.badRequest("উপজেলাটি সঠিক নয়।")
  return row.id
}
