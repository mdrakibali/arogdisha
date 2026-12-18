import { asc } from "drizzle-orm"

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
    .orderBy(asc(specialties.name))
}
