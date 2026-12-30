"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import {
  PostCommentInputSchema,
  type CommunityPost,
  type PostComment,
} from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { AuthorLine } from "@/components/community/author-line"
import { PostCard } from "@/components/community/post-card"
import { ReportMenu } from "@/components/community/report-menu"
import { useSignedIn } from "@/components/shared/account-provider"
import { ActionForm } from "@/components/shared/action-form"
import { LinkButton } from "@/components/shared/link-button"
import { useRefresh } from "@/hooks/use-refresh"
import { socialClient } from "@/lib/social-client"
import {
  fieldText,
  submitSocialForm,
  type SocialFormState,
} from "@/lib/social-form"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"

const REFRESH_MS = 8_000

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
  const [comments, setComments] = useState(initialComments)

  async function refresh() {
    try {
      const [nextPost, nextComments] = await Promise.all([
        socialClient.getPost(post.id),
        socialClient.listComments(post.id),
      ])
      setPost(nextPost.data)
      setComments(nextComments.data)
    } catch {
      // The next round tries again. What is on the page stays readable.
    }
  }
  useRefresh(refresh, REFRESH_MS)

  useEffect(() => {
    if (!signedIn) return
    let active = true
    Promise.all([
      socialClient.getPost(initialPost.id),
      socialClient.listComments(initialPost.id),
    ]).then(
      ([nextPost, nextComments]) => {
        if (!active) return
        setPost(nextPost.data)
        setComments(nextComments.data)
      },
      () => undefined,
    )
    return () => {
      active = false
    }
  }, [signedIn, initialPost.id])

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PostCard
        post={post}
        full
        onChange={setPost}
        onRemove={() => router.replace("/community")}
      />

      <section aria-labelledby="comments-heading" className="space-y-3">
        <h2
          id="comments-heading"
          className="text-xl font-bold text-primary sm:text-2xl"
        >
          মন্তব্য
          {comments.length ? ` (${toBengaliNumber(comments.length)})` : ""}
        </h2>
        {comments.length ? (
          <ul className="space-y-3" aria-live="polite">
            {comments.map((comment) => (
              <li
                key={comment.id}
                className="space-y-2 rounded-2xl border border-border bg-card p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <AuthorLine
                    author={comment.author}
                    createdAt={comment.createdAt}
                  />
                  {signedIn ? (
                    <ReportMenu
                      target={{ targetType: "comment", targetId: comment.id }}
                      isMine={comment.isMine}
                      onDelete={async () => {
                        await socialClient.removeComment(comment.id)
                        setComments((current) =>
                          current.filter((item) => item.id !== comment.id),
                        )
                      }}
                    />
                  ) : null}
                </div>
                <p className="text-base leading-relaxed whitespace-pre-line text-foreground [overflow-wrap:anywhere]">
                  {comment.body}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-base text-muted-foreground">
            এখনো কেউ মন্তব্য করেননি। আপনি জানলে লিখুন।
          </p>
        )}
        {signedIn ? (
          <CommentForm postId={post.id} onAdded={setComments} />
        ) : (
          <LinkButton
            href={`/login?next=${encodeURIComponent(`/community/${post.id}`)}`}
            variant="outline"
            size="lg"
            className="text-primary"
          >
            মন্তব্য করতে লগইন করুন
          </LinkButton>
        )}
      </section>
    </div>
  )
}

function CommentForm({
  postId,
  onAdded,
}: {
  readonly postId: string
  readonly onAdded: (comments: readonly PostComment[]) => void
}) {
  const box = useRef<HTMLTextAreaElement>(null)
  const [state, action, pending] = useActionState(
    (_: SocialFormState, formData: FormData) =>
      submitSocialForm(
        PostCommentInputSchema,
        { body: fieldText(formData, "body") ?? "" },
        async ({ body }) => {
          const result = await socialClient.addComment(postId, body)
          onAdded(result.data)
          if (box.current) box.current.value = ""
          return result
        },
      ),
    { success: false },
  )
  return (
    <ActionForm
      action={action}
      state={state}
      className="space-y-3 rounded-2xl border border-border bg-card p-4"
    >
      <FormTextarea
        ref={box}
        id="comment-body"
        name="body"
        label="আপনার মন্তব্য"
        placeholder="যা নিজে জানেন বা দেখেছেন তা লিখুন। ফোন নম্বর বা ওষুধের নাম লিখবেন না।"
        rows={3}
        maxLength={600}
        error={state.errors?.body}
        required
      />
      {state.success ? null : <FormAlert state={state} />}
      <SubmitButton
        pending={pending}
        label="মন্তব্য করুন"
        pendingLabel="পাঠানো হচ্ছে..."
        size="lg"
      />
    </ActionForm>
  )
}
