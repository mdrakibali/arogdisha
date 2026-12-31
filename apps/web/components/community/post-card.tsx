"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Check } from "lucide-react"
import type { CommunityPost, PostComment } from "@arogdisha/contracts"

import { AuthorLine } from "@/components/community/author-line"
import { BloodNeed } from "@/components/community/blood-need"
import { PostActions } from "@/components/community/post-actions"
import { PostComments } from "@/components/community/post-comments"
import { PostText } from "@/components/community/post-text"
import { ReportMenu } from "@/components/community/report-menu"
import { useSignedIn } from "@/components/shared/account-provider"
import { POST_KIND_LABEL } from "@/lib/community"
import { socialClient, socialErrorMessage } from "@/lib/social-client"
import { Button } from "@arogdisha/ui/components/ui/button"

const HELD_BACK: Partial<Record<CommunityPost["status"], string>> = {
  PENDING:
    "কয়েকজন এই পোস্ট নিয়ে জানিয়েছেন। অ্যাডমিন দেখা পর্যন্ত এটি শুধু আপনি দেখছেন।",
  HIDDEN: "অ্যাডমিন এই পোস্ট সরিয়ে রেখেছেন। এটি শুধু আপনি দেখছেন।",
}

type PostCardProps = {
  readonly post: CommunityPost
  readonly onChange: (post: CommunityPost) => void
  readonly onRemove: (id: string) => void
  /** On its own page the whole text shows and the comments are open. */
  readonly initialComments?: readonly PostComment[]
}

export function PostCard({
  post,
  onChange,
  onRemove,
  initialComments,
}: PostCardProps) {
  const signedIn = useSignedIn()
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [talking, setTalking] = useState(initialComments !== undefined)
  const [error, setError] = useState<string | null>(null)
  const path = `/community/${post.id}`
  const heldBack = HELD_BACK[post.status]

  async function update(send: () => Promise<{ data: CommunityPost }>) {
    if (!signedIn) {
      router.push(`/login?next=${encodeURIComponent(path)}`)
      return
    }
    setBusy(true)
    setError(null)
    try {
      onChange((await send()).data)
    } catch (cause) {
      setError(socialErrorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="group/post relative rounded-xl border border-border bg-card transition-colors hover:border-action/40">
      {!initialComments ? (
        <Link
          href={path}
          aria-label="পোস্টের বিস্তারিত দেখুন"
          className="absolute inset-0 z-0 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring"
        />
      ) : null}
      <div className="space-y-3 px-4 pt-4 pb-3 sm:px-5">
        <div className="flex items-start justify-between gap-2">
          <AuthorLine
            author={post.author}
            createdAt={post.createdAt}
            detail={[POST_KIND_LABEL[post.kind], post.upazilaName]
              .filter(Boolean)
              .join(", ")}
          />
          {signedIn ? (
            <div className="relative z-10">
              <ReportMenu
                target={{ targetType: "post", targetId: post.id }}
                isMine={post.isMine}
                onDelete={async () => {
                  await socialClient.removePost(post.id)
                  onRemove(post.id)
                }}
              />
            </div>
          ) : null}
        </div>
        {heldBack ? (
          <p className="rounded-lg bg-status-pending-bg px-3 py-2 text-sm text-status-pending">
            {heldBack}
          </p>
        ) : null}
        <BloodNeed post={post} />
        {post.body ? (
          <PostText text={post.body} full={initialComments !== undefined} />
        ) : null}
        {post.isResolved && post.kind !== "BLOOD" ? (
          <p className="flex items-center gap-1.5 text-base font-medium text-action">
            <Check className="size-4" aria-hidden="true" />
            উত্তর পাওয়া গেছে
          </p>
        ) : null}
        {post.isMine && !post.isResolved && post.kind !== "NOTICE" ? (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => update(() => socialClient.resolvePost(post.id))}
            className="relative z-10 gap-2 text-primary"
          >
            <Check className="size-4" aria-hidden="true" />
            {post.kind === "BLOOD" ? "রক্ত পেয়েছি" : "উত্তর পেয়েছি"}
          </Button>
        ) : null}
        {!initialComments ? (
          <div className="pt-0.5">
            <Link
              href={path}
              className="relative z-10 inline-flex items-center text-sm font-medium text-action hover:underline"
            >
              বিস্তারিত দেখুন →
            </Link>
          </div>
        ) : null}
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
      </div>

      <div className="relative z-10">
        <PostActions
          post={post}
          path={path}
          busy={busy}
          talking={talking}
          onHelpful={() =>
            update(() => socialClient.setHelpful(post.id, !post.markedHelpful))
          }
          onTalk={() => setTalking((open) => !open)}
        />
        {talking ? (
          <PostComments
            postId={post.id}
            initialComments={initialComments}
            onCount={(commentCount) => {
              if (commentCount !== post.commentCount)
                onChange({ ...post, commentCount })
            }}
          />
        ) : null}
        {talking && !initialComments ? (
          <p className="border-t border-border px-4 sm:px-5">
            <Link
              href={path}
              className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground hover:text-primary hover:underline"
            >
              পোস্টটি আলাদা পেজে খুলুন
            </Link>
          </p>
        ) : null}
      </div>
    </article>
  )
}
