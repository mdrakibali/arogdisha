import { sql } from "drizzle-orm"

import type { Database } from "../../db"
import { communityWriteLimits as limits } from "../../db/schema"
import { todayDhaka } from "../../utils/today-dhaka"

const POSTS_PER_DAY = 5

/** Uses one of the day's posts. False when none is left. */
export async function takePostTurn(
  db: Pick<Database, "execute">,
  userId: string,
) {
  const { rows } = await db.execute(sql`
    insert into ${limits} (user_id, window_started_at, requests, post_day, posts_on_day)
      values (${userId}, statement_timestamp(), 0, ${todayDhaka}, 1)
    on conflict (user_id) do update
    set post_day = excluded.post_day,
        posts_on_day = case
          when ${limits.postDay} = excluded.post_day then ${limits.postsOnDay} + 1
          else 1
        end
    where ${limits.postDay} is distinct from excluded.post_day
      or ${limits.postsOnDay} < ${POSTS_PER_DAY}
    returning user_id
  `)
  return rows.length === 1
}
