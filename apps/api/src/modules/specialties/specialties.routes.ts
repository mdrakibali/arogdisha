import { SpecialtyItemSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import { createApiResponseSchema } from "../../utils/apiResponse"
import * as specialtiesController from "./specialties.controller"

export const listSpecialtiesRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listSpecialties",
  tags: ["Specialties"],
  summary: "List controlled medical specialties",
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
  specialtiesController.getSpecialties,
)

export default specialtiesRouter
