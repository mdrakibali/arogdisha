import type { z } from "zod"

import type {
  ContributeCategorySchema,
  MedicalTestCatalogItemSchema,
  PaginationMetaSchema,
  PublicationStatusSchema,
  PublishedReviewItemSchema,
  SpecialtyItemSchema,
  VerificationStatusSchema,
} from "../validators/common.validator"

export type VerificationStatus = z.infer<typeof VerificationStatusSchema>
export type PublicationStatus = z.infer<typeof PublicationStatusSchema>
export type ContributeCategory = z.infer<typeof ContributeCategorySchema>
export type PaginationMeta = z.infer<typeof PaginationMetaSchema>
export type SpecialtyItem = z.infer<typeof SpecialtyItemSchema>
export type MedicalTestCatalogItem = z.infer<
  typeof MedicalTestCatalogItemSchema
>
export type PublishedReviewItem = z.infer<typeof PublishedReviewItemSchema>

