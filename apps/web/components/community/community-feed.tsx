"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUp } from "lucide-react"
import type {
  CommunityPost,
  CommunityPostQuery,
  UpazilaItem,
} from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { PostCard } from "@/components/community/post-card"
import { WritePost } from "@/components/community/write-post"
import { useSignedIn } from "@/components/shared/account-provider"
import { EmptyState } from "@/components/shared/empty-state"
import { useRefresh } from "@/hooks/use-refresh"
import { mergePosts } from "@/lib/community"
import { socialClient, socialErrorMessage } from "@/lib/social-client"
import { Button } from "@arogdisha/ui/components/ui/button"

const REFRESH_MS = 15_000

type CommunityFeedProps = {
  readonly query: Pick<CommunityPostQuery, "kind" | "mine">
  /** Null when the list belongs to one person, so only the browser can ask. */
  readonly initialPosts: readonly CommunityPost[] | null
  readonly initialHasMore: boolean
  readonly upazilas: readonly UpazilaItem[]
  readonly startWriting: boolean
}

export function CommunityFeed({
  query,
  initialPosts,
  initialHasMore,
  upazilas,
  startWriting,
}: CommunityFeedProps) {
  const { kind, mine } = query
  const signedIn = useSignedIn()
  const [posts, setPosts] = useState(initialPosts ?? [])
  const [ready, setReady] = useState(initialPosts !== null)
  const [waiting, setWaiting] = useState<readonly CommunityPost[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(initialHasMore)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const end = useRef<HTMLDivElement>(null)
  /** Counts own changes, so an answer from before one is not used after it. */
  const changes = useRef(0)

  function putPost(post: CommunityPost) {
    changes.current += 1
    setPosts((current) => mergePosts(current, [post]))
  }

  /** Changes show at once. New posts wait, so the text being read stays put. */
  async function refresh() {
    const before = changes.current
    try {
      const { data } = await socialClient.listPosts({ kind, mine })
      if (changes.current !== before) return
      const newest = posts[0]?.createdAt ?? ""
      const known = new Set(posts.map((post) => post.id))
      setWaiting(
        data.filter((post) => !known.has(post.id) && post.createdAt > newest),
      )
      const fresh = new Map(data.map((post) => [post.id, post]))
      setPosts((current) => current.map((post) => fresh.get(post.id) ?? post))
    } catch {
      // The next round tries again. What is on the page stays readable.
    }
  }
  useRefresh(refresh, REFRESH_MS, ready)

  useEffect(() => {
    // The server renders the list for everyone, so own marks come after.
    if (!signedIn) return
    let active = true
    socialClient.listPosts({ kind, mine }).then(
      ({ data, meta }) => {
        if (!active) return
        setPosts((current) => mergePosts(current, data))
        setHasMore((more) => more || meta.hasMore)
        setReady(true)
      },
      (cause) => {
        if (!active) return
        setReady(true)
        if (mine) setError(socialErrorMessage(cause))
      },
    )
    return () => {
      active = false
    }
  }, [signedIn, kind, mine])

  async function loadMore() {
    setLoading(true)
    setError(null)
    try {
      const result = await socialClient.listPosts({
        kind,
        mine,
        page: page + 1,
      })
      setPosts((current) => mergePosts(current, result.data))
      setPage(page + 1)
      setHasMore(result.meta.hasMore)
    } catch (cause) {
      setError(socialErrorMessage(cause))
    } finally {
      setLoading(false)
    }
  }

  const mayLoad = hasMore && !loading && !error
  useEffect(() => {
    // The next ten come before the reader reaches the end.
    if (!mayLoad || !end.current) return
    const button = end.current.querySelector("button")
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) button?.click()
      },
      { rootMargin: "600px" },
    )
    watcher.observe(end.current)
    return () => watcher.disconnect()
  }, [mayLoad])

  return (
    <div className="space-y-3 sm:space-y-4">
      {mine ? null : (
        <WritePost
          kind={kind ?? "QUESTION"}
          startWriting={startWriting}
          upazilas={upazilas}
          onPosted={putPost}
        />
      )}

      <div aria-live="polite" className="sticky top-20 z-20 sm:top-32">
        {waiting.length ? (
          <Button
            type="button"
            variant="action"
            className="mx-auto flex gap-2 rounded-full px-5 text-base shadow-md"
            onClick={() => {
              setPosts((current) => mergePosts(current, waiting))
              setWaiting([])
              window.scrollTo({ top: 0 })
            }}
          >
            <ArrowUp className="size-4" aria-hidden="true" />
            {toBengaliNumber(waiting.length)}টি নতুন পোস্ট
          </Button>
        ) : null}
      </div>

      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onChange={putPost}
          onRemove={(id) =>
            setPosts((current) => current.filter((item) => item.id !== id))
          }
        />
      ))}

      {ready && !posts.length && !error ? (
        <EmptyState
          title={mine ? "আপনি এখনো কিছু লেখেননি" : "এখনো কোনো পোস্ট নেই"}
          description={
            mine
              ? "আপনার প্রশ্ন, খবর ও রক্তের পোস্ট এখানে জমা থাকবে।"
              : "ওপরের বাক্সে লিখুন। ঠাকুরগাঁওয়ের মানুষ দেখবেন ও উত্তর দেবেন।"
          }
        />
      ) : null}
      {error ? (
        <p role="alert" className="px-4 text-center text-base text-destructive">
          {error}
        </p>
      ) : null}
      <div ref={end} className="flex justify-center">
        {hasMore ? (
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            className="px-8 text-base"
            onClick={loadMore}
          >
            {loading ? "আরও পোস্ট আসছে" : "আরও দেখুন"}
          </Button>
        ) : null}
        {!ready ? (
          <p role="status" className="py-8 text-base text-muted-foreground">
            পোস্ট আসছে
          </p>
        ) : null}
      </div>
    </div>
  )
}
