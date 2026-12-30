import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { defaultHook } from "../../middleware/defaultHook"
import { rateLimit } from "../../middleware/rate-limit"
import type { AppContext } from "../../types/env"
import { createErrorResponseSchema } from "../../utils/apiResponse"
import { validateR2UploadContent } from "../../utils/r2"
import { cutOutPerson } from "./donor-card.service"

const picture = z.string().openapi({ type: "string", format: "binary" })

const cutOutRoute = createRoute({
  method: "post",
  path: "/cutout",
  operationId: "cutOutDonorPhoto",
  tags: ["Donor card"],
  summary: "Remove the background of a photo for a donor card",
  description:
    "Takes one JPEG of at most 1 MB and returns a transparent WebP. The photo is not stored or logged.",
  middleware: [rateLimit("cutout")] as const,
  request: {
    body: { required: true, content: { "image/jpeg": { schema: picture } } },
  },
  responses: {
    200: {
      description: "The person on a transparent ground",
      content: { "image/webp": { schema: picture } },
    },
    400: createErrorResponseSchema("ছবিটি পড়া যায়নি।"),
    413: createErrorResponseSchema("ছবিটি অনেক বড়।"),
    429: createErrorResponseSchema("অতিরিক্ত অনুরোধ পাঠানো হয়েছে।"),
    503: createErrorResponseSchema("ছবির পেছনের অংশ এখন কাটা যাচ্ছে না।"),
  },
})

const donorCardRouter = new OpenAPIHono<AppContext>({ defaultHook })

donorCardRouter.openapi(cutOutRoute, async (c) => {
  const photo = await c.req.arrayBuffer()
  validateR2UploadContent("image/jpeg", photo)
  return c.body(await cutOutPerson(c.env, photo), 200, {
    "Content-Type": "image/webp",
    "X-Content-Type-Options": "nosniff",
  })
})

export default donorCardRouter
