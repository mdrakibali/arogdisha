"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Check, MessageCircle, ThumbsUp } from "lucide-react"
import { cn } from "cn"
import type { CommunityPost } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { AuthorLine } from "@/components/community/author-line"
import { BloodNeed } from "@/components/community/blood-need"
import { ReportMenu } from "@/components/community/report-menu"
import { useSignedIn } from "@/components/shared/account-provider"
import { ShareButton } from "@/components/shared/share-button"
import { POST_KIND_LABEL } from "@/lib/community"
import { socialClient, socialErrorMessage } from "@/lib/social-client"
import { Button } from "@arogdisha/ui/components/ui/button"

type PostCardProps = {
  readonly post: CommunityPost
  readonly onChange: (post: CommunityPost) => void
  readonly onRemove: (id: string) => void
  /** On its own page the whole text shows and the title is not a link. */
  readonly full?: boolean
}

export function PostCard({
  post,
  onChange,
  onRemove,
  full = false,
}: PostCardProps) {
  const signedIn = useSignedIn()
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const path = `/community/${post.id}`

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
    <article className="space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <AuthorLine author={post.author} createdAt={post.createdAt} />
        {signedIn ? (
          <ReportMenu
            target={{ targetType: "post", targetId: post.id }}
            isMine={post.isMine}
            onDelete={async () => {
              await socialClient.removePost(post.id)
              onRemove(post.id)
            }}
          />
        ) : null}
      </div>

      {post.status === "PENDING" ? (
        <p className="rounded-lg bg-status-pending-bg px-3 py-2 text-sm text-status-pending">
          কয়েকজন এই পোস্ট নিয়ে জানিয়েছেন। মডারেটর দেখা পর্যন্ত এটি শুধু আপনি দেখছেন।
        </p>
      ) : null}
      <BloodNeed post={post} />
      {post.body ? (
        <p
          className={cn(
            "text-base leading-relaxed whitespace-pre-line text-foreground [overflow-wrap:anywhere] sm:text-lg",
            !full && "line-clamp-6",
          )}
        >
          {post.body}
        </p>
      ) : null}
      <p className="text-sm text-muted-foreground">
        {POST_KIND_LABEL[post.kind]}
        {post.upazilaName ? ` · ${post.upazilaName}` : ""}
        {post.isResolved ? " · মিটে গেছে" : ""}
      </p>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
        <Button
          type="button"
          variant="ghost"
          size="lg"
          disabled={busy}
          aria-pressed={post.markedHelpful}
          onClick={() =>
            update(() => socialClient.setHelpful(post.id, !post.markedHelpful))
          }
          className={cn(
            "gap-2 px-3 text-primary",
            post.markedHelpful && "bg-accent text-action",
          )}
        >
          <ThumbsUp
            className={cn("size-4", post.markedHelpful && "fill-current")}
            aria-hidden="true"
          />
          কাজে লেগেছে
          {post.helpfulCount ? ` ${toBengaliNumber(post.helpfulCount)}` : ""}
        </Button>
        {full ? null : (
          <Button
            variant="ghost"
            size="lg"
            className="gap-2 px-3 text-primary"
            render={<Link href={path} />}
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            মন্তব্য
            {post.commentCount ? ` ${toBengaliNumber(post.commentCount)}` : ""}
          </Button>
        )}
        <ShareButton title={POST_KIND_LABEL[post.kind]} path={path} />
        {post.isMine && !post.isResolved && post.kind !== "NOTICE" ? (
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={busy}
            onClick={() => update(() => socialClient.resolvePost(post.id))}
            className="gap-2 rounded-lg text-primary"
          >
            <Check className="size-4" aria-hidden="true" />
            {post.kind === "BLOOD" ? "রক্ত পেয়েছি" : "উত্তর পেয়েছি"}
          </Button>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </article>
  )
}
