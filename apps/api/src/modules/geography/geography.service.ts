import { asc } from "drizzle-orm"

import type { Database } from "../../db"
import { upazilas } from "../../db/schema"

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
