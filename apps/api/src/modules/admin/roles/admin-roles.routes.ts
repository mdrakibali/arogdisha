import { AdminRoleDelegationInputSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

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
  tags: ["Admin Roles and Permissions"],
  summary: "List active scoped role delegations",
  middleware: [requirePermission("role:delegate")] as const,
  responses: {
    200: createApiResponseSchema(z.array(z.unknown()), "ডেলিগেশন তালিকা"),
  },
})

export const createRoleDelegationRoute = createRoute({
  method: "post",
  path: "/",
  operationId: "createAdminRoleDelegation",
  tags: ["Admin Roles and Permissions"],
  summary: "Delegate scoped upazila/category permissions to a verifier or contributor",
  middleware: [requirePermission("role:delegate")] as const,
  request: {
    body: {
      content: {
        "application/json": { schema: AdminRoleDelegationInputSchema },
      },
    },
  },
  responses: {
    201: createApiResponseSchema(z.unknown(), "ডেলিগেশন তৈরি হয়েছে"),
    403: createErrorResponseSchema("অনুমতি নেই।"),
  },
})

export const revokeRoleDelegationRoute = createRoute({
  method: "delete",
  path: "/{id}",
  operationId: "revokeAdminRoleDelegation",
  tags: ["Admin Roles and Permissions"],
  summary: "Revoke a scoped role delegation",
  middleware: [requirePermission("role:delegate")] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      z.object({ id: z.string(), revoked: z.boolean() }),
      "ডেলিগেশন বাতিল হয়েছে",
    ),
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
