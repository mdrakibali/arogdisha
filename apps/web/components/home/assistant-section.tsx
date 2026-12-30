"use client"

import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"

import { passProblem } from "@/lib/assistant-handoff"
import { fieldText } from "@/lib/social-form"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"

/** Starts the "which doctor" page with what the person already typed. */
export function AssistantSection() {
  const router = useRouter()

  function start(formData: FormData) {
    passProblem(fieldText(formData, "problem") ?? "")
    router.push("/assistant")
  }

  return (
    <section
      aria-labelledby="home-assistant-heading"
      className="bg-primary py-7 text-primary-foreground sm:py-10"
    >
      <div className="container grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-10">
        <div className="space-y-1">
          <h2
            id="home-assistant-heading"
            className="text-2xl font-bold text-primary-foreground sm:text-3xl"
          >
            কোন ডাক্তার দেখাবেন, বুঝতে পারছেন না?
          </h2>
          <p className="text-base text-primary-foreground/85 sm:text-lg">
            সমস্যাটি লিখুন। কোন বিভাগে যাবেন ও সেখানে কোন ডাক্তার আছেন, জানিয়ে দেব।
          </p>
        </div>
        <form
          action={start}
          className="flex flex-col gap-2 rounded-2xl bg-background p-2 sm:flex-row sm:items-center"
        >
          <Input
            name="problem"
            aria-label="কী সমস্যা হচ্ছে"
            placeholder="যেমন: কয়েক দিন ধরে হাঁটু ব্যথা"
            maxLength={600}
            autoComplete="off"
            className="h-12 min-w-0 flex-1 border-0 bg-transparent! px-3 text-base text-foreground shadow-none! focus-visible:ring-2 sm:text-lg"
          />
          <Button
            type="submit"
            variant="action"
            size="lg"
            className="h-12 gap-2 rounded-xl px-6"
          >
            জেনে নিন
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </form>
      </div>
    </section>
  )
}
