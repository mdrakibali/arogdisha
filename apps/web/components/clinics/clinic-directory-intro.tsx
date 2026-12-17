"use client"

import type { FormEvent } from "react"
import Link from "next/link"
import { Search } from "lucide-react"

import type { ClinicAreaOption } from "@/types/clinic.type"
import { Button, LinkButton } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"

interface ClinicDirectoryIntroProps {
  readonly searchQuery: string
  readonly selectedArea: string
  readonly areaOptions: readonly ClinicAreaOption[]
  readonly onSearchQueryChange: (value: string) => void
  readonly onAreaChange: (value: string) => void
  readonly onSearchSubmit: () => void
}

export function ClinicDirectoryIntro({
  searchQuery,
  selectedArea,
  areaOptions,
  onSearchQueryChange,
  onAreaChange,
  onSearchSubmit,
}: ClinicDirectoryIntroProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearchSubmit()
  }

  return (
    <section
      aria-labelledby="clinics-directory-heading"
      className="bg-muted py-9"
    >
      <div className="container space-y-3.5">
        <nav
          aria-label="ব্রেডক্রাম্ব"
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
        >
          <Link href="/" className="rounded-sm hover:text-primary">
            হোম
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">ক্লিনিক ও ডায়াগনস্টিক</span>
        </nav>

        <h1
          id="clinics-directory-heading"
          className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
        >
          ক্লিনিক ও ডায়াগনস্টিক খুঁজুন
        </h1>
        <p className="text-base text-muted-foreground sm:text-lg">
          পরীক্ষার তালিকা, ডায়াগনস্টিক ও ক্লিনিকের সেবা সম্পর্কে জেনে নিন।
        </p>

        <form
          role="search"
          aria-label="ক্লিনিক ও ডায়াগনস্টিক অনুসন্ধান"
          onSubmit={handleSubmit}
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
              aria-label="ক্লিনিক বা ডায়াগনস্টিকের নাম লিখুন"
              placeholder="ক্লিনিক বা ডায়াগনস্টিকের নাম লিখুন"
              className="h-11 border-0 bg-transparent px-0 text-base shadow-none focus-visible:ring-0"
            />
          </div>

          <Select
            value={selectedArea}
            onValueChange={(value) => {
              if (value !== null) onAreaChange(value)
            }}
          >
            <SelectTrigger
              aria-label="উপজেলা নির্বাচন করুন"
              className="h-12 w-full rounded-lg border-border bg-muted px-3 text-base font-medium text-primary lg:w-80"
            >
              <SelectValue>
                {areaOptions.find((option) => option.value === selectedArea)
                  ?.label ?? "উপজেলা: সব"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {areaOptions.map((option) => (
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

        <LinkButton href="/contribute" variant="outline" size="lg">
          নতুন তথ্য যোগ করুন
        </LinkButton>
      </div>
    </section>
  )
}
