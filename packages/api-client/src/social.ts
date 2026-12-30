import {
  AssistantGuideSchema,
  type AssistantQuestion,
  BloodDonorContactSchema,
  type BloodDonorInput,
  type BloodDonorQuery,
  type CommunityPostInput,
  type CommunityPostQuery,
  CommunityPostSchema,
  type CommunityReportInput,
  MyBloodDonorSchema,
  NotificationCountSchema,
  NotificationItemSchema,
  type NotificationQuery,
  PostCommentSchema,
  PublicBloodDonorSchema,
  type SavedEntityType,
  type SavedItemInput,
  SavedItemSchema,
} from "@arogdisha/contracts"
import { z } from "zod"

import { createApiClient, type ApiClientConfig } from "./client"
import { envelopeOf, paginatedEnvelopeOf } from "./envelope"

const post = envelopeOf(CommunityPostSchema)
const comments = envelopeOf(z.array(PostCommentSchema))
const done = envelopeOf(z.object({ done: z.literal(true) }))
const donor = envelopeOf(MyBloodDonorSchema.nullable())
const saved = envelopeOf(z.array(SavedItemSchema))
const notificationCount = envelopeOf(NotificationCountSchema)

function withQuery(
  path: string,
  params: Record<string, string | number | undefined>,
) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params))
    if (value !== undefined) query.set(key, String(value))
  return query.size ? `${path}?${query}` : path
}

/** Donors, community posts, saved items, notifications and the assistant. */
export function createSocialClient(config: ApiClientConfig) {
  const { request } = createApiClient(config)
  const posts = "/api/v1/community/posts"
  const donors = "/api/v1/blood-donors"
  const notifications = "/api/v1/me/notifications"

  return {
    deleteAccount: () => request("/api/v1/me", done, { method: "DELETE" }),

    listPosts: (query: Partial<CommunityPostQuery> = {}) =>
      request(
        withQuery(posts, query),
        paginatedEnvelopeOf(CommunityPostSchema),
      ),
    getPost: (id: string) => request(`${posts}/${id}`, post),
    createPost: (body: CommunityPostInput) =>
      request(posts, post, { method: "POST", body }),
    removePost: (id: string) =>
      request(`${posts}/${id}`, done, { method: "DELETE" }),
    resolvePost: (id: string) =>
      request(`${posts}/${id}/resolve`, post, { method: "POST" }),
    setHelpful: (id: string, helpful: boolean) =>
      request(`${posts}/${id}/helpful`, post, {
        method: "PUT",
        body: { helpful },
      }),
    listComments: (postId: string) =>
      request(`${posts}/${postId}/comments`, comments),
    addComment: (postId: string, body: string) =>
      request(`${posts}/${postId}/comments`, comments, {
        method: "POST",
        body: { body },
      }),
    removeComment: (id: string) =>
      request(`/api/v1/community/comments/${id}`, done, { method: "DELETE" }),
    report: (body: CommunityReportInput) =>
      request("/api/v1/community/reports", done, { method: "POST", body }),

    listDonors: (query: Partial<BloodDonorQuery> = {}) =>
      request(
        withQuery(donors, query),
        paginatedEnvelopeOf(PublicBloodDonorSchema),
      ),
    getMyDonorProfile: () => request(`${donors}/me`, donor),
    saveMyDonorProfile: (body: BloodDonorInput) =>
      request(`${donors}/me`, donor, { method: "PUT", body }),
    removeMyDonorProfile: () =>
      request(`${donors}/me`, donor, { method: "DELETE" }),
    openDonorContact: (id: string) =>
      request(`${donors}/${id}/contact`, envelopeOf(BloodDonorContactSchema), {
        method: "POST",
      }),

    listSaved: () => request("/api/v1/me/saved", saved),
    save: (body: SavedItemInput) =>
      request("/api/v1/me/saved", saved, { method: "PUT", body }),
    unsave: (entityType: SavedEntityType, id: string) =>
      request(`/api/v1/me/saved/${entityType}/${id}`, saved, {
        method: "DELETE",
      }),

    countNotifications: () =>
      request(`${notifications}/unread-count`, notificationCount),
    listNotifications: (query: Partial<NotificationQuery> = {}) =>
      request(
        withQuery(notifications, query),
        paginatedEnvelopeOf(NotificationItemSchema),
      ),
    markNotificationsRead: () =>
      request(`${notifications}/read`, notificationCount, {
        method: "POST",
      }),

    askAssistant: (body: AssistantQuestion) =>
      request("/api/v1/assistant/guide", envelopeOf(AssistantGuideSchema), {
        method: "POST",
        body,
      }),
  }
}
