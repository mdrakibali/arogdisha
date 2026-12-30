import type { z } from "zod"

import type {
  AssistantGuideSchema,
  AssistantMatchSchema,
  AssistantQuestionSchema,
  AssistantTopicSchema,
} from "../validators/assistant.validator"
import type {
  BloodDonorInputSchema,
  BloodDonorQuerySchema,
  MyBloodDonorSchema,
  PublicBloodDonorSchema,
} from "../validators/blood-donor.validator"
import type {
  AdminCommunityDecisionSchema,
  AdminCommunityItemSchema,
  AdminCommunityQuerySchema,
  CommunityPostInputSchema,
  CommunityPostQuerySchema,
  CommunityPostSchema,
  CommunityReportInputSchema,
  CommunityStatusSchema,
  PostCommentInputSchema,
  PostCommentSchema,
  PostKindSchema,
} from "../validators/community-post.validator"
import type {
  NotificationCountSchema,
  NotificationItemSchema,
  NotificationQuerySchema,
  SavedEntityTypeSchema,
  SavedItemInputSchema,
  SavedItemSchema,
} from "../validators/saved-item.validator"

export type BloodDonorInput = z.infer<typeof BloodDonorInputSchema>
export type BloodDonorQuery = z.infer<typeof BloodDonorQuerySchema>
export type MyBloodDonor = z.infer<typeof MyBloodDonorSchema>
export type PublicBloodDonor = z.infer<typeof PublicBloodDonorSchema>

export type PostKind = z.infer<typeof PostKindSchema>
export type CommunityStatus = z.infer<typeof CommunityStatusSchema>
export type CommunityPost = z.infer<typeof CommunityPostSchema>
export type CommunityPostInput = z.infer<typeof CommunityPostInputSchema>
export type CommunityPostQuery = z.infer<typeof CommunityPostQuerySchema>
export type PostComment = z.infer<typeof PostCommentSchema>
export type PostCommentInput = z.infer<typeof PostCommentInputSchema>
export type CommunityReportInput = z.infer<typeof CommunityReportInputSchema>
export type AdminCommunityItem = z.infer<typeof AdminCommunityItemSchema>
export type AdminCommunityQuery = z.infer<typeof AdminCommunityQuerySchema>
export type AdminCommunityDecision = z.infer<
  typeof AdminCommunityDecisionSchema
>

export type SavedEntityType = z.infer<typeof SavedEntityTypeSchema>
export type SavedItem = z.infer<typeof SavedItemSchema>
export type SavedItemInput = z.infer<typeof SavedItemInputSchema>
export type NotificationItem = z.infer<typeof NotificationItemSchema>
export type NotificationCount = z.infer<typeof NotificationCountSchema>
export type NotificationQuery = z.infer<typeof NotificationQuerySchema>

export type AssistantGuide = z.infer<typeof AssistantGuideSchema>
export type AssistantMatch = z.infer<typeof AssistantMatchSchema>
export type AssistantTopic = z.infer<typeof AssistantTopicSchema>
export type AssistantQuestion = z.infer<typeof AssistantQuestionSchema>
