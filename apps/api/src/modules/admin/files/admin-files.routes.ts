import { AdminFileUploadResponseSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"
import { eq } from "drizzle-orm"

import { auditEvents, files } from "../../../db/schema"
import { requirePermission } from "../../../middleware/authorization"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import type { FilePurpose } from "../../../types/storage"
import { ApiError } from "../../../utils/apiError"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  sendResponse,
} from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import {
  buildR2ObjectKey,
  deleteR2Object,
  putR2Object,
  validateR2Upload,
} from "../../../utils/r2"
import { uuidParamSchema } from "../../../validators/common.validator"

const ALLOWED_PURPOSES = new Set<FilePurpose>([
  "DOCTOR_PHOTO",
  "FACILITY_PHOTO",
  "HOSPITAL_GUIDE_MEDIA",
  "VERIFICATION_EVIDENCE",
])

const adminFilesRouter = new OpenAPIHono<AppContext>({ defaultHook })

const uploadFileRoute = createRoute({
  method: "post",
  path: "/upload",
  operationId: "uploadAdminFile",
  tags: ["Admin Media"],
  summary: "Upload a public/verification media asset to Cloudflare R2",
  middleware: [requirePermission("directory:manage")] as const,
  responses: {
    201: createApiResponseSchema(
      AdminFileUploadResponseSchema,
      "ফাইল আপলোড সম্পন্ন",
    ),
    400: createErrorResponseSchema("অবৈধ ফাইল বা আকার।"),
  },
})

const deleteFileRoute = createRoute({
  method: "delete",
  path: "/{id}",
  operationId: "deleteAdminFile",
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
  },
})

adminFilesRouter.openapi(
  uploadFileRoute,
  catchAsyncWithDb<typeof uploadFileRoute>(async (c) => {
    const body = await c.req.parseBody()
    const file = body.file
    const purposeRaw =
      typeof body.purpose === "string" ? body.purpose : "FACILITY_PHOTO"

    if (!(file instanceof File)) {
      throw ApiError.badRequest("অনুগ্রহ করে একটি বৈধ ফাইল নির্বাচন করুন।")
    }
    if (!ALLOWED_PURPOSES.has(purposeRaw as FilePurpose)) {
      throw ApiError.badRequest("অবৈধ ফাইল উদ্দেশ্য।")
    }

    const purpose = purposeRaw as FilePurpose
    const allowSvg = purpose === "HOSPITAL_GUIDE_MEDIA"
    const validated = validateR2Upload(file.type, file.size, { allowSvg })
    const objectKey = buildR2ObjectKey(purpose, validated.extension)
    const buffer = await file.arrayBuffer()

    await putR2Object(c.env, objectKey, buffer, validated.mimeType)

    const db = c.get("db")!
    const actorUserId = c.get("user")!.id
    const [created] = await db
      .insert(files)
      .values({
        uploadedByUserId: actorUserId,
        objectKey,
        originalName: file.name || `upload.${validated.extension}`,
        mimeType: validated.mimeType,
        sizeBytes: validated.sizeBytes,
        purpose,
      })
      .returning()

    if (!created) throw ApiError.internal("ফাইল মেটাডাটা সংরক্ষণ করা যায়নি।")

    await db.insert(auditEvents).values({
      actorUserId,
      action: "FILE_UPLOADED",
      entityType: "file",
      entityId: created.id,
    })

    return sendResponse(c, {
      statusCode: 201,
      message: "ফাইল সফলভাবে আপলোড হয়েছে।",
      data: {
        id: created.id,
        objectKey: created.objectKey,
        originalName: created.originalName,
        mimeType: created.mimeType,
        sizeBytes: created.sizeBytes,
        purpose: created.purpose,
        createdAt: created.createdAt.toISOString(),
      },
    })
  }),
)

adminFilesRouter.openapi(
  deleteFileRoute,
  catchAsyncWithDb<typeof deleteFileRoute>(async (c) => {
    const { id } = c.req.valid("param")
    const db = c.get("db")!
    const [existing] = await db
      .select()
      .from(files)
      .where(eq(files.id, id))
      .limit(1)

    if (!existing) throw ApiError.notFound("ফাইল খুঁজে পাওয়া যায়নি।")

    await deleteR2Object(c.env, existing.objectKey)
    await db.delete(files).where(eq(files.id, id))
    await db.insert(auditEvents).values({
      actorUserId: c.get("user")!.id,
      action: "FILE_DELETED",
      entityType: "file",
      entityId: id,
    })

    return sendResponse(c, {
      statusCode: 200,
      message: "ফাইল মুছে ফেলা হয়েছে।",
      data: { id, deleted: true },
    })
  }),
)

export default adminFilesRouter
