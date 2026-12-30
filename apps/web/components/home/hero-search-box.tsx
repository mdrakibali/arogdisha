"use client"

import { useRouter } from "next/navigation"

import { AskField } from "@/components/assistant/ask-field"
import { passProblem } from "@/lib/assistant-handoff"
import { fieldText } from "@/lib/social-form"

/** One box for any question. The answer opens on the assistant page. */
export function HeroSearchBox() {
  const router = useRouter()

  function ask(formData: FormData) {
    passProblem(fieldText(formData, "problem") ?? "")
    router.push("/assistant")
  }

  return (
    <form
      action={ask}
      role="search"
      aria-label="প্রশ্ন করুন"
      data-tour="ask"
      className="max-w-xl"
    >
      <AskField id="hero-question" />
    </form>
  )
}
