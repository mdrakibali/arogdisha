"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowUp, PenLine } from "lucide-react"
import { cn } from "cn"
import type { CommunityPost, PostKind, UpazilaItem } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { PostCard } from "@/components/community/post-card"
import { PostComposer } from "@/components/community/post-composer"
import { useSignedIn } from "@/components/shared/account-provider"
import { EmptyState } from "@/components/shared/empty-state"
import { useRefresh } from "@/hooks/use-refresh"
import { mergePosts, POST_KIND_LABEL } from "@/lib/community"
import { socialClient, socialErrorMessage } from "@/lib/social-client"
import { Button } from "@arogdisha/ui/components/ui/button"

const REFRESH_MS = 15_000
const TABS = [undefined, "QUESTION", "BLOOD", "NOTICE"] as const

export function CommunityFeed({
  kind,
  initialPosts,
  initialHasMore,
  upazilas,
  startWriting,
}: {
  readonly kind: PostKind | undefined
  readonly initialPosts: readonly CommunityPost[]
  readonly initialHasMore: boolean
  readonly upazilas: readonly UpazilaItem[]
  readonly startWriting: boolean
}) {
  const signedIn = useSignedIn()
  const router = useRouter()
  const [posts, setPosts] = useState(initialPosts)
  const [waiting, setWaiting] = useState<readonly CommunityPost[]>([])
  const [writing, setWriting] = useState(startWriting && signedIn)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(initialHasMore)
  const [error, setError] = useState<string | null>(null)

  /** Changes show at once. New posts wait, so the text being read stays put. */
  async function refresh() {
    try {
      const { data } = await socialClient.listPosts({ kind })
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
  useRefresh(refresh, REFRESH_MS)

  useEffect(() => {
    // The server renders the list for everyone, so own marks come after.
    if (!signedIn) return
    let active = true
    socialClient.listPosts({ kind }).then(
      ({ data }) => active && setPosts((current) => mergePosts(current, data)),
      () => undefined,
    )
    return () => {
      active = false
    }
  }, [signedIn, kind])

  async function loadMore() {
    setError(null)
    try {
      const result = await socialClient.listPosts({ kind, page: page + 1 })
      setPosts((current) => mergePosts(current, result.data))
      setPage(page + 1)
      setHasMore(result.meta.hasMore)
    } catch (cause) {
      setError(socialErrorMessage(cause))
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {writing ? (
        <PostComposer
          initialKind={kind ?? "QUESTION"}
          upazilas={upazilas}
          onPosted={(post) => {
            setPosts((current) => mergePosts(current, [post]))
            setWriting(false)
          }}
          onClose={() => setWriting(false)}
        />
      ) : (
        <button
          type="button"
          onClick={() =>
            signedIn
              ? setWriting(true)
              : router.push("/login?next=/community%3Fwrite%3D1")
          }
          className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-border bg-card px-4 text-left text-base text-muted-foreground transition-colors hover:border-action focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none sm:text-lg"
        >
          <PenLine className="size-5 shrink-0 text-action" aria-hidden="true" />
          প্রশ্ন করুন, রক্ত চান বা খবর জানান
        </button>
      )}

      <nav aria-label="পোস্টের ধরন" className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab ?? "all"}
            href={tab ? `/community?kind=${tab}` : "/community"}
            aria-current={tab === kind ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full border px-4 text-base font-medium transition-colors",
              tab === kind
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-primary hover:border-action",
            )}
          >
            {tab ? POST_KIND_LABEL[tab] : "সব"}
          </Link>
        ))}
      </nav>

      <div aria-live="polite">
        {waiting.length ? (
          <Button
            type="button"
            variant="action"
            size="lg"
            className="mx-auto flex gap-2 rounded-full px-5"
            onClick={() => {
              setPosts((current) => mergePosts(current, waiting))
              setWaiting([])
            }}
          >
            <ArrowUp className="size-4" aria-hidden="true" />
            নতুন {toBengaliNumber(waiting.length)}টি পোস্ট দেখুন
          </Button>
        ) : null}
      </div>

      {posts.length ? (
        posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onChange={(next) =>
              setPosts((current) => mergePosts(current, [next]))
            }
            onRemove={(id) =>
              setPosts((current) => current.filter((item) => item.id !== id))
            }
          />
        ))
      ) : (
        <EmptyState
          title="এখনো কোনো পোস্ট নেই"
          description="প্রথম প্রশ্নটি আপনিই করুন। আশপাশের মানুষ উত্তর দেবেন।"
        />
      )}
      {hasMore ? (
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="mx-auto flex px-8"
          onClick={loadMore}
        >
          আরও দেখুন
        </Button>
      ) : null}
      {error ? (
        <p role="alert" className="text-center text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
