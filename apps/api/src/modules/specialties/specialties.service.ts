import { asc, isNull } from "drizzle-orm"

import type { Database } from "../../db"
import { specialties } from "../../db/schema"

export async function listSpecialties(db: Database) {
  return db
    .select({
      id: specialties.id,
      slug: specialties.slug,
      name: specialties.name,
      iconName: specialties.iconName,
      description: specialties.description,
    })
    .from(specialties)
    .where(isNull(specialties.archivedAt))
    .orderBy(asc(specialties.name))
}
