import { sendPaginatedResponse, sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import type * as routes from "./community.routes"
import * as service from "./community.service"

const DONE = { done: true as const }

export const getPosts = catchAsyncWithDb<typeof routes.listPostsRoute>(
  async (c) => {
    const result = await service.listPosts(
      c.get("db")!,
      c.get("user")?.id ?? null,
      c.req.valid("query"),
    )
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "পোস্ট পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  },
)

export const postPost = catchAsyncWithDb<typeof routes.createPostRoute>(
  async (c) =>
    sendResponse(c, {
      statusCode: 201,
      message: "আপনার পোস্ট প্রকাশিত হয়েছে।",
      data: await service.createPost(
        c.get("db")!,
        c.get("user")!.id,
        c.req.valid("json"),
      ),
    }),
)

export const getOnePost = catchAsyncWithDb<typeof routes.getPostRoute>(
  async (c) =>
    sendResponse(c, {
      statusCode: 200,
      message: "পোস্ট পাওয়া গেছে।",
      data: await service.getPost(
        c.get("db")!,
        c.get("user")?.id ?? null,
        c.req.valid("param").id,
      ),
    }),
)

export const deletePost = catchAsyncWithDb<typeof routes.removePostRoute>(
  async (c) => {
    await service.removePost(
      c.get("db")!,
      c.get("user")!.id,
      c.req.valid("param").id,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "পোস্টটি মুছে ফেলা হয়েছে।",
      data: DONE,
    })
  },
)

export const postResolve = catchAsyncWithDb<typeof routes.resolvePostRoute>(
  async (c) =>
    sendResponse(c, {
      statusCode: 200,
      message: "পোস্টটি মিটে গেছে বলে জানানো হলো।",
      data: await service.resolvePost(
        c.get("db")!,
        c.get("user")!.id,
        c.req.valid("param").id,
      ),
    }),
)

export const putHelpful = catchAsyncWithDb<typeof routes.helpfulRoute>(
  async (c) =>
    sendResponse(c, {
      statusCode: 200,
      message: "ধন্যবাদ।",
      data: await service.setHelpful(
        c.get("db")!,
        c.get("user")!.id,
        c.req.valid("param").id,
        c.req.valid("json").helpful,
      ),
    }),
)

export const getComments = catchAsyncWithDb<typeof routes.listCommentsRoute>(
  async (c) =>
    sendResponse(c, {
      statusCode: 200,
      message: "মন্তব্য পাওয়া গেছে।",
      data: await service.listComments(
        c.get("db")!,
        c.get("user")?.id ?? null,
        c.req.valid("param").id,
      ),
    }),
)

export const postComment = catchAsyncWithDb<typeof routes.addCommentRoute>(
  async (c) =>
    sendResponse(c, {
      statusCode: 201,
      message: "মন্তব্য যোগ হয়েছে।",
      data: await service.addComment(
        c.get("db")!,
        c.get("user")!.id,
        c.req.valid("param").id,
        c.req.valid("json").body,
      ),
    }),
)

export const deleteComment = catchAsyncWithDb<typeof routes.removeCommentRoute>(
  async (c) => {
    await service.removeComment(
      c.get("db")!,
      c.get("user")!.id,
      c.req.valid("param").id,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "মন্তব্যটি মুছে ফেলা হয়েছে।",
      data: DONE,
    })
  },
)

export const postReport = catchAsyncWithDb<typeof routes.reportRoute>(
  async (c) => {
    await service.reportContent(
      c.get("db")!,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "জানানোর জন্য ধন্যবাদ। আমরা দেখছি।",
      data: DONE,
    })
  },
)
