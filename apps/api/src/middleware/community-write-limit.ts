import { sql } from "drizzle-orm"
import { createMiddleware } from "hono/factory"

import type { Database } from "../db"
import { communityWriteLimits } from "../db/schema"
import { getCredential } from "../lib/auth/credentials"
import type { AppContext } from "../types/env"
import { ApiError } from "../utils/apiError"
import { enforceRateLimit } from "./rate-limit"
import { verifyTurnstile } from "./turnstile.middleware"

const requestsPerMinute = 30

export async function consumeCommunityWrite(
  db: Pick<Database, "execute">,
  userId: string,
) {
  const { rows } = await db.execute<{ requests: number }>(sql`
    insert into ${communityWriteLimits} (user_id, window_started_at, requests)
      values (${userId}, statement_timestamp(), 1)
    on conflict (user_id) do update
    set window_started_at = case
          when ${communityWriteLimits.windowStartedAt} <= statement_timestamp() - interval '1 minute'
            then statement_timestamp()
          else ${communityWriteLimits.windowStartedAt}
        end,
        requests = case
          when ${communityWriteLimits.windowStartedAt} <= statement_timestamp() - interval '1 minute'
            then 1
          else ${communityWriteLimits.requests} + 1
        end
    where ${communityWriteLimits.windowStartedAt} <= statement_timestamp() - interval '1 minute'
      or ${communityWriteLimits.requests} < ${requestsPerMinute}
    returning requests
  `)
  return rows.length === 1
}

export const limitCommunityWrites = createMiddleware<AppContext>(
  async (c, next) => {
    const user = c.get("user")
    const db = c.get("db")
    if (!user || !db) throw ApiError.unauthorized()
    const review = c.req.path.split("/")[3] === "reviews"
    // A new correction is submitted through the contributions POST endpoint.
    // Treat that POST as a shared ceiling before parsing or accepting its body.
    await enforceRateLimit(c, review ? "review" : "contribution")
    const correction =
      !review &&
      (c.req.method === "PATCH" ||
        (c.req.method === "POST" &&
          c.req.path === "/api/v1/contributions" &&
          (await c.req.json<{ category?: unknown }>().catch(() => null))
            ?.category === "correction"))
    if (correction) await enforceRateLimit(c, "correction")
    if (!(await consumeCommunityWrite(db, user.id))) {
      c.header("Retry-After", "60")
      throw ApiError.tooManyRequests()
    }
    const credential = getCredential(c)
    if (
      credential?.type === "cookie" &&
      (c.req.method === "POST" || correction) &&
      // One tap on the person's own or a waiting entry, with no form around it.
      !/\/(withdraw|votes)$/.test(c.req.path)
    ) {
      await verifyTurnstile(
        c,
        review ? "review" : correction ? "correction" : "contribution",
      )
    }
    await next()
  },
)

/** For small signed-in writes: posts, comments, saved items, donor contacts. */
export const limitSocialWrites = createMiddleware<AppContext>(
  async (c, next) => {
    const user = c.get("user")
    const db = c.get("db")
    if (!user || !db) throw ApiError.unauthorized()
    await enforceRateLimit(c, "contribution")
    if (!(await consumeCommunityWrite(db, user.id))) {
      c.header("Retry-After", "60")
      throw ApiError.tooManyRequests()
    }
    await next()
  },
)

/** For changes to the person's own profile and notification marks. */
export const limitAccountWrites = createMiddleware<AppContext>(
  async (c, next) => {
    await enforceRateLimit(c, "contribution")
    await next()
  },
)
