"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import {
  AssistantQuestionSchema,
  type AssistantGuide,
} from "@arogdisha/contracts"

import { AskField } from "@/components/assistant/ask-field"
import { AssistantAnswer } from "@/components/assistant/assistant-answer"
import { ActionForm } from "@/components/shared/action-form"
import { takeProblem } from "@/lib/assistant-handoff"
import { socialClient } from "@/lib/social-client"
import {
  fieldText,
  submitSocialForm,
  type SocialFormState,
} from "@/lib/social-form"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"

const EXAMPLES = [
  "ঠাকুরগাঁওয়ের গাইনির ভালো ডাক্তার কে?",
  "কম ভিজিটের গাইনি ডাক্তার",
  "আজ কোন কোন ডাক্তার বসবেন?",
  "বাচ্চার জ্বর, কোন ডাক্তার?",
  "কয়েক দিন ধরে হাঁটু ব্যথা",
  "আলট্রাসনোগ্রামের খরচ কত?",
  "O+ রক্ত লাগবে",
  "পীরগঞ্জে ক্লিনিক কোথায়?",
]

export function AssistantClient() {
  const [guide, setGuide] = useState<AssistantGuide | null>(null)
  const box = useRef<HTMLTextAreaElement>(null)
  const answer = useRef<HTMLDivElement>(null)
  const [state, action, pending] = useActionState(
    (_: SocialFormState, formData: FormData) =>
      submitSocialForm(
        AssistantQuestionSchema,
        { problem: fieldText(formData, "problem") ?? "" },
        async (input) => {
          const result = await socialClient.askAssistant(input)
          setGuide(result.data)
          return result
        },
      ),
    { success: false },
  )

  useEffect(() => {
    const problem = takeProblem()
    if (!problem || !box.current) return
    box.current.value = problem
    box.current.form?.requestSubmit()
  }, [])

  useEffect(() => {
    if (guide) answer.current?.focus()
  }, [guide])

  const examples = (
    <ul className="flex flex-wrap gap-2" aria-label="উদাহরণ">
      {EXAMPLES.map((example) => (
        <li key={example}>
          <button
            type="button"
            onClick={() => {
              if (!box.current) return
              box.current.value = example
              box.current.form?.requestSubmit()
            }}
            className="min-h-11 rounded-full border border-border bg-background px-3.5 py-1.5 text-left text-base text-primary transition-colors hover:border-action hover:text-action focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            {example}
          </button>
        </li>
      ))}
    </ul>
  )

  return (
    <div className="space-y-5">
      <ActionForm action={action} state={state} className="space-y-3">
        <AskField
          ref={box}
          id="assistant-problem"
          pending={pending}
          error={state.errors?.problem?.[0]}
        />
        {guide ? null : examples}
        {state.success ? null : <FormAlert state={state} />}
      </ActionForm>

      <div
        ref={answer}
        tabIndex={-1}
        aria-live="polite"
        className="scroll-mt-24 outline-none"
      >
        {guide ? <AssistantAnswer guide={guide} /> : null}
      </div>
      {guide?.topic === "other" ? (
        <div className="space-y-2">
          <p className="text-base text-muted-foreground">এভাবে লিখে দেখুন:</p>
          {examples}
        </div>
      ) : null}
    </div>
  )
}
