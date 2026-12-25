"use client"

import type { FormEvent } from "react"
import Link from "next/link"
import { Search } from "lucide-react"

import { LinkButton } from "@/components/shared/link-button"
import { Illustration } from "@/components/shared/illustration"
import type { DirectorySearchProps } from "@/types/filter.type"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"

export function DirectorySearch({
  headingId,
  breadcrumb,
  title,
  description,
  searchLabel,
  searchQuery,
  selectedArea,
  areaOptions,
  onSearchQueryChange,
  onAreaChange,
  onSearchSubmit,
  showContributeButton = true,
  contributeHref = "/contribute",
  extraAction,
  illustration = "banner-directory",
}: DirectorySearchProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearchSubmit()
  }

  return (
    <section
      aria-labelledby={headingId}
      className="overflow-hidden bg-muted py-5 sm:py-8"
    >
      <div className="container space-y-2.5 sm:space-y-3.5">
        <div className="grid items-end gap-x-8 md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
          <div className="space-y-2.5 self-center sm:space-y-3 md:pb-5">
            <PageBreadcrumb
              items={[{ label: "হোম", href: "/" }, { label: breadcrumb }]}
              LinkComponent={Link}
            />
            <h1
              id={headingId}
              className="text-2xl font-bold leading-tight text-primary sm:text-4xl"
            >
              {title}
            </h1>
            <p className="text-sm text-muted-foreground sm:text-lg">
              {description}
            </p>
          </div>
          {/* The scene stands on the search box. */}
          <Illustration
            name={illustration}
            priority
            className="hidden h-auto w-full md:-mb-3.5 md:block"
          />
        </div>

        <form
          role="search"
          aria-label={title}
          onSubmit={handleSubmit}
          className="relative flex flex-col gap-2.5 rounded-2xl border border-border bg-background p-2 shadow-sm sm:gap-3 sm:rounded-xl sm:p-2.5 lg:flex-row lg:items-center"
        >
          <div className="flex flex-1 items-center gap-2 px-2">
            <Search
              className="size-5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              maxLength={120}
              value={searchQuery}
              onChange={(event) => onSearchQueryChange(event.target.value)}
              aria-label={searchLabel}
              placeholder={searchLabel}
              className="h-11 min-w-0 flex-1 border-0 bg-transparent! px-1 text-base shadow-none! focus-visible:ring-0"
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
              className="h-11 w-full rounded-xl border-border bg-muted px-3 text-sm font-medium text-primary sm:h-12 sm:rounded-lg sm:text-base lg:w-80"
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
            className="min-h-11 w-full rounded-xl sm:rounded-md lg:w-48"
          >
            অনুসন্ধান
          </Button>
        </form>

        {extraAction ? (
          <div>
            <LinkButton
              href={extraAction.href}
              variant="outline"
              size="lg"
              target={extraAction.external ? "_blank" : undefined}
              rel={extraAction.external ? "noreferrer" : undefined}
              className="min-h-11 w-full text-primary sm:w-auto"
            >
              {extraAction.label}
            </LinkButton>
          </div>
        ) : null}

        {showContributeButton ? (
          <div>
            <Button
              variant="outline"
              size="lg"
              className="min-h-11 w-full text-primary sm:w-auto"
              render={<Link href={contributeHref} />}
            >
              নতুন তথ্য যোগ করুন
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  )
}
