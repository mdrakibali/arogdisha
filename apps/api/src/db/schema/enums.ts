import { pgEnum } from "drizzle-orm/pg-core"

export const userRoleEnum = pgEnum("user_role", [
  "USER",
  "TRUSTED_CONTRIBUTOR",
  "VERIFIER",
  "MODERATOR",
  "ADMIN",
])

export const accountStatusEnum = pgEnum("account_status", [
  "ACTIVE",
  "SUSPENDED",
])

export const facilityTypeEnum = pgEnum("facility_type", [
  "hospital",
  "clinic_diagnostic",
  "blood_bank",
  "pharmacy",
])

export const publicationStatusEnum = pgEnum("publication_status", [
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
])

export const verificationStatusEnum = pgEnum("verification_status", [
  "PENDING",
  "VERIFIED",
  "NEEDS_REVERIFICATION",
  "REJECTED",
])

export const sourceTypeEnum = pgEnum("source_type", [
  "DGHS_REGISTRY",
  "DGDA_MRP",
  "PROVIDER_RATE_CARD",
  "FIELD_VERIFICATION",
  "OFFICIAL_WEBSITE",
])

export const weekdayEnum = pgEnum("weekday", [
  "SAT",
  "SUN",
  "MON",
  "TUE",
  "WED",
  "THU",
  "FRI",
])

export const testCategoryEnum = pgEnum("test_category", [
  "blood",
  "imaging",
  "other",
])

export const contributeCategoryEnum = pgEnum("contribute_category", [
  "doctor",
  "clinic",
  "blood_bank",
  "pharmacy",
  "ambulance",
  "correction",
])

export const contributionStatusEnum = pgEnum("contribution_status", [
  "DRAFT",
  "PENDING",
  "NEEDS_REVISION",
  "APPROVED",
  "REJECTED",
  "WITHDRAWN",
])

export const reviewTargetEnum = pgEnum("review_target", [
  "doctor",
  "clinic_diagnostic",
  "blood_bank",
])

export const reviewStatusEnum = pgEnum("review_status", [
  "PENDING",
  "APPROVED",
  "REJECTED",
])

export const bloodGroupEnum = pgEnum("blood_group", [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
])

export const savedEntityEnum = pgEnum("saved_entity", [
  "doctor",
  "hospital",
  "clinic_diagnostic",
  "blood_bank",
  "pharmacy",
])

export const postKindEnum = pgEnum("post_kind", ["QUESTION", "BLOOD", "NOTICE"])

export const communityStatusEnum = pgEnum("community_status", [
  "VISIBLE",
  "PENDING",
  "HIDDEN",
])

export const communityTargetEnum = pgEnum("community_target", [
  "post",
  "comment",
])

export const reportReasonEnum = pgEnum("report_reason", [
  "BROKER",
  "WRONG",
  "ABUSE",
  "PRIVATE",
])
