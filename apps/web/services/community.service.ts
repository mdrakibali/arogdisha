import type { CommunityPostQuery } from "@arogdisha/contracts"
import { z } from "zod"
import { notFound } from "next/navigation"

import { getPublicData, publicSocialClient } from "@/lib/api-client"

export const getCommunityPosts = (query: Partial<CommunityPostQuery> = {}) =>
  publicSocialClient().listPosts(query)

export async function getCommunityPost(id: string) {
  if (!z.uuid().safeParse(id).success) notFound()
  return getPublicData(publicSocialClient().getPost(id))
}

export const getCommunityComments = (postId: string) =>
  getPublicData(publicSocialClient().listComments(postId))
