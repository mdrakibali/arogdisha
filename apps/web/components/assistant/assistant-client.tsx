"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { cn } from "cn"
import {
  AssistantQuestionSchema,
  type AssistantGuide,
  type AssistantQuestion,
} from "@arogdisha/contracts"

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
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Button } from "@arogdisha/ui/components/ui/button"

const PATIENTS: readonly {
  readonly value: NonNullable<AssistantQuestion["patient"]>
  readonly label: string
}[] = [
  { value: "adult", label: "বড় মানুষ" },
  { value: "child", label: "শিশু" },
  { value: "pregnant", label: "গর্ভবতী" },
  { value: "elderly", label: "বয়স্ক" },
]

const EXAMPLES = [
  "কয়েক দিন ধরে হাঁটু ব্যথা, সিঁড়ি দিয়ে উঠতে কষ্ট হয়",
  "রাতে ঘুম হয় না, মন খারাপ থাকে",
  "চোখে ঝাপসা দেখি, পড়তে অসুবিধা হয়",
]

export function AssistantClient() {
  const [patient, setPatient] = useState(PATIENTS[0].value)
  const [guide, setGuide] = useState<AssistantGuide | null>(null)
  const box = useRef<HTMLTextAreaElement>(null)
  const answer = useRef<HTMLDivElement>(null)
  const [state, action, pending] = useActionState(
    (_: SocialFormState, formData: FormData) =>
      submitSocialForm(
        AssistantQuestionSchema,
        { problem: fieldText(formData, "problem") ?? "", patient },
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

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <ActionForm
        action={action}
        state={state}
        className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6"
      >
        <div
          role="group"
          aria-label="কার সমস্যা"
          className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {PATIENTS.map((item) => (
            <Button
              key={item.value}
              type="button"
              variant="outline"
              size="lg"
              aria-pressed={patient === item.value}
              onClick={() => setPatient(item.value)}
              className={cn(
                "rounded-lg text-primary",
                patient === item.value && "border-action bg-accent",
              )}
            >
              {item.label}
            </Button>
          ))}
        </div>
        <FormTextarea
          ref={box}
          id="assistant-problem"
          name="problem"
          label="কী সমস্যা হচ্ছে?"
          placeholder="নিজের ভাষায় লিখুন। কোথায় কষ্ট, কত দিন ধরে, কখন বাড়ে।"
          rows={4}
          maxLength={600}
          error={state.errors?.problem}
          hint="নাম, ফোন নম্বর বা পরিচয়পত্রের তথ্য লিখবেন না।"
          required
        />
        <ul className="flex flex-wrap gap-2" aria-label="উদাহরণ">
          {EXAMPLES.map((example) => (
            <li key={example}>
              <button
                type="button"
                onClick={() => {
                  if (box.current) box.current.value = example
                }}
                className="min-h-10 rounded-full border border-border bg-background px-3.5 py-1.5 text-left text-sm text-primary transition-colors hover:border-action focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
              >
                {example}
              </button>
            </li>
          ))}
        </ul>
        {state.success ? null : <FormAlert state={state} />}
        <SubmitButton
          pending={pending}
          label="কোন ডাক্তার দেখাব?"
          pendingLabel="দেখছি..."
          size="lg"
          className="w-full sm:w-auto sm:px-8"
        />
      </ActionForm>

      <div
        ref={answer}
        tabIndex={-1}
        aria-live="polite"
        className="scroll-mt-24 outline-none"
      >
        {guide ? <AssistantAnswer guide={guide} /> : null}
      </div>
    </div>
  )
}
