"use client"

import type { FormEvent } from "react"
import Link from "next/link"

import { LinkButton } from "@/components/shared/link-button"
import { Illustration } from "@/components/shared/illustration"
import type { DirectorySearchProps } from "@/types/filter.type"
import { SearchInput } from "@arogdisha/ui/components/common/search-input"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { Button } from "@arogdisha/ui/components/ui/button"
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
          className="relative flex flex-col gap-2.5 rounded-2xl border border-border bg-background p-2 shadow-sm transition-colors focus-within:border-action sm:gap-3 sm:p-2.5 lg:flex-row lg:items-center"
        >
          <SearchInput
            maxLength={120}
            value={searchQuery}
            onValueChange={onSearchQueryChange}
            aria-label={searchLabel}
            placeholder={searchLabel}
            enterKeyHint="search"
            className="flex-1"
            inputClassName="border-0 shadow-none focus-visible:ring-0"
          />

          {areaOptions ? (
            <Select
              value={selectedArea}
              onValueChange={(value) => {
                if (value) onAreaChange?.(value)
              }}
            >
              <SelectTrigger
                aria-label="উপজেলা বেছে নিন"
                className="h-12! w-full rounded-xl border-border bg-muted px-3 text-base font-medium text-primary lg:w-64"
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
          ) : null}

          <Button
            type="submit"
            variant="action"
            size="lg"
            className="h-12 w-full rounded-xl text-base lg:w-40"
          >
            সার্চ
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
      </div>
    </section>
  )
}
