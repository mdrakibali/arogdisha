import { AccountStatusSchema, UserRoleSchema } from "@arogdisha/contracts"
import { and, eq, gt, isNull, or } from "drizzle-orm"
import { z } from "zod"

import type { Database } from "../../db"
import { jwks, sessions, users } from "../../db/schema"
import type { AuthSession, AuthUser } from "../../types/env"
import {
  JWKS_GRACE_SECONDS,
  JWT_LIFETIME_SECONDS,
  type createAuth,
} from "./auth"

const claimsSchema = z.object({
  sub: z.string().min(1),
  sid: z.string().min(1),
  iat: z.number().int(),
  exp: z.number().int(),
})
const jwtHeaderSchema = z.object({
  alg: z.literal("ES256"),
  kid: z.string().min(1),
})

function parseJwtHeader(token: string) {
  try {
    const segment = token.split(".")[0]
    const decoded: unknown = JSON.parse(
      atob(segment.replace(/-/g, "+").replace(/_/g, "/")),
    )
    const header = jwtHeaderSchema.safeParse(decoded)
    return header.success ? header.data : null
  } catch {
    return null
  }
}

export async function resolveJwtSession(
  auth: ReturnType<typeof createAuth>,
  db: Database,
  token: string,
): Promise<{ user: AuthUser; session: AuthSession } | null> {
  const header = parseJwtHeader(token)
  if (!header) return null

  const { payload } = await auth.api.verifyJWT({ body: { token } })
  const claims = claimsSchema.safeParse(payload)
  if (!claims.success) return null
  const { sub, sid, iat, exp } = claims.data
  const now = new Date()
  if (
    exp <= iat ||
    exp - iat > JWT_LIFETIME_SECONDS ||
    iat > Math.floor(now.getTime() / 1000)
  ) {
    return null
  }

  const [result] = await db
    .select({
      user: users,
      session: {
        id: sessions.id,
        userId: sessions.userId,
        expiresAt: sessions.expiresAt,
      },
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .innerJoin(jwks, eq(jwks.id, header.kid))
    .where(
      and(
        eq(sessions.id, sid),
        eq(users.id, sub),
        gt(sessions.expiresAt, now),
        or(
          isNull(jwks.expiresAt),
          gt(
            jwks.expiresAt,
            new Date(now.getTime() - JWKS_GRACE_SECONDS * 1000),
          ),
        ),
      ),
    )
    .limit(1)
  return result ?? null
}

export async function resolveBetterAuthSession(
  auth: ReturnType<typeof createAuth>,
  headers: Headers,
): Promise<{ user: AuthUser; session: AuthSession } | null> {
  const result = await auth.api.getSession({
    headers,
    query: { disableRefresh: true },
  })
  if (!result) return null

  const role = UserRoleSchema.safeParse(result.user.role)
  const status = AccountStatusSchema.safeParse(result.user.status)
  if (!role.success || !status.success) return null

  const { id, userId, expiresAt } = result.session
  const { name, email, emailVerified, image, createdAt, updatedAt } =
    result.user
  return {
    user: {
      id: result.user.id,
      name,
      email,
      emailVerified,
      image,
      createdAt,
      updatedAt,
      role: role.data,
      status: status.data,
    },
    session: { id, userId, expiresAt },
  }
}
