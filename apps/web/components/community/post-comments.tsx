"use client"

import { useEffect, useState } from "react"
import type { PostComment } from "@arogdisha/contracts"

import { CommentForm } from "@/components/community/comment-form"
import { PersonMark } from "@/components/community/person-mark"
import { ReportMenu } from "@/components/community/report-menu"
import { useSignedIn } from "@/components/shared/account-provider"
import { LinkButton } from "@/components/shared/link-button"
import { useRefresh } from "@/hooks/use-refresh"
import { contributorBadge, timeAgo } from "@/lib/community"
import { socialClient, socialErrorMessage } from "@/lib/social-client"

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

  function show(next: readonly PostComment[]) {
    setComments(next)
    setError(null)
    onCount(next.length)
  }

  async function refresh() {
    try {
      show((await socialClient.listComments(postId)).data)
    } catch (cause) {
      // What is already on the page stays readable. The next round tries again.
      if (!comments) setError(socialErrorMessage(cause))
    }
  }
  useRefresh(refresh, REFRESH_MS)

  useEffect(() => {
    // The server renders for everyone, so own marks also come from here.
    let active = true
    socialClient.listComments(postId).then(
      ({ data }) => active && setComments(data),
      (cause) => active && setError(socialErrorMessage(cause)),
    )
    return () => {
      active = false
    }
  }, [postId, signedIn])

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
        <p role="status" className="text-base text-muted-foreground">
          কমেন্ট আসছে
        </p>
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
                    show(comments.filter((item) => item.id !== comment.id))
                  }}
                />
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {signedIn ? (
        <CommentForm postId={postId} onAdded={show} />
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
