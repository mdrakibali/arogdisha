import type { AdminFacilityUpdate } from "@arogdisha/contracts"
import { eq } from "drizzle-orm"

import type { Database } from "../../../db"
import { locations } from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"

export async function resolveFacilityLocation(
  tx: Pick<Database, "select" | "insert">,
  existing: { upazilaId: string; locationId: string | null },
  upazilaId: string,
  input: Pick<AdminFacilityUpdate, "address" | "googleMapsUrl">,
) {
  if (input.address === null) {
    if (input.googleMapsUrl)
      throw ApiError.badRequest("মানচিত্রের লিংকের সাথে ঠিকানা প্রদান করুন।")
    return null
  }
  if (
    upazilaId !== existing.upazilaId ||
    input.address !== undefined ||
    input.googleMapsUrl !== undefined
  ) {
    const [currentLocation] = existing.locationId
      ? await tx
          .select()
          .from(locations)
          .where(eq(locations.id, existing.locationId))
      : []
    const address = input.address ?? currentLocation?.address
    if (!address && input.googleMapsUrl) {
      throw ApiError.badRequest("মানচিত্রের লিংকের সাথে ঠিকানা প্রদান করুন।")
    }
    if (address) {
      const keepCoordinates =
        (input.address === undefined ||
          input.address === currentLocation?.address) &&
        upazilaId === existing.upazilaId
      const [replacement] = await tx
        .insert(locations)
        .values({
          upazilaId,
          address,
          latitude: keepCoordinates ? currentLocation?.latitude : null,
          longitude: keepCoordinates ? currentLocation?.longitude : null,
          googleMapsUrl:
            input.googleMapsUrl !== undefined
              ? input.googleMapsUrl
              : keepCoordinates
                ? currentLocation?.googleMapsUrl
                : null,
        })
        .returning({ id: locations.id })
      if (!replacement) throw ApiError.internal("ঠিকানা সংরক্ষণ করা যায়নি।")
      return replacement.id
    }
  }

  return existing.locationId
}
