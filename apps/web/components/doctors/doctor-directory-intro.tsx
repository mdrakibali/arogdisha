"use client"

import type { FormEvent } from "react"
import Link from "next/link"
import { Search } from "lucide-react"

import type { DoctorUpazilaOption } from "@/types/doctor.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"

interface DoctorDirectoryIntroProps {
  readonly searchQuery: string
  readonly selectedUpazila: string
  readonly upazilaOptions: readonly DoctorUpazilaOption[]
  readonly onSearchQueryChange: (value: string) => void
  readonly onUpazilaChange: (value: string) => void
  readonly onSearchSubmit: () => void
}

export function DoctorDirectoryIntro({
  searchQuery,
  selectedUpazila,
  upazilaOptions,
  onSearchQueryChange,
  onUpazilaChange,
  onSearchSubmit,
}: DoctorDirectoryIntroProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearchSubmit()
  }

  return (
    <section
      aria-labelledby="doctors-directory-heading"
      className="bg-muted py-9"
    >
      <div className="container space-y-3.5">
        <nav
          aria-label="ব্রেডক্রাম্ব"
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            হোম
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">ডাক্তার</span>
        </nav>

        <h1
          id="doctors-directory-heading"
          className="text-3xl font-bold leading-tight text-primary sm:text-4xl lg:text-[2.875rem] lg:leading-[1.4]"
        >
          ডাক্তার খুঁজুন
        </h1>

        <p className="text-base text-muted-foreground sm:text-xl">
          বিশেষজ্ঞ বিভাগ, চেম্বার ও প্রকাশিত সময়সূচি অনুযায়ী খুঁজুন।
        </p>

        <form
          onSubmit={handleSubmit}
          role="search"
          aria-label="ডাক্তার অনুসন্ধান"
          className="flex flex-col gap-3 rounded-xl border border-border bg-background p-2.5 lg:flex-row lg:items-center"
        >
          <div className="flex flex-1 items-center gap-2 px-2">
            <Search
              className="size-5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchQueryChange(event.target.value)}
              aria-label="ডাক্তারের নাম, বিশেষজ্ঞ বিভাগ লিখুন"
              placeholder="ডাক্তারের নাম, বিশেষজ্ঞ বিভাগ লিখুন"
              className="h-11 border-0 bg-transparent px-0 text-base shadow-none focus-visible:ring-0 sm:text-lg"
            />
          </div>

          <Select
            value={selectedUpazila}
            onValueChange={(value) => {
              if (value !== null) onUpazilaChange(value)
            }}
          >
            <SelectTrigger
              aria-label="উপজেলা নির্বাচন করুন"
              className="h-12 w-full rounded-lg border-border bg-muted px-3 text-base font-medium text-primary lg:w-80"
            >
              <SelectValue>
                {upazilaOptions.find((opt) => opt.value === selectedUpazila)
                  ?.label ?? "উপজেলা: সব"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {upazilaOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="submit"
            variant="action"
            size="lg"
            className="w-full lg:w-48"
          >
            অনুসন্ধান
          </Button>
        </form>

        <div className="pt-0.5">
          <Button
            variant="outline"
            size="lg"
            className="bg-background text-primary"
            render={<Link href="/contribute" />}
          >
            নতুন তথ্য যোগ করুন
          </Button>
        </div>
      </div>
    </section>
  )
}

