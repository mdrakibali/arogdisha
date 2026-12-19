import {
  MobileAuthorizationSchema,
  MobileCodeExchangeSchema,
  MobileRefreshSchema,
  MobileTokenSchema,
} from "@arogdisha/contracts"
import { createRoute, OpenAPIHono } from "@hono/zod-openapi"
import { getCookie, setCookie } from "hono/cookie"
import { html } from "hono/html"
import { and, eq } from "drizzle-orm"

import { sessions } from "../../db/schema"
import { resolveAuthOrigin } from "../../lib/auth/auth.config"
import { createAuth } from "../../lib/auth/auth"
import { getCredential } from "../../lib/auth/credentials"
import { requireAuth } from "../../middleware/authentication"
import { defaultHook } from "../../middleware/defaultHook"
import { rateLimit } from "../../middleware/rate-limit"
import type { AppContext } from "../../types/env"
import { ApiError } from "../../utils/apiError"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  sendResponse,
} from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import {
  completeMobileFlow,
  consumeMobileCode,
  issueMobileToken,
  requireMobileAppLink,
  rotateMobileToken,
  startMobileFlow,
} from "./mobile-auth.service"

const base = "/api/v1/mobile-auth"
const flowCookie = "__Host-arogdisha-mobile-flow"
const router = new OpenAPIHono<AppContext>({ defaultHook })
router.use("*", async (c, next) => {
  c.header("Referrer-Policy", "no-referrer")
  c.header("Cache-Control", "no-store")
  requireMobileAppLink(c.env ?? {})
  await next()
})

const authorize = createRoute({
  method: "get",
  path: "/authorize",
  operationId: "showMobileAuthorization",
  tags: ["Mobile Authentication"],
  middleware: [rateLimit("mobileStart")] as const,
  request: { query: MobileAuthorizationSchema },
  responses: {
    200: { description: "Browser authorization form" },
    503: createErrorResponseSchema(),
  },
})
router.openapi(authorize, (c) => {
  const input = c.req.valid("query")
  const origin = resolveAuthOrigin(c.env)
  if (!origin.startsWith("https:") || new URL(c.req.url).origin !== origin)
    throw ApiError.serviceUnavailable()
  requireMobileAppLink(c.env, input.callbackURL)
  c.header(
    "Content-Security-Policy",
    "default-src 'none'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
  )
  return c.html(
    html`<!doctype html>
      <html lang="bn">
        <meta charset="UTF-8" /><title>আরোগদিশা সাইন-ইন</title>
        <form method="post" action="${base}/authorize">
          <input
            type="hidden"
            name="callbackURL"
            value="${input.callbackURL}"
          />
          <input type="hidden" name="challenge" value="${input.challenge}" />
          <input type="hidden" name="state" value="${input.state}" />
          <button type="submit">Google দিয়ে আরোগদিশায় সাইন-ইন করুন</button>
        </form>
      </html>`,
  )
})

const begin = createRoute({
  method: "post",
  path: "/authorize",
  operationId: "beginMobileAuthorization",
  tags: ["Mobile Authentication"],
  middleware: [rateLimit("mobileStart")] as const,
  request: {
    body: {
      required: true,
      content: {
        "application/x-www-form-urlencoded": {
          schema: MobileAuthorizationSchema,
        },
      },
    },
  },
  responses: {
    303: { description: "Redirect to Google OAuth" },
    403: createErrorResponseSchema(),
    503: createErrorResponseSchema(),
  },
})
router.openapi(
  begin,
  catchAsyncWithDb<typeof begin>(async (c) => {
    const origin = resolveAuthOrigin(c.env)
    if (
      !origin.startsWith("https:") ||
      new URL(c.req.url).origin !== origin ||
      c.req.header("Origin") !== origin
    )
      throw ApiError.forbidden()

    const input = c.req.valid("form")
    requireMobileAppLink(c.env, input.callbackURL)
    const db = c.get("db")!
    const flow = await startMobileFlow(db, input)
    const result = await createAuth(c.env, db).api.signInSocial({
      body: {
        provider: "google",
        callbackURL: `${origin}${base}/complete`,
        disableRedirect: true,
      },
      headers: c.req.raw.headers,
      asResponse: true,
    })
    const { url } = (await result.json()) as { url?: string }
    const google = url ? URL.parse(url) : null
    if (
      !result.ok ||
      !google ||
      google.origin !== "https://accounts.google.com"
    )
      throw ApiError.serviceUnavailable()
    for (const cookie of result.headers.getSetCookie())
      c.header("Set-Cookie", cookie, { append: true })
    setCookie(c, flowCookie, flow, {
      secure: true,
      httpOnly: true,
      sameSite: "Lax",
      path: "/",
      maxAge: 300,
    })
    return c.redirect(google.href, 303)
  }),
)

router.get("/complete", rateLimit("mobileStart"), requireAuth, async (c) => {
  if (
    getCredential(c)?.type !== "cookie" ||
    new URL(c.req.url).origin !== resolveAuthOrigin(c.env)
  )
    throw ApiError.forbidden()
  const flow = getCookie(c, flowCookie)
  if (!flow) throw ApiError.unauthorized()
  const callback = await completeMobileFlow(
    c.get("db")!,
    c.env,
    flow,
    c.get("session")!.id,
  )
  setCookie(c, flowCookie, "", {
    secure: true,
    httpOnly: true,
    sameSite: "Lax",
    path: "/",
    maxAge: 0,
  })
  return c.redirect(callback.href, 303)
})

const tokenResponses = {
  200: createApiResponseSchema(MobileTokenSchema),
  401: createErrorResponseSchema(),
  429: createErrorResponseSchema(),
  503: createErrorResponseSchema(),
}
const exchange = createRoute({
  method: "post",
  path: "/exchange",
  operationId: "exchangeMobileAuthorizationCode",
  tags: ["Mobile Authentication"],
  middleware: [rateLimit("mobileExchange")] as const,
  request: {
    body: {
      required: true,
      content: { "application/json": { schema: MobileCodeExchangeSchema } },
    },
  },
  responses: tokenResponses,
})
router.openapi(
  exchange,
  catchAsyncWithDb<typeof exchange>(async (c) => {
    if (c.req.header("Cookie") || c.req.header("Authorization"))
      throw ApiError.badRequest()
    const input = c.req.valid("json")
    requireMobileAppLink(c.env, input.callbackURL)
    const db = c.get("db")!
    const sessionId = await consumeMobileCode(db, input)
    const data = await issueMobileToken(db, c.env, sessionId)
    return sendResponse(c, {
      statusCode: 200,
      data,
      message: "সেশন তৈরি হয়েছে।",
    })
  }),
)

const renew = createRoute({
  method: "post",
  path: "/renew",
  operationId: "renewMobileToken",
  tags: ["Mobile Authentication"],
  middleware: [rateLimit("mobileExchange")] as const,
  request: {
    body: {
      required: true,
      content: { "application/json": { schema: MobileRefreshSchema } },
    },
  },
  responses: tokenResponses,
})
router.openapi(
  renew,
  catchAsyncWithDb<typeof renew>(async (c) => {
    if (c.req.header("Cookie") || c.req.header("Authorization"))
      throw ApiError.badRequest()
    const data = await rotateMobileToken(
      c.get("db")!,
      c.env,
      c.req.valid("json").refreshToken,
    )
    return sendResponse(c, {
      statusCode: 200,
      data,
      message: "সেশন নবায়ন হয়েছে।",
    })
  }),
)

const revoke = createRoute({
  method: "delete",
  path: "/session",
  operationId: "revokeMobileSession",
  tags: ["Mobile Authentication"],
  security: [{ accessJWT: [] }],
  middleware: [requireAuth, rateLimit("mobileExchange")] as const,
  responses: {
    204: { description: "The current session is revoked" },
    401: createErrorResponseSchema(),
  },
})
router.openapi(revoke, async (c) => {
  if (getCredential(c)?.type !== "jwt") throw ApiError.unauthorized()
  await c
    .get("db")!
    .delete(sessions)
    .where(
      and(
        eq(sessions.id, c.get("session")!.id),
        eq(sessions.userId, c.get("user")!.id),
      ),
    )
  return c.body(null, 204)
})

export default router
