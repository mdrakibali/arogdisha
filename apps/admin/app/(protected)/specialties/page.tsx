import Link from "next/link"
import {
  Plus,
  Stethoscope,
  HeartPulse,
  Baby,
  Bone,
  Brain,
  Eye,
  Activity,
  Pill,
} from "lucide-react"
import { Button } from "@arogdisha/ui/components/ui/button"
import { AdminDirectoryTableClient } from "@/components/shared/admin-directory-table-client"
import type { AdminSearchParams } from "@/lib/admin-query"
import { listCatalogSpecialties } from "@/services/catalog.service"

const specialtyIcons = {
  stethoscope: Stethoscope,
  "heart-pulse": HeartPulse,
  baby: Baby,
  bone: Bone,
  brain: Brain,
  eye: Eye,
  activity: Activity,
  pill: Pill,
}

export default async function AdminSpecialtiesPage({
  searchParams,
}: {
  searchParams: AdminSearchParams
}) {
  const result = await listCatalogSpecialties(searchParams)
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-primary sm:text-3xl">
            বিশেষজ্ঞতা ক্যাটালগ
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            ডাক্তার প্রোফাইলে সিলেক্ট করার জন্য আইকনসহ নিয়ন্ত্রিত বিশেষজ্ঞতার তালিকা
            পরিচালনা করুন।
          </p>
        </div>

        <Button
          size="default"
          className="gap-1.5"
          render={<Link href="/specialties/new" />}
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>বিশেষজ্ঞতা যোগ করুন</span>
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {result.data.map((item) => {
          const Icon =
            Object.entries(specialtyIcons).find(
              ([key]) => key === item.iconName,
            )?.[1] ?? Stethoscope
          return (
            <Link
              key={item.id}
              href={`/specialties/${item.id}`}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-action"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent/60 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-primary">
                  {item.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {item.id}
                </p>
              </div>
            </Link>
          )
        })}
      </div>

      <AdminDirectoryTableClient
        title="বিশেষজ্ঞতার তালিকা"
        description="নতুন ডাক্তার যোগ করার সময় এখান থেকে বিশেষজ্ঞতা নির্বাচন করা যাবে।"
        searchPlaceholder="বিশেষজ্ঞতার নাম বা স্লাগ খুঁজুন"
        nameColumnLabel="বিশেষজ্ঞতা"
        areaColumnLabel="পরিধি"
        codeColumnLabel="স্লাগ"
        addLabel="বিশেষজ্ঞতা যোগ করুন"
        addHref="/specialties/new"
        records={result.data}
        meta={result.meta}
        supportsArea={false}
        supportsStatus={false}
      />
    </div>
  )
}
