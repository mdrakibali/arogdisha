"use client"

import Form from "next/form"
import { useId } from "react"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import Link from "next/link"
import type { ReactNode } from "react"
import type { UpazilaItem } from "@arogdisha/contracts"

import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"

export function DirectoryFilterSelect({
  name,
  label,
  value,
  options,
}: {
  name: string
  label: string
  value?: string
  options: readonly { value: string; label: string }[]
}) {
  const id = useId()
  return (
    <FormSelect
      id={id}
      name={name}
      label={label}
      defaultValue={value ?? options[0]?.value}
      options={options}
    />
  )
}

export function DirectoryFilterForm({
  pathname,
  title,
  description,
  upazilas,
  upazila,
  q,
  search = true,
  children,
}: {
  pathname: string
  title: string
  description: string
  upazilas: readonly UpazilaItem[]
  upazila?: string
  q?: string
  search?: boolean
  children?: ReactNode
}) {
  return (
    <section className="bg-muted py-9" aria-labelledby="directory-heading">
      <div className="container space-y-4">
        <nav aria-label="ব্রেডক্রাম্ব" className="text-sm text-muted-foreground">
          <Link href="/" className="hover:underline">
            হোম
          </Link>{" "}
          / {title}
        </nav>
        <h1
          id="directory-heading"
          className="text-3xl font-bold text-primary sm:text-4xl"
        >
          {title}
        </h1>
        <p className="text-base text-muted-foreground sm:text-lg">
          {description}
        </p>
        <Form
          action={pathname}
          role="search"
          aria-label={title}
          className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4"
        >
          {search ? (
            <label className="grid min-w-52 flex-1 gap-1 text-sm font-medium text-primary">
              নাম দিয়ে খুঁজুন
              <Input
                type="search"
                name="q"
                className="min-h-11"
                defaultValue={q}
                maxLength={120}
              />
            </label>
          ) : null}
          <DirectoryFilterSelect
            name="upazila"
            label="উপজেলা"
            value={upazila}
            options={[
              { value: "", label: "সব উপজেলা" },
              ...upazilas.map((item) => ({
                value: item.slug,
                label: item.name,
              })),
            ]}
          />
          {children}
          <Button type="submit" variant="action" size="lg">
            অনুসন্ধান
          </Button>
          <Button variant="outline" size="lg" render={<Link href={pathname} />}>
            ফিল্টার মুছুন
          </Button>
        </Form>
      </div>
    </section>
  )
}
