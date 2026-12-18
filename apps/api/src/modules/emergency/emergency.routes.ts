import { EmergencyContactItemSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import { createApiResponseSchema } from "../../utils/apiResponse"
import * as emergencyController from "./emergency.controller"
import { ListEmergencyQuerySchema } from "./emergency.validation"

export const listEmergencyContactsRoute = createRoute({
  method: "get",
  path: "/contacts",
  operationId: "listEmergencyContacts",
  tags: ["Emergency Contacts"],
  summary: "List verified public emergency contacts and helplines",
  request: { query: ListEmergencyQuerySchema },
  responses: {
    200: createApiResponseSchema(
      z.array(EmergencyContactItemSchema),
      "জরুরি যোগাযোগের তালিকা",
    ),
  },
})

const emergencyRouter = new OpenAPIHono<AppContext>({ defaultHook })

emergencyRouter.openapi(
  listEmergencyContactsRoute,
  emergencyController.getEmergencyContacts,
)

export default emergencyRouter
