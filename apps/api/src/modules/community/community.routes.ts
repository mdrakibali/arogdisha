import {
  CommunityPostInputSchema,
  CommunityPostQuerySchema,
  CommunityPostSchema,
  CommunityReportInputSchema,
  PostCommentInputSchema,
  PostCommentSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { sessionSecurity } from "../../lib/auth/auth.config"
import { optionalAuth, requireAuth } from "../../middleware/authentication"
import { limitSocialWrites } from "../../middleware/community-write-limit"
import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
} from "../../utils/apiResponse"
import { uuidParamSchema } from "../../validators/common.validator"
import * as controller from "./community.controller"

const tags = ["Community"]
const errors = {
  400: createErrorResponseSchema("ভুল তথ্য প্রদান করা হয়েছে।"),
  401: createErrorResponseSchema("লগইন প্রয়োজন।"),
  404: createErrorResponseSchema("লেখাটি খুঁজে পাওয়া যায়নি।"),
  429: createErrorResponseSchema("অতিরিক্ত অনুরোধ পাঠানো হয়েছে।"),
}
const post = createApiResponseSchema(CommunityPostSchema, "পোস্ট")
const comments = createApiResponseSchema(z.array(PostCommentSchema), "মন্তব্য")
const done = createApiResponseSchema(
  z.object({ done: z.literal(true) }),
  "সম্পন্ন হয়েছে",
)
const json = <T extends z.ZodTypeAny>(schema: T) => ({
  required: true,
  content: { "application/json": { schema } },
})

export const listPostsRoute = createRoute({
  method: "get",
  path: "/posts",
  operationId: "listCommunityPosts",
  tags,
  summary: "List visible community posts, newest first",
  middleware: [optionalAuth] as const,
  request: { query: CommunityPostQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(CommunityPostSchema, "পোস্টের তালিকা"),
  },
})

export const createPostRoute = createRoute({
  method: "post",
  path: "/posts",
  operationId: "createCommunityPost",
  security: sessionSecurity,
  tags,
  summary: "Publish a question, a notice or a blood request",
  middleware: [requireAuth, limitSocialWrites] as const,
  request: { body: json(CommunityPostInputSchema) },
  responses: { ...errors, 201: post },
})

export const getPostRoute = createRoute({
  method: "get",
  path: "/posts/{id}",
  operationId: "getCommunityPost",
  tags,
  summary: "Get one community post",
  middleware: [optionalAuth] as const,
  request: { params: uuidParamSchema },
  responses: { 200: post, 404: errors[404] },
})

export const removePostRoute = createRoute({
  method: "delete",
  path: "/posts/{id}",
  operationId: "removeCommunityPost",
  security: sessionSecurity,
  tags,
  summary: "Delete an own post with its comments",
  middleware: [requireAuth, limitSocialWrites] as const,
  request: { params: uuidParamSchema },
  responses: { ...errors, 200: done },
})

export const resolvePostRoute = createRoute({
  method: "post",
  path: "/posts/{id}/resolve",
  operationId: "resolveCommunityPost",
  security: sessionSecurity,
  tags,
  summary: "Mark an own post as settled, which hides its phone number",
  middleware: [requireAuth, limitSocialWrites] as const,
  request: { params: uuidParamSchema },
  responses: { ...errors, 200: post },
})

export const helpfulRoute = createRoute({
  method: "put",
  path: "/posts/{id}/helpful",
  operationId: "setCommunityPostHelpful",
  security: sessionSecurity,
  tags,
  summary: "Mark a post as helpful, or take the mark back",
  middleware: [requireAuth, limitSocialWrites] as const,
  request: {
    params: uuidParamSchema,
    body: json(z.object({ helpful: z.boolean() }).strict()),
  },
  responses: { ...errors, 200: post },
})

export const listCommentsRoute = createRoute({
  method: "get",
  path: "/posts/{id}/comments",
  operationId: "listCommunityComments",
  tags,
  summary: "List the visible comments of a post, oldest first",
  middleware: [optionalAuth] as const,
  request: { params: uuidParamSchema },
  responses: { 200: comments, 404: errors[404] },
})

export const addCommentRoute = createRoute({
  method: "post",
  path: "/posts/{id}/comments",
  operationId: "addCommunityComment",
  security: sessionSecurity,
  tags,
  summary: "Comment on a post and tell its author",
  middleware: [requireAuth, limitSocialWrites] as const,
  request: { params: uuidParamSchema, body: json(PostCommentInputSchema) },
  responses: { ...errors, 201: comments },
})

export const removeCommentRoute = createRoute({
  method: "delete",
  path: "/comments/{id}",
  operationId: "removeCommunityComment",
  security: sessionSecurity,
  tags,
  summary: "Delete an own comment",
  middleware: [requireAuth, limitSocialWrites] as const,
  request: { params: uuidParamSchema },
  responses: { ...errors, 200: done },
})

export const reportRoute = createRoute({
  method: "post",
  path: "/reports",
  operationId: "reportCommunityContent",
  security: sessionSecurity,
  tags,
  summary: "Report a post or comment. Three people hide it until review.",
  middleware: [requireAuth, limitSocialWrites] as const,
  request: { body: json(CommunityReportInputSchema) },
  responses: { ...errors, 200: done },
})

const communityRouter = new OpenAPIHono<AppContext>({ defaultHook })
communityRouter.openapi(listPostsRoute, controller.getPosts)
communityRouter.openapi(createPostRoute, controller.postPost)
communityRouter.openapi(getPostRoute, controller.getOnePost)
communityRouter.openapi(removePostRoute, controller.deletePost)
communityRouter.openapi(resolvePostRoute, controller.postResolve)
communityRouter.openapi(helpfulRoute, controller.putHelpful)
communityRouter.openapi(listCommentsRoute, controller.getComments)
communityRouter.openapi(addCommentRoute, controller.postComment)
communityRouter.openapi(removeCommentRoute, controller.deleteComment)
communityRouter.openapi(reportRoute, controller.postReport)

export default communityRouter
