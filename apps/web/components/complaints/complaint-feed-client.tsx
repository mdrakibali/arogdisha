"use client"

import { useMemo, useState } from "react"
import Link from "next/link"

import { ComplaintCard } from "@/components/complaints/complaint-card"
import { ComplaintSubmissionForm } from "@/components/complaints/complaint-submission-form"
import { FilterSidebar } from "@/components/shared/filter-sidebar"
import { toggleFilterValue } from "@/lib/filter-utils"
import {
  COMPLAINT_FACILITY_FILTERS,
  COMPLAINT_SORT_OPTIONS,
  COMPLAINT_TOPIC_FILTERS,
} from "@/mocks/complaint.mock"
import type { PublicComplaintItem } from "@/types/complaint.type"
import type { FilterGroupConfig } from "@/types/filter.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"

type ComplaintFeedClientProps = {
  readonly items: readonly PublicComplaintItem[]
}

export function ComplaintFeedClient({ items }: ComplaintFeedClientProps) {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [draftFacilities, setDraftFacilities] = useState<string[]>([])
  const [draftTopics, setDraftTopics] = useState<string[]>([])
  const [appliedFacilities, setAppliedFacilities] = useState<string[]>([])
  const [appliedTopics, setAppliedTopics] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<"latest" | "oldest">("latest")
  const [reportedIds, setReportedIds] = useState<string[]>([])

  const filterGroups: readonly FilterGroupConfig[] = [
    {
      id: "complaint-facility",
      title: "প্রতিষ্ঠান",
      options: COMPLAINT_FACILITY_FILTERS,
      selectedIds: draftFacilities,
      onToggle: (id) =>
        setDraftFacilities((prev) => toggleFilterValue(prev, id)),
    },
    {
      id: "complaint-topic",
      title: "অভিযোগের ধরন",
      options: COMPLAINT_TOPIC_FILTERS,
      selectedIds: draftTopics,
      onToggle: (id) => setDraftTopics((prev) => toggleFilterValue(prev, id)),
    },
  ]

  function applyFilters() {
    setAppliedFacilities(draftFacilities)
    setAppliedTopics(draftTopics)
  }

  function resetFilters() {
    setDraftFacilities([])
    setDraftTopics([])
    setAppliedFacilities([])
    setAppliedTopics([])
  }

  const filteredItems = useMemo(() => {
    const matched = items.filter((item) => {
      if (
        appliedFacilities.length > 0 &&
        !appliedFacilities.includes(item.facilityType)
      ) {
        return false
      }
      if (
        appliedTopics.length > 0 &&
        !appliedTopics.includes(item.topicType)
      ) {
        return false
      }
      return true
    })

    return [...matched].sort((a, b) =>
      sortBy === "latest"
        ? a.orderIndex - b.orderIndex
        : b.orderIndex - a.orderIndex,
    )
  }, [appliedFacilities, appliedTopics, items, sortBy])

  return (
    <div className="bg-background">
      <section aria-labelledby="complaints-heading" className="bg-muted py-9">
        <div className="container space-y-4">
          <nav
            aria-label="ব্রেডক্রাম্ব"
            className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
          >
            <Link href="/" className="rounded-sm hover:text-primary">
              হোম
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">অভিযোগ</span>
          </nav>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <h1
                id="complaints-heading"
                className="text-3xl font-bold leading-tight text-primary sm:text-[46px]"
              >
                মানুষের অভিযোগ
              </h1>
              <p className="text-base text-muted-foreground sm:text-xl">
                ঠাকুরগাঁওয়ের স্বাস্থ্যসেবা নিয়ে প্রকাশিত অভিযোগ ও অভিজ্ঞতা
                পড়ুন।
              </p>
            </div>

            <Button
              type="button"
              variant="action"
              size="lg"
              aria-expanded={isFormOpen}
              onClick={() => setIsFormOpen((prev) => !prev)}
              className="w-full shrink-0 text-base sm:w-auto sm:px-6 sm:text-lg"
            >
              অভিযোগ যোগ করুন
            </Button>
          </div>
        </div>
      </section>

      {isFormOpen ? (
        <section aria-label="অভিযোগ জমা দেওয়ার ফর্ম" className="pt-8">
          <div className="container">
            <ComplaintSubmissionForm onClose={() => setIsFormOpen(false)} />
          </div>
        </section>
      ) : null}

      <section aria-labelledby="complaint-feed-heading" className="py-10">
        <div className="container grid items-start gap-6 lg:grid-cols-12">
          <FilterSidebar
            ariaLabel="অভিযোগ ফিল্টার"
            groups={filterGroups}
            onApply={applyFilters}
            onReset={resetFilters}
          />

          <div className="space-y-4 lg:col-span-9">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2
                id="complaint-feed-heading"
                className="text-2xl font-bold text-primary sm:text-[28px]"
              >
                সাম্প্রতিক প্রকাশিত অভিযোগ
              </h2>

              <Select
                value={sortBy}
                onValueChange={(value) => {
                  if (value === "latest" || value === "oldest") setSortBy(value)
                }}
              >
                <SelectTrigger
                  aria-label="তালিকা সাজানোর ধরন"
                  className="h-11 min-w-44 rounded-lg border-border bg-background px-4 text-base font-semibold text-primary"
                >
                  <SelectValue>
                    {COMPLAINT_SORT_OPTIONS.find(
                      (option) => option.value === sortBy,
                    )?.label ?? "সর্বশেষ"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {COMPLAINT_SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <p className="text-sm font-medium text-muted-foreground sm:text-base">
              প্রদর্শনী তথ্য — নিচের ঘটনাগুলো বাস্তব অভিযোগ নয়।
            </p>

            {filteredItems.length > 0 ? (
              <div className="space-y-4">
                {filteredItems.map((item) => (
                  <ComplaintCard
                    key={item.id}
                    item={item}
                    reported={reportedIds.includes(item.id)}
                    onReport={(id) =>
                      setReportedIds((prev) =>
                        prev.includes(id) ? prev : [...prev, id],
                      )
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-muted/50 p-8 text-center">
                <p className="text-lg font-medium text-foreground">
                  নির্বাচিত ফিল্টারে কোনো অভিযোগ পাওয়া যায়নি।
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={resetFilters}
                  className="mt-4 text-primary"
                >
                  ফিল্টার রিসেট করুন
                </Button>
              </div>
            )}

            <p className="text-sm text-muted-foreground sm:text-base">
              মতামত পর্যালোচনার পর প্রকাশিত হবে। প্রকাশিত অভিযোগ স্বাধীনভাবে
              প্রমাণিত ঘটনা নয়।
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

