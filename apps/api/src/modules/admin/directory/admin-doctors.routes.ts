import { AdminArchiveInputSchema } from "@arogdisha/contracts"
import {
  AdminDoctorMutationSchema,
  AdminSpecialtyItemSchema,
} from "@arogdisha/contracts"
import {
  AdminDoctorCreateSchema,
  AdminDoctorListItemSchema,
  AdminDoctorListQuerySchema,
  AdminDoctorUpdateSchema,
  AdminSpecialtyInputSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { sessionSecurity } from "../../../lib/auth/auth.config"
import { requirePermission } from "../../../middleware/authorization"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
  sendPaginatedResponse,
  sendResponse,
} from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import { uuidParamSchema } from "../../../validators/common.validator"
import adminChambersRouter from "./admin-chambers.routes"
import { listAdminDoctors } from "./admin-doctors-read.service"
import {
  archiveAdminDoctor,
  createAdminDoctor,
  createAdminSpecialty,
  listAdminSpecialties,
  updateAdminDoctor,
} from "./admin-doctors.service"

import { acceptEmptyArchiveBody } from "./admin-archive-body"

const adminDoctorsRouter = new OpenAPIHono<AppContext>({ defaultHook })

const listRoute = createRoute({
  method: "get",
  path: "/doctors",
  operationId: "listAdminDoctors",
  security: sessionSecurity,
  tags: ["Admin Doctors"],
  summary: "List doctors for administrative management",
  middleware: [requirePermission("doctor:manage")] as const,
  request: {
    query: AdminDoctorListQuerySchema,
  },
  responses: {
    200: createPaginatedApiResponseSchema(
      AdminDoctorListItemSchema,
      "ডাক্তার তালিকা",
    ),
  },
})

const createDoctorRoute = createRoute({
  method: "post",
  path: "/doctors",
  operationId: "createAdminDoctor",
  security: sessionSecurity,
  tags: ["Admin Doctors"],
  summary: "Create a new doctor profile with auto-generated slug",
  middleware: [requirePermission("doctor:manage")] as const,
  request: {
    body: {
      content: { "application/json": { schema: AdminDoctorCreateSchema } },
    },
  },
  responses: {
    201: createApiResponseSchema(
      AdminDoctorMutationSchema,
      "ডাক্তার তৈরি হয়েছে",
    ),
    403: createErrorResponseSchema("অনুমতি নেই।"),
  },
})

const updateDoctorRoute = createRoute({
  method: "patch",
  path: "/doctors/{id}",
  operationId: "updateAdminDoctor",
  security: sessionSecurity,
  tags: ["Admin Doctors"],
  summary: "Update a doctor profile",
  middleware: [requirePermission("doctor:manage")] as const,
  request: {
    params: uuidParamSchema,
    body: {
      content: { "application/json": { schema: AdminDoctorUpdateSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(
      AdminDoctorMutationSchema,
      "ডাক্তার হালনাগাদ হয়েছে",
    ),
    404: createErrorResponseSchema("ডাক্তার খুঁজে পাওয়া যায়নি।"),
  },
})

const archiveDoctorRoute = createRoute({
  method: "delete",
  path: "/doctors/{id}",
  operationId: "archiveAdminDoctor",
  security: sessionSecurity,
  tags: ["Admin Doctors"],
  summary: "Soft-archive a doctor profile",
  middleware: [
    requirePermission("doctor:manage"),
    acceptEmptyArchiveBody,
  ] as const,
  request: {
    params: uuidParamSchema,
    body: {
      required: false,
      content: { "application/json": { schema: AdminArchiveInputSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(
      z.object({ id: z.string(), archived: z.boolean() }),
      "ডাক্তার আর্কাইভ হয়েছে",
    ),
  },
})

const listSpecialtiesRoute = createRoute({
  method: "get",
  path: "/specialties",
  operationId: "listAdminSpecialties",
  security: sessionSecurity,
  tags: ["Admin Doctors"],
  summary: "List specialties for admin forms",
  middleware: [requirePermission("doctor:manage")] as const,
  responses: {
    200: createApiResponseSchema(
      z.array(AdminSpecialtyItemSchema),
      "বিশেষজ্ঞতা তালিকা",
    ),
  },
})

const createSpecialtyRoute = createRoute({
  method: "post",
  path: "/specialties",
  operationId: "createAdminSpecialty",
  security: sessionSecurity,
  tags: ["Admin Doctors"],
  summary: "Create a new medical specialty",
  middleware: [requirePermission("doctor:manage")] as const,
  request: {
    body: {
      content: { "application/json": { schema: AdminSpecialtyInputSchema } },
    },
  },
  responses: {
    201: createApiResponseSchema(
      AdminSpecialtyItemSchema,
      "বিশেষজ্ঞতা তৈরি হয়েছে",
    ),
  },
})

adminDoctorsRouter.openapi(
  listRoute,
  catchAsyncWithDb<typeof listRoute>(async (c) => {
    const res = await listAdminDoctors(c.get("db")!, c.req.valid("query"))
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "ডাক্তার তালিকা পাওয়া গেছে।",
      data: res.items,
      meta: res.meta,
    })
  }),
)

adminDoctorsRouter.openapi(
  createDoctorRoute,
  catchAsyncWithDb<typeof createDoctorRoute>(async (c) => {
    const data = await createAdminDoctor(
      c.get("db")!,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 201,
      message: "ডাক্তার যুক্ত হয়েছে।",
      data,
    })
  }),
)

adminDoctorsRouter.openapi(
  updateDoctorRoute,
  catchAsyncWithDb<typeof updateDoctorRoute>(async (c) => {
    const { id } = c.req.valid("param")
    const data = await updateAdminDoctor(
      c.get("db")!,
      id,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "ডাক্তার হালনাগাদ হয়েছে।",
      data,
    })
  }),
)

adminDoctorsRouter.openapi(
  archiveDoctorRoute,
  catchAsyncWithDb<typeof archiveDoctorRoute>(async (c) => {
    const { id } = c.req.valid("param")
    const data = await archiveAdminDoctor(
      c.get("db")!,
      id,
      c.get("user")!.id,
      c.req.valid("json")?.reason,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "ডাক্তার আর্কাইভ হয়েছে।",
      data,
    })
  }),
)

adminDoctorsRouter.openapi(
  listSpecialtiesRoute,
  catchAsyncWithDb<typeof listSpecialtiesRoute>(async (c) => {
    const data = await listAdminSpecialties(c.get("db")!)
    return sendResponse(c, {
      statusCode: 200,
      message: "বিশেষজ্ঞতা তালিকা পাওয়া গেছে।",
      data,
    })
  }),
)

adminDoctorsRouter.openapi(
  createSpecialtyRoute,
  catchAsyncWithDb<typeof createSpecialtyRoute>(async (c) => {
    const data = await createAdminSpecialty(
      c.get("db")!,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 201,
      message: "বিশেষজ্ঞতা যুক্ত হয়েছে।",
      data,
    })
  }),
)

adminDoctorsRouter.route("/", adminChambersRouter)

export default adminDoctorsRouter
