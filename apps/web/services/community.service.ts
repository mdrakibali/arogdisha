import { cache } from "react"
import type { CommunityPostQuery } from "@arogdisha/contracts"
import { z } from "zod"
import { notFound } from "next/navigation"

import { getPublicData, publicSocialClient } from "@/lib/api-client"

export const getCommunityPosts = (query: Partial<CommunityPostQuery> = {}) =>
  publicSocialClient().listPosts(query)

const SHOWN_NEEDS = 5

/** Blood requests that still wait. The page works without them. */
export const getOpenBloodNeeds = () =>
  getCommunityPosts({ kind: "BLOOD", open: "yes", limit: SHOWN_NEEDS }).then(
    ({ data }) => data,
    () => [],
  )

export const getCommunityPost = cache(async (id: string) => {
  if (!z.uuid().safeParse(id).success) notFound()
  return getPublicData(publicSocialClient().getPost(id))
})

export const getCommunityComments = (postId: string) =>
  getPublicData(publicSocialClient().listComments(postId))
