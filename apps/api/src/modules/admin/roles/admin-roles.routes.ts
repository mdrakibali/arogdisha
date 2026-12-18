import { AdminRoleDelegationInputSchema } from "@arogdisha/contracts"
import {
  AdminDelegationDtoSchema,
  AdminDelegationListItemSchema,
} from "@arogdisha/contracts/validators/admin-governance"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { sessionSecurity } from "../../../lib/auth/auth.config"
import { requirePermission } from "../../../middleware/authorization"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
} from "../../../utils/apiResponse"
import { uuidParamSchema } from "../../../validators/common.validator"
import * as rolesController from "./admin-roles.controller"

export const listRoleDelegationsRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listAdminRoleDelegations",
  security: sessionSecurity,
  tags: ["Admin Roles and Permissions"],
  summary: "List active scoped role delegations",
  middleware: [requirePermission("role:delegate")] as const,
  responses: {
    200: createApiResponseSchema(
      z.array(AdminDelegationListItemSchema),
      "ডেলিগেশন তালিকা",
    ),
  },
})

export const createRoleDelegationRoute = createRoute({
  method: "post",
  path: "/",
  operationId: "createAdminRoleDelegation",
  security: sessionSecurity,
  tags: ["Admin Roles and Permissions"],
  summary: "Delegate verifier, contributor, or scoped moderator permissions",
  middleware: [requirePermission("role:delegate")] as const,
  request: {
    body: {
      required: true,
      content: {
        "application/json": { schema: AdminRoleDelegationInputSchema },
      },
    },
  },
  responses: {
    201: createApiResponseSchema(
      AdminDelegationDtoSchema,
      "ডেলিগেশন তৈরি হয়েছে",
    ),
    400: createErrorResponseSchema("অবৈধ ডেলিগেশন।"),
    403: createErrorResponseSchema("অনুমতি নেই।"),
    404: createErrorResponseSchema("ব্যবহারকারী খুঁজে পাওয়া যায়নি।"),
    409: createErrorResponseSchema("একই ডেলিগেশন বিদ্যমান অথবা অ্যাকাউন্ট স্থগিত।"),
  },
})

export const revokeRoleDelegationRoute = createRoute({
  method: "delete",
  path: "/{id}",
  operationId: "revokeAdminRoleDelegation",
  security: sessionSecurity,
  tags: ["Admin Roles and Permissions"],
  summary: "Revoke a scoped role delegation",
  middleware: [requirePermission("role:delegate")] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      z.object({ id: z.string(), revoked: z.boolean() }),
      "ডেলিগেশন বাতিল হয়েছে",
    ),
    404: createErrorResponseSchema("ডেলিগেশন খুঁজে পাওয়া যায়নি।"),
  },
})

const adminRolesRouter = new OpenAPIHono<AppContext>({ defaultHook })

adminRolesRouter.openapi(
  listRoleDelegationsRoute,
  rolesController.getDelegations,
)
adminRolesRouter.openapi(
  createRoleDelegationRoute,
  rolesController.postDelegation,
)
adminRolesRouter.openapi(
  revokeRoleDelegationRoute,
  rolesController.deleteDelegation,
)

export default adminRolesRouter
