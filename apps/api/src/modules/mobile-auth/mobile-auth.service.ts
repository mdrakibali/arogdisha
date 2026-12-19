import {
  MobileAuthorizationSchema,
  type MobileCodeExchangeSchema,
} from "@arogdisha/contracts"
import { and, eq, gt, inArray, sql } from "drizzle-orm"
import { z } from "zod"

import type { Database } from "../../db"
import { sessions, users, verifications } from "../../db/schema"
import { createAuth, JWT_LIFETIME_SECONDS } from "../../lib/auth/auth"
import type { Bindings } from "../../types/env"
import { ApiError } from "../../utils/apiError"

const flowIdentifier = "mobile:oauth-flow"
const codeIdentifier = "mobile:authorization-code"
const refreshIdentifier = "mobile:refresh"
const flowTtlSeconds = 300
const codeTtlSeconds = 60
const mobileSessionSeconds = 60 * 60 * 24 * 7

/** RFC 7636 S256 and fixed-size identifiers for storing opaque codes. */
export async function sha256Base64Url(value: string) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  )
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "")
}

async function saveAuthorization(
  db: Database,
  identifier: string,
  value: object,
  seconds: number,
) {
  const code = crypto.randomUUID()
  const id = await sha256Base64Url(code)
  await db.insert(verifications).values({
    id,
    identifier,
    value: JSON.stringify(value),
    expiresAt: sql`now() + ${seconds} * interval '1 second'`,
  })
  return code
}

export function requireMobileAppLink(env: Bindings, callback?: string) {
  const configured = env.MOBILE_AUTH_APP_LINK
  const url = configured ? URL.parse(configured) : null
  if (
    !url ||
    url.protocol !== "https:" ||
    url.href !== configured ||
    url.pathname === "/" ||
    url.search ||
    url.hash ||
    url.username ||
    url.password
  ) {
    throw ApiError.serviceUnavailable()
  }
  if (callback !== undefined && callback !== configured)
    throw ApiError.forbidden()
  return url
}

export async function startMobileFlow(
  db: Database,
  input: z.output<typeof MobileAuthorizationSchema>,
) {
  // Only clean the namespaced records owned by this flow, in small batches.
  await db.delete(verifications).where(
    inArray(
      verifications.id,
      db
        .select({ id: verifications.id })
        .from(verifications)
        .where(
          and(
            inArray(verifications.identifier, [
              flowIdentifier,
              codeIdentifier,
              refreshIdentifier,
            ]),
            sql`${verifications.expiresAt} <= now()`,
          ),
        )
        .limit(30),
    ),
  )
  return saveAuthorization(db, flowIdentifier, input, flowTtlSeconds)
}

const codeValueSchema = z.object({
  sessionId: z.string().min(1),
})

export async function completeMobileFlow(
  db: Database,
  env: Bindings,
  flow: string,
  sessionId: string,
) {
  const key = await sha256Base64Url(flow)
  const [record] = await db
    .delete(verifications)
    .where(
      and(
        eq(verifications.id, key),
        eq(verifications.identifier, flowIdentifier),
        gt(verifications.expiresAt, sql`now()`),
        sql`exists (select 1 from ${sessions} where ${sessions.id} = ${sessionId}
      and ${sessions.createdAt} >= ${verifications.createdAt} and ${sessions.expiresAt} > now())`,
      ),
    )
    .returning({ value: verifications.value })
  if (!record) throw ApiError.unauthorized()

  const state = MobileAuthorizationSchema.parse(JSON.parse(record.value))
  const callback = requireMobileAppLink(env, state.callbackURL)
  const code = await saveAuthorization(
    db,
    codeIdentifier,
    {
      sessionId,
      challenge: state.challenge,
      callbackURL: state.callbackURL,
    },
    codeTtlSeconds,
  )
  callback.searchParams.set("code", code)
  callback.searchParams.set("state", state.state)
  return callback
}

export async function consumeMobileCode(
  db: Database,
  input: z.output<typeof MobileCodeExchangeSchema>,
) {
  const [id, challenge] = await Promise.all([
    sha256Base64Url(input.code),
    sha256Base64Url(input.verifier),
  ])
  const [record] = await db
    .delete(verifications)
    .where(
      and(
        eq(verifications.id, id),
        eq(verifications.identifier, codeIdentifier),
        gt(verifications.expiresAt, sql`now()`),
        sql`${verifications.value}::jsonb ->> 'challenge' = ${challenge}`,
        sql`${verifications.value}::jsonb ->> 'callbackURL' = ${input.callbackURL}`,
      ),
    )
    .returning({ value: verifications.value })
  if (!record) throw ApiError.unauthorized()
  return codeValueSchema.parse(JSON.parse(record.value)).sessionId
}

export async function issueMobileToken(
  db: Database,
  env: Bindings,
  sessionId: string,
  refreshDeadline = new Date(Date.now() + mobileSessionSeconds * 1000),
) {
  const [active] = await db
    .select({ userId: sessions.userId, expiresAt: sessions.expiresAt })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(
      and(
        eq(sessions.id, sessionId),
        eq(users.status, "ACTIVE"),
        eq(users.emailVerified, true),
        gt(sessions.expiresAt, sql`now()`),
      ),
    )
  if (!active) throw ApiError.unauthorized()

  const issuedAt = Math.floor(Date.now() / 1000)
  const expiresIn = Math.min(
    JWT_LIFETIME_SECONDS,
    Math.floor(
      Math.min(active.expiresAt.getTime(), refreshDeadline.getTime()) / 1000,
    ) - issuedAt,
  )
  if (expiresIn < 1) throw ApiError.unauthorized()
  const { token } = await createAuth(env, db).api.signJWT({
    body: {
      payload: {
        sub: active.userId,
        sid: sessionId,
        iat: issuedAt,
        exp: issuedAt + expiresIn,
      },
    },
  })
  const refreshSeconds = Math.floor(
    (Math.min(refreshDeadline.getTime(), active.expiresAt.getTime()) -
      Date.now()) /
      1000,
  )
  if (refreshSeconds < 1) throw ApiError.unauthorized()
  const refreshToken = await saveAuthorization(
    db,
    refreshIdentifier,
    {
      sessionId,
      callbackURL: requireMobileAppLink(env).href,
    },
    refreshSeconds,
  )
  return {
    accessToken: token,
    refreshToken,
    expiresIn,
    tokenType: "Bearer" as const,
  }
}

export async function rotateMobileToken(
  db: Database,
  env: Bindings,
  refreshToken: string,
) {
  const id = await sha256Base64Url(refreshToken)
  const [record] = await db
    .delete(verifications)
    .where(
      and(
        eq(verifications.id, id),
        eq(verifications.identifier, refreshIdentifier),
        gt(verifications.expiresAt, sql`now()`),
        sql`${verifications.value}::jsonb ->> 'callbackURL' = ${requireMobileAppLink(env).href}`,
      ),
    )
    .returning({
      value: verifications.value,
      expiresAt: verifications.expiresAt,
    })
  if (!record) throw ApiError.unauthorized()
  return issueMobileToken(
    db,
    env,
    codeValueSchema.parse(JSON.parse(record.value)).sessionId,
    record.expiresAt,
  )
}
