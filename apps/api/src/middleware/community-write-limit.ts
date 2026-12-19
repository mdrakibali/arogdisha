import { sql } from "drizzle-orm"
import { createMiddleware } from "hono/factory"

import type { Database } from "../db"
import { communityWriteLimits } from "../db/schema"
import type { AppContext } from "../types/env"
import { ApiError } from "../utils/apiError"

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
    if (!(await consumeCommunityWrite(db, user.id))) {
      c.header("Retry-After", "60")
      throw ApiError.tooManyRequests()
    }
    await next()
  },
)
