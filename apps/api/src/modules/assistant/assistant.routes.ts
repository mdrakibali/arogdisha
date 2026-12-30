import {
  AssistantGuideSchema,
  AssistantQuestionSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute } from "@hono/zod-openapi"

import { defaultHook } from "../../middleware/defaultHook"
import { isWithinSharedLimit, rateLimit } from "../../middleware/rate-limit"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  sendResponse,
} from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import { guidePatient } from "./assistant.service"

const guideRoute = createRoute({
  method: "post",
  path: "/guide",
  operationId: "guidePatient",
  tags: ["Assistant"],
  summary: "Find the service a person describes in their own words",
  description:
    "Reads what the person needs, then suggests specialties and listed doctors, tests or places. It never diagnoses, never names a medicine, and does not store the text.",
  middleware: [rateLimit("assistant")] as const,
  request: {
    body: {
      required: true,
      content: { "application/json": { schema: AssistantQuestionSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(AssistantGuideSchema, "পরামর্শ"),
    400: createErrorResponseSchema("ভুল তথ্য প্রদান করা হয়েছে।"),
    429: createErrorResponseSchema("অতিরিক্ত অনুরোধ পাঠানো হয়েছে।"),
  },
})

const assistantRouter = new OpenAPIHono<AppContext>({ defaultHook })

assistantRouter.openapi(
  guideRoute,
  catchAsyncWithDb<typeof guideRoute>(async (c) => {
    // Past the shared limit people still get an answer, from the fixed rules.
    const ai = (await isWithinSharedLimit(c.env)) ? c.env.AI : undefined
    return sendResponse(c, {
      statusCode: 200,
      message: "যা খুঁজছেন, তার তথ্য।",
      data: await guidePatient(c.get("db")!, ai, c.req.valid("json")),
    })
  }),
)

export default assistantRouter
