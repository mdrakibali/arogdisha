"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { filterBySearch } from "@arogdisha/utils"
import {
  Building2,
  Droplet,
  HelpCircle,
  Lock,
  MessageCircle,
  Pencil,
  Phone,
  ShieldAlert,
  Users,
} from "lucide-react"

import { EmptyState } from "@/components/shared/empty-state"
import { DirectorySearch } from "@/components/shared/directory-search"
import type { HelpTopicCardItem, HelpTopicIconKey } from "@/types/help.type"
import { Button } from "@arogdisha/ui/components/ui/button"

type HelpCenterClientProps = {
  readonly topics: readonly HelpTopicCardItem[]
}

const TOPIC_ICONS: Record<HelpTopicIconKey, typeof Building2> = {
  hospital: Building2,
  guidance: ShieldAlert,
  correction: Pencil,
  contribute: Users,
  emergency: Phone,
  faq: HelpCircle,
  community: MessageCircle,
  blood: Droplet,
  rules: Lock,
}

export function HelpCenterClient({ topics }: HelpCenterClientProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [submittedQuery, setSubmittedQuery] = useState("")

  const activeQuery = (searchQuery || submittedQuery).trim()

  const filteredTopics = useMemo(() => {
    if (!activeQuery) return topics
    return filterBySearch(
      topics,
      (topic) =>
        `${topic.title} ${topic.description} ${topic.keywords.join(" ")}`,
      activeQuery,
    )
  }, [activeQuery, topics])

  function handleReset() {
    setSearchQuery("")
    setSubmittedQuery("")
  }

  return (
    <div className="bg-background">
      <DirectorySearch
        illustration="banner-help"
        headingId="help-center-heading"
        breadcrumb="হেল্প"
        title="কীভাবে সাহায্য করতে পারি?"
        description="হাসপাতাল, রক্ত, তথ্য সংশোধন বা সাইটের নিয়ম, যা জানতে চান লিখুন।"
        searchLabel="হেল্পের বিষয় লিখুন"
        searchQuery={searchQuery}
        onSearchQueryChange={(value) => {
          setSearchQuery(value)
          if (!value.trim()) setSubmittedQuery("")
        }}
        onSearchSubmit={() => setSubmittedQuery(searchQuery)}
      />

      <section aria-labelledby="help-topics-heading" className="py-10">
        <div className="container">
          <h2 id="help-topics-heading" className="sr-only">
            যেসব বিষয়ে হেল্প পাবেন
          </h2>

          {filteredTopics.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredTopics.map((topic) => {
                const Icon = TOPIC_ICONS[topic.icon]
                return (
                  <article
                    key={topic.id}
                    className="flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-card p-5"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-action">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <div className="space-y-0.5">
                        <h3 className="text-xl font-bold text-primary">
                          {topic.title}
                        </h3>
                        <p className="text-base text-muted-foreground">
                          {topic.description}
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full text-base font-semibold text-primary sm:w-48"
                      render={<Link href={topic.href} />}
                    >
                      {topic.buttonLabel}
                    </Button>
                  </article>
                )
              })}
            </div>
          ) : (
            <EmptyState
              illustration="spot-search"
              title="এ নিয়ে কোনো সাহায্যের পেজ নেই"
            >
              <Button type="button" variant="outline" onClick={handleReset}>
                সব বিষয় দেখুন
              </Button>
            </EmptyState>
          )}
        </div>
      </section>
    </div>
  )
}
