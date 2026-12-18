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

