"use client"

import { MessageCircle, ThumbsUp } from "lucide-react"
import { cn } from "cn"
import type { CommunityPost } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { ShareButton } from "@/components/shared/share-button"
import { bloodGroupLabel, POST_KIND_LABEL } from "@/lib/community"
import { Button } from "@arogdisha/ui/components/ui/button"

const actionStyle = "gap-2 rounded-lg px-1 text-base font-medium"

/** Counts first, then three equal buttons: like, comment, share. */
export function PostActions({
  post,
  path,
  busy,
  talking,
  onHelpful,
  onTalk,
}: {
  readonly post: CommunityPost
  readonly path: string
  readonly busy: boolean
  readonly talking: boolean
  readonly onHelpful: () => void
  readonly onTalk: () => void
}) {
  return (
    <>
      {post.helpfulCount || post.commentCount ? (
        <p className="flex justify-between gap-3 px-4 pb-2.5 text-sm text-muted-foreground sm:px-5">
          <span>
            {post.helpfulCount
              ? `${toBengaliNumber(post.helpfulCount)}টি লাইক`
              : null}
          </span>
          <span>
            {post.commentCount
              ? `${toBengaliNumber(post.commentCount)}টি কমেন্ট`
              : null}
          </span>
        </p>
      ) : null}
      <div className="mx-4 grid grid-cols-3 gap-1 border-t border-border py-1 sm:mx-5">
        <Button
          type="button"
          variant="ghost"
          disabled={busy}
          aria-pressed={post.markedHelpful}
          onClick={onHelpful}
          className={cn(
            actionStyle,
            post.markedHelpful ? "text-action" : "text-muted-foreground",
          )}
        >
          <ThumbsUp
            className={cn("size-5", post.markedHelpful && "fill-current")}
            aria-hidden="true"
          />
          লাইক
        </Button>
        <Button
          type="button"
          variant="ghost"
          aria-expanded={talking}
          onClick={onTalk}
          className={cn(actionStyle, "text-muted-foreground")}
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          কমেন্ট
        </Button>
        <ShareButton
          title={
            post.blood
              ? `${bloodGroupLabel(post.blood.bloodGroup)} রক্ত লাগবে: ${post.blood.place}`
              : POST_KIND_LABEL[post.kind]
          }
          path={path}
          label="শেয়ার"
          variant="ghost"
          className={cn(actionStyle, "text-muted-foreground")}
        />
      </div>
    </>
  )
}
