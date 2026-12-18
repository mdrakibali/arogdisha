import {
  EmergencyContactItemSchema,
  ThakurgaonUpazilaSlugSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import { createApiResponseSchema, sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import { listEmergencyContacts } from "./emergency.service"

const emergencyRouter = new OpenAPIHono<AppContext>({ defaultHook })

const listEmergencyQuerySchema = z.object({
  category: z.string().trim().min(1).max(60).optional(),
  upazila: ThakurgaonUpazilaSlugSchema.optional(),
})

const listEmergencyContactsRoute = createRoute({
  method: "get",
  path: "/contacts",
  operationId: "listEmergencyContacts",
  tags: ["Emergency Contacts"],
  summary: "List verified public emergency contacts and helplines",
  request: { query: listEmergencyQuerySchema },
  responses: {
    200: createApiResponseSchema(
      z.array(EmergencyContactItemSchema),
      "জরুরি যোগাযোগের তালিকা",
    ),
  },
})

emergencyRouter.openapi(
  listEmergencyContactsRoute,
  catchAsyncWithDb<typeof listEmergencyContactsRoute>(async (c) => {
    const query = c.req.valid("query")
    const data = await listEmergencyContacts(c.get("db")!, {
      category: query.category,
      upazilaSlug: query.upazila,
    })
    return sendResponse(c, {
      statusCode: 200,
      message: "জরুরি যোগাযোগের তালিকা পাওয়া গেছে।",
      data,
    })
  }),
)

export default emergencyRouter
