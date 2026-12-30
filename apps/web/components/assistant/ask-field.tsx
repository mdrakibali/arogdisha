"use client"

import type { KeyboardEvent, Ref } from "react"
import { ArrowRight, Sparkles } from "lucide-react"

import { Button } from "@arogdisha/ui/components/ui/button"
import { Textarea } from "@arogdisha/ui/components/ui/textarea"

function sendOnEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
  if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing)
    return
  event.preventDefault()
  event.currentTarget.form?.requestSubmit()
}

/** The question box of the home page and the AI page. It lives in a form. */
export function AskField({
  ref,
  id,
  pending = false,
  error,
}: {
  readonly ref?: Ref<HTMLTextAreaElement>
  readonly id: string
  readonly pending?: boolean
  readonly error?: string
}) {
  const noteId = `${id}-note`
  return (
    <div className="relative rounded-2xl border border-action/30 bg-background p-3 shadow-sm transition-shadow focus-within:border-action focus-within:shadow-md sm:p-4">
      <Textarea
        ref={ref}
        id={id}
        name="problem"
        rows={2}
        maxLength={600}
        autoComplete="off"
        enterKeyHint="search"
        aria-label="কী জানতে চান, নিজের ভাষায় লিখুন"
        aria-describedby={noteId}
        aria-invalid={error ? true : undefined}
        placeholder="কী জানতে চান লিখুন। যেমন: দাঁতে ব্যথা, কোন ডাক্তার দেখাব?"
        onKeyDown={sendOnEnter}
        className="max-h-48 min-h-14 border-0 bg-transparent px-1 py-0.5 text-base sm:pr-10 leading-relaxed shadow-none focus-visible:ring-0 aria-invalid:ring-0 sm:text-lg md:text-lg"
      />
      <Sparkles
        aria-hidden="true"
        className="pointer-events-none absolute top-5 right-5 hidden size-6 fill-current text-action sm:block"
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <p
          id={noteId}
          role={error ? "alert" : undefined}
          className={
            error
              ? "text-sm text-destructive"
              : "text-sm leading-snug text-muted-foreground"
          }
        >
          {error ?? "AI উত্তর দেবে। নিজের নাম বা ফোন নম্বর লিখবেন না।"}
        </p>
        <Button
          type="submit"
          variant="action"
          size="lg"
          disabled={pending}
          className="shrink-0 gap-2 rounded-full pr-4 pl-5 text-base"
        >
          {pending ? "দেখছি..." : "জিজ্ঞেস করুন"}
          <ArrowRight className="size-5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
