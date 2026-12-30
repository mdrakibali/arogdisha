"use client"

import { useActionState, useRef } from "react"
import { PostCommentInputSchema, type PostComment } from "@arogdisha/contracts"
import { SendHorizontal } from "lucide-react"

import { MyMark } from "@/components/community/my-mark"
import { ActionForm } from "@/components/shared/action-form"
import { socialClient } from "@/lib/social-client"
import {
  fieldText,
  submitSocialForm,
  type SocialFormState,
} from "@/lib/social-form"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Textarea } from "@arogdisha/ui/components/ui/textarea"

export function CommentForm({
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
  const problem =
    state.errors?.body?.[0] ?? (state.success ? undefined : state.message)
  const problemId = `comment-problem-${postId}`

  return (
    <ActionForm action={action} state={state} className="space-y-1.5">
      <div className="flex items-start gap-2.5">
        <MyMark className="size-9 text-xs" />
        <Textarea
          ref={box}
          name="body"
          rows={1}
          maxLength={600}
          aria-label="আপনার কমেন্ট"
          aria-invalid={problem ? true : undefined}
          aria-describedby={problem ? problemId : undefined}
          placeholder="যা নিজে জানেন তা লিখুন। ওষুধের নাম বা ফোন নম্বর নয়।"
          className="field-sizing-content min-h-11 flex-1 resize-none rounded-2xl bg-muted px-3.5 py-2.5 text-base"
        />
        <Button
          type="submit"
          variant="action"
          size="icon"
          disabled={pending}
          aria-label="কমেন্ট পাঠান"
          className="rounded-full"
        >
          <SendHorizontal className="size-5" aria-hidden="true" />
        </Button>
      </div>
      {problem ? (
        <p
          id={problemId}
          role="alert"
          className="pl-11.5 text-sm text-destructive"
        >
          {problem}
        </p>
      ) : null}
    </ActionForm>
  )
}
