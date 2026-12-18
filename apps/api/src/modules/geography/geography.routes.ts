import { UpazilaItemSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import { createApiResponseSchema } from "../../utils/apiResponse"
import * as geographyController from "./geography.controller"

export const listUpazilasRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listUpazilas",
  tags: ["Geography"],
  summary: "List Thakurgaon district upazilas",
  responses: {
    200: createApiResponseSchema(
      z.array(UpazilaItemSchema),
      "ঠাকুরগাঁও জেলার উপজেলা তালিকা",
    ),
  },
})

const geographyRouter = new OpenAPIHono<AppContext>({ defaultHook })

geographyRouter.openapi(listUpazilasRoute, geographyController.listUpazilas)

export default geographyRouter
