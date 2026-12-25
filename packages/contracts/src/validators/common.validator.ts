import { z } from "zod"

export const VerificationStatusSchema = z.enum([
  "PENDING",
  "VERIFIED",
  "NEEDS_REVERIFICATION",
  "REJECTED",
])

export const PublicationStatusSchema = z.enum([
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
])

export const ContributeCategorySchema = z.enum([
  "doctor",
  "clinic",
  "blood_bank",
  "pharmacy",
  "ambulance",
  "correction",
])

export const PaginationMetaSchema = z
  .object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    total: z.number().int().nonnegative(),
    totalPages: z.number().int().positive(),
    hasMore: z.boolean(),
  })
  .strict()

export const SpecialtyItemSchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().min(1),
    name: z.string().min(1),
    iconName: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
  })
  .strict()

export const MedicalTestCatalogItemSchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().min(1),
    category: z.enum(["blood", "imaging", "other"]),
    name: z.string().min(1),
    shortName: z.string().nullable().optional(),
    /**
     * National rate for government hospitals, with the document that states
     * it. It is a reference, never the price of a listed facility.
     */
    governmentRateBdt: z.string().nullable(),
    governmentRateSourceName: z.string().nullable(),
    governmentRateSourceUrl: z.string().nullable(),
  })
  .strict()

export const PublishedReviewItemSchema = z
  .object({
    id: z.string().min(1),
    authorName: z.string().min(1),
    rating: z.number().int().min(1).max(5),
    visitContext: z.string().nullable().optional(),
    comment: z.string().min(1),
    publishedAt: z.iso.datetime(),
  })
  .strict()

const GOOGLE_MAPS_HOSTS = new Set([
  "www.google.com",
  "google.com",
  "maps.google.com",
  "maps.app.goo.gl",
  "goo.gl",
])

/**
 * External Google Maps link only (BR-033: no embedded map, distance or ETA).
 * Rejects plain http, credentials in the URL, and any non-Google host.
 */
export function isGoogleMapsUrl(value: string): boolean {
  const url = URL.parse(value)
  if (!url || url.protocol !== "https:" || url.username || url.password) {
    return false
  }
  if (!GOOGLE_MAPS_HOSTS.has(url.hostname)) return false
  if (url.hostname === "maps.app.goo.gl" || url.hostname === "maps.google.com")
    return true
  return url.pathname.startsWith("/maps")
}

export const GoogleMapsUrlSchema = z
  .url()
  .max(500)
  .refine(isGoogleMapsUrl, { error: "বৈধ গুগল ম্যাপস লিংক দিন (https)।" })
