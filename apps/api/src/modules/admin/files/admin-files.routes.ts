import { AdminFileUploadResponseSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"
import { createMiddleware } from "hono/factory"

import { sessionSecurity } from "../../../lib/auth/auth.config"
import {
  hasPermission,
  requirePermission,
} from "../../../middleware/authorization"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  sendResponse,
} from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import { ApiError } from "../../../utils/apiError"
import { MAX_R2_UPLOAD_BYTES } from "../../../utils/r2"
import { uuidParamSchema } from "../../../validators/common.validator"
import { loadPrivateMedia, mediaEtag } from "../../media/media.service"
import { deleteAdminFile, uploadAdminFile } from "./admin-files.service"

const FileUploadSchema = z
  .object({
    file: z
      .file()
      .max(MAX_R2_UPLOAD_BYTES)
      .openapi({ type: "string", format: "binary" }),
    purpose: z
      .enum([
        "DOCTOR_PHOTO",
        "FACILITY_PHOTO",
        "HOSPITAL_GUIDE_MEDIA",
        "VERIFICATION_EVIDENCE",
      ])
      .default("FACILITY_PHOTO"),
  })
  .strict()

const adminFilesRouter = new OpenAPIHono<AppContext>({ defaultHook })

const requireMultipart = createMiddleware<AppContext>(async (c, next) => {
  if (
    c.req.header("content-type")?.split(";")[0].trim().toLowerCase() !==
    "multipart/form-data"
  ) {
    throw new ApiError({
      statusCode: 415,
      code: "UNSUPPORTED_MEDIA_TYPE",
      message: "ফাইল আপলোডের ধরন সঠিক নয়।",
    })
  }
  const form = await c.req.formData()
  if (form.getAll("file").length !== 1 || form.getAll("purpose").length > 1)
    throw ApiError.badRequest("একটি ফাইল এবং সর্বোচ্চ একটি ফাইলের ধরন দিন।")
  await next()
})

const uploadFileRoute = createRoute({
  method: "post",
  path: "/upload",
  operationId: "uploadAdminFile",
  security: sessionSecurity,
  tags: ["Admin Media"],
  summary:
    "Upload a public image or private verification evidence to Cloudflare R2",
  middleware: [
    requirePermission("directory:manage"),
    requireMultipart,
  ] as const,
  request: {
    body: {
      required: true,
      content: { "multipart/form-data": { schema: FileUploadSchema } },
    },
  },
  responses: {
    201: createApiResponseSchema(
      AdminFileUploadResponseSchema,
      "ফাইল আপলোড সম্পন্ন",
    ),
    400: createErrorResponseSchema("অবৈধ ফাইল বা আকার।"),
    413: createErrorResponseSchema("অনুরোধের আকার নির্ধারিত সীমার চেয়ে বেশি।"),
    415: createErrorResponseSchema("ফাইল আপলোডের ধরন সঠিক নয়।"),
    503: createErrorResponseSchema("ব্যক্তিগত প্রমাণ সংরক্ষণের ব্যবস্থা অনুপলব্ধ।"),
  },
})

const getFileRoute = createRoute({
  method: "get",
  path: "/{id}",
  operationId: "getAdminFile",
  security: sessionSecurity,
  tags: ["Admin Media"],
  summary: "Retrieve private verification evidence or unpublished media",
  request: { params: uuidParamSchema },
  responses: {
    200: {
      description: "Private media bytes",
      content: {
        "image/jpeg": { schema: { type: "string", format: "binary" } },
        "image/png": { schema: { type: "string", format: "binary" } },
        "image/webp": { schema: { type: "string", format: "binary" } },
        "application/pdf": { schema: { type: "string", format: "binary" } },
      },
    },
    304: { description: "Not modified" },
    403: createErrorResponseSchema("এই কাজের জন্য আপনার অনুমতি নেই।"),
    404: createErrorResponseSchema("ফাইল খুঁজে পাওয়া যায়নি।"),
  },
})

const deleteFileRoute = createRoute({
  method: "delete",
  path: "/{id}",
  operationId: "deleteAdminFile",
  security: sessionSecurity,
  tags: ["Admin Media"],
  summary: "Delete a media asset from R2 and database",
  middleware: [requirePermission("directory:manage")] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      z.object({ id: z.string(), deleted: z.boolean() }),
      "ফাইল মুছে ফেলা হয়েছে",
    ),
    404: createErrorResponseSchema("ফাইল খুঁজে পাওয়া যায়নি।"),
    409: createErrorResponseSchema("ফাইলটি বর্তমানে ব্যবহৃত হচ্ছে।"),
  },
})

adminFilesRouter.openapi(
  uploadFileRoute,
  catchAsyncWithDb<typeof uploadFileRoute>(async (c) => {
    const { file, purpose } = c.req.valid("form")
    const data = await uploadAdminFile(
      c.get("db")!,
      c.env,
      c.get("user")!.id,
      file,
      purpose,
    )

    return sendResponse(c, {
      statusCode: 201,
      message: "ফাইল সফলভাবে আপলোড হয়েছে।",
      data,
    })
  }),
)

adminFilesRouter.openapi(
  getFileRoute,
  catchAsyncWithDb<typeof getFileRoute>(async (c) => {
    const user = c.get("user")!
    const { id } = c.req.valid("param")
    const { record, object } = await loadPrivateMedia(c.get("db")!, c.env, id)
    const canManage = hasPermission(user.role, "directory:manage")
    const canVerify =
      record.purpose === "VERIFICATION_EVIDENCE" &&
      hasPermission(user.role, "verification:execute")
    if (!canManage && !canVerify) throw ApiError.forbidden()
    const etag = mediaEtag(record.id, record.sizeBytes)
    c.header("ETag", etag)
    c.header("Cache-Control", "private, no-store")
    c.header("X-Content-Type-Options", "nosniff")
    if (c.req.header("If-None-Match") === etag) return c.body(null, 304)
    return c.body(object.body, 200, {
      "Content-Type": record.mimeType,
      "Content-Disposition":
        record.mimeType === "application/pdf" ? "attachment" : "inline",
    })
  }),
)

adminFilesRouter.openapi(
  deleteFileRoute,
  catchAsyncWithDb<typeof deleteFileRoute>(async (c) => {
    const { id } = c.req.valid("param")
    const data = await deleteAdminFile(
      c.get("db")!,
      c.env,
      c.get("user")!.id,
      id,
    )

    return sendResponse(c, {
      statusCode: 200,
      message: "ফাইল মুছে ফেলা হয়েছে।",
      data,
    })
  }),
)

export default adminFilesRouter
