"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import type { CommunityPost, PostComment } from "@arogdisha/contracts"

import { PostCard } from "@/components/community/post-card"
import { useSignedIn } from "@/components/shared/account-provider"
import { useRefresh } from "@/hooks/use-refresh"
import { socialClient } from "@/lib/social-client"

const REFRESH_MS = 15_000

/** One post on its own page. Its comments refresh by themselves. */
export function PostThread({
  initialPost,
  initialComments,
}: {
  readonly initialPost: CommunityPost
  readonly initialComments: readonly PostComment[]
}) {
  const signedIn = useSignedIn()
  const router = useRouter()
  const [post, setPost] = useState(initialPost)
  /** Counts own changes, so an answer from before one is not used after it. */
  const changes = useRef(0)

  async function refresh() {
    const before = changes.current
    try {
      const { data } = await socialClient.getPost(initialPost.id)
      if (changes.current === before) setPost(data)
    } catch {
      // The next round tries again. What is on the page stays readable.
    }
  }
  useRefresh(refresh, REFRESH_MS)

  useEffect(() => {
    if (!signedIn) return
    let active = true
    socialClient.getPost(initialPost.id).then(
      ({ data }) => active && setPost(data),
      () => undefined,
    )
    return () => {
      active = false
    }
  }, [signedIn, initialPost.id])

  return (
    <PostCard
      post={post}
      initialComments={initialComments}
      onChange={(next) => {
        changes.current += 1
        setPost(next)
      }}
      onRemove={() => router.replace("/community")}
    />
  )
}
