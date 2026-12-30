import Form from "next/form"
import Link from "next/link"

import { DirectoryFilterSelect } from "@/components/shared/directory-filter-form"
import { correctionTargetOptions } from "@/constants/correction.constant"
import { getCorrectionChildOptions } from "@/services/correction.service"
import { searchDirectory } from "@/services/search.service"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { Button } from "@arogdisha/ui/components/ui/button"

function targetHref(type: string, slug?: string, item?: string) {
  const query = new URLSearchParams({ type })
  if (slug) query.set("slug", slug)
  if (item) query.set("item", item)
  return `/corrections?${query}#correction-fields`
}

export async function CorrectionTargetPicker({
  type,
  slug,
  item,
  q,
}: {
  type?: string
  slug?: string
  item?: string
  q?: string
}) {
  const option = correctionTargetOptions.find((option) => option.value === type)
  const search = q?.trim().slice(0, 120)
  const showResults = option?.entity && search && !slug
  const showChildren = option?.child && (!option.entity || slug)
  const results = showResults
    ? await searchDirectory(search, option.entity)
    : []
  const children = showChildren
    ? await getCorrectionChildOptions(option.value, slug)
    : []

  return (
    <section
      className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-6 lg:col-span-8"
      aria-labelledby="correction-target-heading"
    >
      <h2
        id="correction-target-heading"
        className="text-xl font-semibold text-primary"
      >
        প্রকাশিত রেকর্ড বেছে নিন
      </h2>
      <Form action="/corrections" className="grid gap-4 sm:grid-cols-2">
        <DirectoryFilterSelect
          key={type}
          name="type"
          label="সংশোধনের বিভাগ"
          value={option?.value}
          options={[
            { value: "", label: "বিভাগ নির্বাচন করুন" },
            ...correctionTargetOptions,
          ]}
        />
        <FormInput
          name="q"
          label="ডাক্তার বা প্রতিষ্ঠানের নাম"
          defaultValue={search}
          maxLength={120}
          placeholder="যেমন: ক্লিনিক, হাসপাতাল বা ডাক্তারের নাম"
        />
        <Button type="submit" variant="outline" className="w-fit">
          রেকর্ড খুঁজুন
        </Button>
      </Form>
      {showResults ? (
        <ul className="space-y-2">
          {results.length ? (
            results.map((result) => (
              <li key={result.id}>
                <Link
                  className="inline-flex min-h-11 items-center text-action underline"
                  href={targetHref(option.value, result.slug)}
                >
                  {result.title}
                </Link>
              </li>
            ))
          ) : (
            <li>কোনো প্রকাশিত রেকর্ড পাওয়া যায়নি।</li>
          )}
        </ul>
      ) : null}
      {showChildren ? (
        <ul aria-label="প্রকাশিত উপ-রেকর্ড" className="space-y-2">
          {children.length ? (
            children.map((entry) => (
              <li key={entry.id}>
                <Link
                  aria-current={entry.id === item ? "true" : undefined}
                  className="inline-flex min-h-11 items-center text-action underline"
                  href={targetHref(option.value, slug, entry.id)}
                >
                  {entry.label}
                </Link>
              </li>
            ))
          ) : (
            <li>কোনো প্রকাশিত উপ-রেকর্ড পাওয়া যায়নি।</li>
          )}
        </ul>
      ) : null}
    </section>
  )
}
