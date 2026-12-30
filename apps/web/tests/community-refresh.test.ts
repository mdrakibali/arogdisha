import { describe, expect, it } from "vitest"
import type { CommunityPost } from "@arogdisha/contracts"

import { refreshPosts } from "../lib/community"

const post = (day: number, likes = 0) =>
  ({
    id: `p${day}`,
    helpfulCount: likes,
    createdAt: `2026-12-0${day}T00:00:00.000Z`,
  }) as CommunityPost
const ids = (posts: readonly CommunityPost[]) => posts.map(({ id }) => id)

describe("refreshing the community feed", () => {
  it("updates posts, sets new ones apart and drops deleted ones", () => {
    const { posts, waiting } = refreshPosts(
      [post(5), post(4), post(3)],
      [post(6), post(5, 2), post(3)],
      false,
    )
    expect(ids(posts)).toEqual(["p5", "p3"])
    expect(posts[0]?.helpfulCount).toBe(2)
    expect(ids(waiting)).toEqual(["p6"])
  })

  it("keeps older posts that the newest page does not reach", () => {
    const { posts } = refreshPosts(
      [post(5), post(4), post(2), post(1)],
      [post(5), post(4)],
      false,
    )
    expect(ids(posts)).toEqual(["p5", "p4", "p2", "p1"])
  })

  it("drops everything that is missing from a whole list", () => {
    expect(refreshPosts([post(2), post(1)], [post(2)], true).posts).toEqual([
      post(2),
    ])
    expect(refreshPosts([post(1)], [], true).posts).toEqual([])
    expect(ids(refreshPosts([], [post(1)], true).waiting)).toEqual(["p1"])
  })
})
