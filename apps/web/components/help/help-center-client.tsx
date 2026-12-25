"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  Building2,
  HelpCircle,
  Pencil,
  Phone,
  ShieldAlert,
  Users,
} from "lucide-react"

import { DirectorySearch } from "@/components/shared/directory-search"
import { HELP_AREA_OPTIONS } from "@/constants/help.constant"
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
}

export function HelpCenterClient({ topics }: HelpCenterClientProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [submittedQuery, setSubmittedQuery] = useState("")
  const [selectedArea, setSelectedArea] = useState("all")

  const activeQuery = (searchQuery || submittedQuery).trim().toLowerCase()

  const filteredTopics = useMemo(() => {
    if (!activeQuery) return topics
    return topics.filter((topic) =>
      `${topic.title} ${topic.description} ${topic.keywords.join(" ")}`
        .toLowerCase()
        .includes(activeQuery),
    )
  }, [activeQuery, topics])

  function handleReset() {
    setSearchQuery("")
    setSubmittedQuery("")
    setSelectedArea("all")
  }

  return (
    <div className="bg-background">
      <DirectorySearch
        illustration="banner-help"
        headingId="help-center-heading"
        breadcrumb="সহায়তা"
        title="কীভাবে সাহায্য করতে পারি?"
        description="প্রয়োজনীয় নির্দেশনা, তথ্য সংশোধন ও মতামতের পথ খুঁজুন।"
        searchLabel="সহায়তার বিষয় লিখুন"
        searchQuery={searchQuery}
        selectedArea={selectedArea}
        areaOptions={HELP_AREA_OPTIONS}
        onSearchQueryChange={(value) => {
          setSearchQuery(value)
          if (!value.trim()) setSubmittedQuery("")
        }}
        onAreaChange={setSelectedArea}
        onSearchSubmit={() => setSubmittedQuery(searchQuery)}
        showContributeButton={false}
      />

      <section aria-labelledby="help-topics-heading" className="py-10">
        <div className="container">
          <h2 id="help-topics-heading" className="sr-only">
            সহায়তার বিষয়সমূহ
          </h2>

          {filteredTopics.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredTopics.map((topic) => {
                const Icon = TOPIC_ICONS[topic.icon]
                return (
                  <article
                    key={topic.id}
                    className="flex flex-col items-start gap-4 rounded-xl border border-border bg-card p-6"
                  >
                    <div className="space-y-1">
                      <h3 className="text-xl font-bold text-primary sm:text-2xl">
                        {topic.title}
                      </h3>
                      <p className="text-base text-muted-foreground">
                        {topic.description}
                      </p>
                    </div>

                    <Icon className="size-6 text-action" aria-hidden="true" />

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
            <div className="rounded-xl border border-border bg-muted/50 p-8 text-center">
              <p className="text-lg font-medium text-foreground">
                কোনো সহায়তার বিষয় পাওয়া যায়নি।
              </p>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleReset}
                className="mt-4 text-primary"
              >
                সব বিষয় দেখুন
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
