import { z } from "zod"

import { ACCOUNT_STATUSES, USER_ROLES } from "../constants/auth.constant"
import { DEFAULT_PAGE_SIZE } from "../constants/pagination.constant"
import { optionalText, requiredText } from "./admin-text.validator"
import {
  ContributeCategorySchema,
  VerificationStatusSchema,
} from "./common.validator"
import { ThakurgaonUpazilaSlugSchema } from "./facility.validator"

export const AdminAuditEventItemSchema = z
  .object({
    id: z.string().min(1),
    actorUserId: z.string().nullable(),
    actorName: z.string().nullable().optional(),
    actorRole: z.enum(USER_ROLES).nullable().optional(),
    action: z.string().min(1),
    entityType: z.string().min(1),
    entityId: z.string().nullable(),
    createdAt: z.iso.datetime(),
  })
  .strict()

export const AdminAuditEventsQuerySchema = z
  .object({
    actorUserId: z.string().trim().max(128).optional(),
    action: z.string().trim().max(128).optional(),
    entityType: z.string().trim().max(128).optional(),
    entityId: z.string().trim().max(128).optional(),
    q: z.string().trim().max(128).optional(),
    from: z.iso.datetime({ offset: true }).optional(),
    to: z.iso.datetime({ offset: true }).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(DEFAULT_PAGE_SIZE),
  })
  .refine(
    ({ from, to }) => !from || !to || Date.parse(from) < Date.parse(to),
    "Invalid date range",
  )

export const AdminDashboardSummarySchema = z
  .object({
    scope: z.enum(["GLOBAL", "MODERATION", "VERIFICATION"]).optional(),
    pendingVerification: z.number().int().nonnegative().optional(),
    counts: z.object({
      doctors: z.number().int().nonnegative(),
      publishedDoctors: z.number().int().nonnegative(),
      facilities: z.number().int().nonnegative(),
      publishedClinics: z.number().int().nonnegative(),
      bloodBanks: z.number().int().nonnegative(),
      pharmacies: z.number().int().nonnegative(),
      ambulances: z.number().int().nonnegative(),
      medicalTests: z.number().int().nonnegative(),
      pendingReviews: z.number().int().nonnegative(),
      pendingContributions: z.number().int().nonnegative(),
      pendingCommunity: z.number().int().nonnegative(),
      verifiedFacilities: z.number().int().nonnegative(),
      unverifiedFacilities: z.number().int().nonnegative(),
    }),
    recentAuditEvents: z.array(AdminAuditEventItemSchema),
  })
  .strict()

const sourceUrlMessage = "https দিয়ে শুরু হওয়া পুরো লিংক দিন। না থাকলে খালি রাখুন।"

export const AdminSourceInputSchema = z
  .object({
    sourceType: z.enum([
      "DGHS_REGISTRY",
      "DGDA_MRP",
      "PROVIDER_RATE_CARD",
      "FIELD_VERIFICATION",
      "OFFICIAL_WEBSITE",
    ]),
    name: requiredText(160, "উৎসের নাম লিখুন।"),
    sourceUrl: z
      .url(sourceUrlMessage)
      .refine((v) => /^https?:\/\//i.test(v), sourceUrlMessage)
      .nullable()
      .optional(),
    notes: optionalText(500).optional(),
  })
  .strict()

export const AdminVerificationInputSchema = z
  .object({
    entityType: z.enum([
      "doctor",
      "facility",
      "ambulance",
      "test_price",
      "emergency_contact",
      "doctor_chamber",
      "hospital_fee",
      "blood_bank_service",
    ]),
    entityId: z.uuid(),
    verificationStatus: VerificationStatusSchema,
    sourceId: z.uuid().nullable().optional(),
    reason: requiredText(400, "সিদ্ধান্তের কারণ লিখুন।", 3),
    expectedVersion: z.number().int().positive().optional(),
  })
  .strict()

export const AdminVerificationResultSchema = AdminVerificationInputSchema.pick({
  entityType: true,
  entityId: true,
  verificationStatus: true,
})

export const AdminVerificationQueueQuerySchema = z.strictObject({
  q: z.string().trim().max(120).optional(),
  entityType: AdminVerificationInputSchema.shape.entityType.optional(),
  verificationStatus: VerificationStatusSchema.optional(),
  upazila: ThakurgaonUpazilaSlugSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(DEFAULT_PAGE_SIZE),
})

export const AdminVerificationQueueItemSchema =
  AdminVerificationResultSchema.extend({
    name: z.string(),
    version: z.number().int().positive(),
    upazila: ThakurgaonUpazilaSlugSchema.nullable(),
    sourceId: z.uuid().nullable(),
    sourceName: z.string().nullable(),
    contactPhone: z.string().nullable().optional(),
    registryCode: z.string().nullable().optional(),
    lastVerifiedAt: z.iso.datetime().nullable(),
  }).strict()

export const AdminVerificationHistoryItemSchema = z.strictObject({
  id: z.uuid(),
  verificationStatus: VerificationStatusSchema,
  reason: z.string(),
  createdAt: z.iso.datetime(),
})

export const AdminSourceItemSchema = AdminSourceInputSchema.pick({
  sourceType: true,
})
  .extend({
    id: z.uuid(),
    name: z.string(),
    sourceUrl: z.string().nullable(),
    notes: z.string().nullable(),
    createdAt: z.iso.datetime(),
  })
  .strict()

export const AdminModerationReasonSchema = z
  .object({
    reason: requiredText(400, "সিদ্ধান্তের কারণ লিখুন।", 3),
    expectedVersion: z.coerce.number().int().positive().optional(),
  })
  .strict()

export const AdminUserSummarySchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    email: z.string().email(),
    contributionsCount: z.number().int().nonnegative().optional(),
    role: z.enum(USER_ROLES),
    status: z.enum(ACCOUNT_STATUSES),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .strict()

export const AdminUserStatusUpdateSchema = z
  .object({
    status: z.enum(ACCOUNT_STATUSES),
    reason: requiredText(300, "পরিবর্তনের কারণ লিখুন।", 3),
  })
  .strict()

export const AdminUserRoleUpdateSchema = z
  .object({
    role: z.enum(USER_ROLES),
    reason: requiredText(300, "পরিবর্তনের কারণ লিখুন।", 3),
  })
  .strict()

export const AdminRoleDelegationInputSchema = z
  .object({
    userId: z.string().min(1),
    delegatedRole: z
      .enum(["TRUSTED_CONTRIBUTOR", "VERIFIER", "MODERATOR"])
      .default("VERIFIER"),
    upazilaSlug: ThakurgaonUpazilaSlugSchema.nullable().optional(),
    category: ContributeCategorySchema.nullable().optional(),
    expiresAt: z.iso.datetime().nullable().optional(),
  })
  .strict()
  .refine(
    (input) =>
      input.delegatedRole !== "MODERATOR" ||
      input.upazilaSlug ||
      input.category,
    {
      message: "মডারেটর ডেলিগেশনের জন্য উপজেলা অথবা বিভাগ নির্বাচন করুন।",
      path: ["category"],
    },
  )

const AdminDelegationDtoFields = z.object({
  id: z.uuid(),
  userId: z.string().min(1),
  upazilaId: z.uuid().nullable(),
  delegatedRole: z.enum(USER_ROLES),
  categoryScope: z.string().nullable(),
  isActive: z.boolean(),
  expiresAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
})

export const AdminDelegationDtoSchema = AdminDelegationDtoFields.strict()

export const AdminDelegationListItemSchema = AdminDelegationDtoFields.extend({
  userName: z.string(),
  upazilaSlug: z.string().nullable(),
  upazilaName: z.string().nullable(),
}).strict()

export const AdminFileUploadResponseSchema = z
  .object({
    id: z.string().min(1),
    objectKey: z.string().min(1),
    originalName: z.string().min(1),
    mimeType: z.string().min(1),
    sizeBytes: z.number().int().positive(),
    purpose: z.string().min(1),
    createdAt: z.iso.datetime(),
  })
  .strict()
