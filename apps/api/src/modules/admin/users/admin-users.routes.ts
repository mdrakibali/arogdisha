import {
  ACCOUNT_STATUSES,
  AdminUserRoleUpdateSchema,
  AdminUserStatusUpdateSchema,
  AdminUserSummarySchema,
  DEFAULT_PAGE_SIZE,
  USER_ROLES,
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
} from "../../../utils/apiResponse"
import * as usersController from "./admin-users.controller"

const UserIdParamSchema = z.object({ id: z.string().min(1) })

const ListUsersQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  role: z.enum(USER_ROLES).optional(),
  status: z.enum(ACCOUNT_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(DEFAULT_PAGE_SIZE),
})

export const listAdminUsersRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listAdminUsers",
  security: sessionSecurity,
  tags: ["Admin Users"],
  summary: "List users for administrative management",
  middleware: [requirePermission("user:manage")] as const,
  request: { query: ListUsersQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      AdminUserSummarySchema,
      "ব্যবহারকারী তালিকা",
    ),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    403: createErrorResponseSchema("অনুমতি নেই।"),
  },
})

export const getAdminUserRoute = createRoute({
  method: "get",
  path: "/{id}",
  operationId: "getAdminUserById",
  security: sessionSecurity,
  tags: ["Admin Users"],
  summary: "Get administrative user details",
  middleware: [requirePermission("user:manage")] as const,
  request: { params: UserIdParamSchema },
  responses: {
    200: createApiResponseSchema(AdminUserSummarySchema, "ব্যবহারকারীর তথ্য"),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    403: createErrorResponseSchema("অনুমতি নেই।"),
    404: createErrorResponseSchema("ব্যবহারকারী খুঁজে পাওয়া যায়নি।"),
  },
})

export const patchAdminUserStatusRoute = createRoute({
  method: "patch",
  path: "/{id}/status",
  operationId: "updateAdminUserStatus",
  security: sessionSecurity,
  tags: ["Admin Users"],
  summary: "Suspend or reactivate a user account and revoke prior sessions",
  middleware: [requirePermission("user:manage")] as const,
  request: {
    params: UserIdParamSchema,
    body: {
      required: true,
      content: { "application/json": { schema: AdminUserStatusUpdateSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(
      AdminUserSummarySchema,
      "অবস্থা হালনাগাদ হয়েছে",
    ),
    400: createErrorResponseSchema("প্রদত্ত তথ্য সঠিক নয়।"),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    403: createErrorResponseSchema("অনুমতি নেই।"),
    404: createErrorResponseSchema("ব্যবহারকারী খুঁজে পাওয়া যায়নি।"),
    409: createErrorResponseSchema("সর্বশেষ অ্যাডমিন পরিবর্তন করা যাবে না।"),
  },
})

export const patchAdminUserRoleRoute = createRoute({
  method: "patch",
  path: "/{id}/role",
  operationId: "updateAdminUserRole",
  security: sessionSecurity,
  tags: ["Admin Roles and Permissions"],
  summary:
    "Assign user role (protected against self-promotion and last-admin removal)",
  middleware: [requirePermission("role:delegate")] as const,
  request: {
    params: UserIdParamSchema,
    body: {
      required: true,
      content: { "application/json": { schema: AdminUserRoleUpdateSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(AdminUserSummarySchema, "রোল হালনাগাদ হয়েছে"),
    400: createErrorResponseSchema("প্রদত্ত তথ্য সঠিক নয়।"),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    403: createErrorResponseSchema("অনুমতি নেই।"),
    404: createErrorResponseSchema("ব্যবহারকারী খুঁজে পাওয়া যায়নি।"),
    409: createErrorResponseSchema("সর্বশেষ অ্যাডমিন পরিবর্তন করা যাবে না।"),
  },
})

const adminUsersRouter = new OpenAPIHono<AppContext>({ defaultHook })

adminUsersRouter.openapi(listAdminUsersRoute, usersController.getUsers)
adminUsersRouter.openapi(getAdminUserRoute, usersController.getUserDetail)
adminUsersRouter.openapi(
  patchAdminUserStatusRoute,
  usersController.patchUserStatus,
)
adminUsersRouter.openapi(patchAdminUserRoleRoute, usersController.patchUserRole)

export default adminUsersRouter
