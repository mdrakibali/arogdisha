import {
  ContributeCategorySchema,
  ContributionStatusSchema,
  DEFAULT_PAGE_SIZE,
} from "@arogdisha/contracts"
import { z } from "zod"

import { ApiError } from "../../utils/apiError"

export const MyContributionsQuerySchema = z.object({
  status: ContributionStatusSchema.optional(),
  category: ContributeCategorySchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(DEFAULT_PAGE_SIZE),
})

export type MyContributionsQuery = z.infer<typeof MyContributionsQuerySchema>

const PROTECTED_KEYS = new Set([
  "id",
  "role",
  "status",
  "publicationStatus",
  "verificationStatus",
  "deletedAt",
  "deletedBy",
  "submittedByUserId",
  "authorUserId",
  "moderatorUserId",
  "version",
])

const ALLOWED_CONTRIBUTION_FIELDS = new Set([
  "name",
  "fullName",
  "degrees",
  "workplace",
  "bmdcRegistration",
  "specialties",
  "upazilaSlug",
  "address",
  "googleMapsUrl",
  "phonePrimary",
  "phoneSecondary",
  "serialPhone",
  "email",
  "overview",
  "openingHours",
  "dghsCode",
  "licenseNo",
  "chamberName",
  "visitFeeBdt",
  "scheduleNote",
  "vehicleType",
  "coverageArea",
  "publishedFareBdt",
  "testSlug",
  "priceBdt",
  "serviceName",
  "serviceFeeBdt",
  "title",
  "phone",
  "explanation",
])

export function assertSafeProposedPayload(
  payload: Record<string, unknown>,
): void {
  for (const key of Object.keys(payload)) {
    if (PROTECTED_KEYS.has(key) || !ALLOWED_CONTRIBUTION_FIELDS.has(key)) {
      throw ApiError.badRequest(
        `প্রস্তাবিত তথ্যে অনুমোদিত নয় এমন ফিল্ড (${key}) রয়েছে।`,
      )
    }
  }
}
