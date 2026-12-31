"use client"

import { useEffect, useRef, useState } from "react"
import type { PostComment } from "@arogdisha/contracts"

import { CommentForm } from "@/components/community/comment-form"
import { PersonMark } from "@/components/community/person-mark"
import { ReportMenu } from "@/components/community/report-menu"
import { useSignedIn } from "@/components/shared/account-provider"
import { LinkButton } from "@/components/shared/link-button"
import { useRefresh } from "@/hooks/use-refresh"
import { contributorBadge, timeAgo } from "@/lib/community"
import { socialClient, socialErrorMessage } from "@/lib/social-client"
import { Skeleton } from "@arogdisha/ui/components/ui/skeleton"

const REFRESH_MS = 8_000

type PostCommentsProps = {
  readonly postId: string
  /** Given on the page of the post itself. In the feed they load when opened. */
  readonly initialComments?: readonly PostComment[]
  readonly onCount: (count: number) => void
}

export function PostComments({
  postId,
  initialComments,
  onCount,
}: PostCommentsProps) {
  const signedIn = useSignedIn()
  const [comments, setComments] = useState(initialComments ?? null)
  const [error, setError] = useState<string | null>(null)
  /** Counts own changes, so an answer from before one is not used after it. */
  const changes = useRef(0)
  const isComplete = initialComments !== undefined && !signedIn

  function show(next: readonly PostComment[]) {
    setComments(next)
    setError(null)
    onCount(next.length)
  }

  function showOwn(next: readonly PostComment[]) {
    changes.current += 1
    show(next)
  }

  async function refresh() {
    const before = changes.current
    try {
      const { data } = await socialClient.listComments(postId)
      if (changes.current === before) show(data)
    } catch (cause) {
      // What is already on the page stays readable. The next round tries again.
      if (!comments) setError(socialErrorMessage(cause))
    }
  }
  useRefresh(refresh, REFRESH_MS)

  useEffect(() => {
    // The server renders for everyone, so own marks also come from here.
    if (isComplete) return
    let active = true
    socialClient.listComments(postId).then(
      ({ data }) => active && setComments(data),
      (cause) => active && setError(socialErrorMessage(cause)),
    )
    return () => {
      active = false
    }
  }, [postId, isComplete])

  return (
    <section
      aria-label="কমেন্ট"
      className="space-y-3 border-t border-border px-4 py-4 sm:px-5"
    >
      {error && !comments ? (
        <p role="alert" className="text-base text-destructive">
          {error}
        </p>
      ) : null}
      {comments === null && !error ? (
        <div role="status" className="space-y-3">
          <span className="sr-only">কমেন্ট আসছে</span>
          {["w-3/5", "w-2/5"].map((width) => (
            <div key={width} className="flex items-start gap-2.5">
              <Skeleton className="size-9 shrink-0 rounded-full" />
              <Skeleton className={`h-14 rounded-2xl ${width}`} />
            </div>
          ))}
        </div>
      ) : null}
      {comments?.length === 0 ? (
        <p className="text-base text-muted-foreground">
          এখনো কেউ কমেন্ট করেননি। আপনি জানলে লিখুন।
        </p>
      ) : null}
      {comments?.length ? (
        <ul className="space-y-3" aria-live="polite">
          {comments.map((comment) => (
            <li key={comment.id} className="flex items-start gap-2.5">
              <PersonMark
                name={comment.author.name}
                image={comment.author.imageUrl}
                className="size-9 text-xs"
              />
              <div className="min-w-0">
                <div className="rounded-2xl rounded-tl-sm bg-muted px-3.5 py-2">
                  <p className="text-sm font-semibold text-foreground">
                    {comment.author.name}
                    <span className="ml-2 font-medium text-action">
                      {contributorBadge(comment.author.approvedContributions)}
                    </span>
                  </p>
                  <p className="text-base leading-relaxed whitespace-pre-line text-foreground [overflow-wrap:anywhere]">
                    {comment.body}
                  </p>
                </div>
                <time
                  dateTime={comment.createdAt}
                  suppressHydrationWarning
                  className="px-3.5 text-sm text-muted-foreground"
                >
                  {timeAgo(comment.createdAt)}
                </time>
              </div>
              {signedIn ? (
                <ReportMenu
                  target={{ targetType: "comment", targetId: comment.id }}
                  isMine={comment.isMine}
                  onDelete={async () => {
                    await socialClient.removeComment(comment.id)
                    showOwn(comments.filter((item) => item.id !== comment.id))
                  }}
                />
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {signedIn ? (
        <CommentForm postId={postId} onAdded={showOwn} />
      ) : (
        <LinkButton
          href={`/login?next=${encodeURIComponent(`/community/${postId}`)}`}
          variant="outline"
          className="text-primary"
        >
          কমেন্ট করতে লগইন করুন
        </LinkButton>
      )}
    </section>
  )
}
