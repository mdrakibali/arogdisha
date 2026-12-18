import { AdminChamberInputSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { sessionSecurity } from "../../../lib/auth/auth.config"
import { requirePermission } from "../../../middleware/authorization"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createApiResponseSchema,
  sendResponse,
} from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import { createAdminChamber } from "./admin-chambers.service"

const adminChambersRouter = new OpenAPIHono<AppContext>({ defaultHook })

const createChamberRoute = createRoute({
  method: "post",
  path: "/chambers",
  operationId: "createAdminChamber",
  security: sessionSecurity,
  tags: ["Admin Chambers"],
  summary: "Create a doctor chamber with Asia/Dhaka schedule slots",
  middleware: [requirePermission("doctor:manage")] as const,
  request: {
    body: {
      content: { "application/json": { schema: AdminChamberInputSchema } },
    },
  },
  responses: {
    201: createApiResponseSchema(z.unknown(), "চেম্বার তৈরি হয়েছে"),
  },
})

adminChambersRouter.openapi(
  createChamberRoute,
  catchAsyncWithDb<typeof createChamberRoute>(async (c) => {
    const data = await createAdminChamber(
      c.get("db")!,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 201,
      message: "চেম্বার যুক্ত হয়েছে।",
      data,
    })
  }),
)

export default adminChambersRouter
