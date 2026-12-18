import { SpecialtyItemSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { dbMiddleware } from "../../middleware/db.middleware"
import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import { createApiResponseSchema, sendResponse } from "../../utils/apiResponse"
import { catchAsync } from "../../utils/catchAsync"
import { listSpecialties } from "./specialties.service"

export const listSpecialtiesRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listSpecialties",
  tags: ["Specialties"],
  summary: "List controlled medical specialties",
  middleware: [dbMiddleware] as const,
  responses: {
    200: createApiResponseSchema(
      z.array(SpecialtyItemSchema),
      "বিশেষজ্ঞতার তালিকা",
    ),
  },
})

const specialtiesRouter = new OpenAPIHono<AppContext>({ defaultHook })

specialtiesRouter.openapi(
  listSpecialtiesRoute,
  catchAsync<typeof listSpecialtiesRoute, AppContext>(async (c) => {
    const db = c.get("db")!
    const items = await listSpecialties(db)
    return sendResponse(c, {
      statusCode: 200,
      message: "বিশেষজ্ঞতার তালিকা পাওয়া গেছে।",
      data: items,
    })
  }),
)

export default specialtiesRouter
