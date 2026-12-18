import { UpazilaItemSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { dbMiddleware } from "../../middleware/db.middleware"
import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import { sendResponse } from "../../utils/apiResponse"
import { createApiResponseSchema } from "../../utils/apiResponse"
import { catchAsync } from "../../utils/catchAsync"
import { listThakurgaonUpazilas } from "./geography.service"

export const listUpazilasRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listUpazilas",
  tags: ["Geography"],
  summary: "List Thakurgaon district upazilas",
  middleware: [dbMiddleware] as const,
  responses: {
    200: createApiResponseSchema(
      z.array(UpazilaItemSchema),
      "ঠাকুরগাঁও জেলার উপজেলা তালিকা",
    ),
  },
})

const geographyRouter = new OpenAPIHono<AppContext>({ defaultHook })

geographyRouter.openapi(
  listUpazilasRoute,
  catchAsync<typeof listUpazilasRoute, AppContext>(async (c) => {
    const db = c.get("db")!
    const items = await listThakurgaonUpazilas(db)
    return sendResponse(c, {
      statusCode: 200,
      message: "উপজেলা তালিকা পাওয়া গেছে।",
      data: items,
    })
  }),
)

export default geographyRouter
