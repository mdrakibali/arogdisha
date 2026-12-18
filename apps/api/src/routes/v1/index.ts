import { OpenAPIHono } from "@hono/zod-openapi"

import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import healthRouter from "./health.routes"

const v1Router = new OpenAPIHono<AppContext>({ defaultHook })

v1Router.route("/", healthRouter)

export default v1Router

