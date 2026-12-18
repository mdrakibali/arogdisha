import { OpenAPIHono } from "@hono/zod-openapi"

import { defaultHook } from "../middleware/defaultHook"
import type { AppContext } from "../types/env"
import v1Router from "./v1"

const apiRouter = new OpenAPIHono<AppContext>({ defaultHook })

apiRouter.route("/v1", v1Router)

export default apiRouter

