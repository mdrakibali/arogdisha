import { DoctorDirectoryCard } from "@/components/doctors/doctor-directory-card"
import type { DoctorSummary, PaginationMeta } from "@arogdisha/contracts"
import { DirectoryPagination } from "@/components/shared/directory-pagination"
import type { RouteQuery } from "@/lib/route-query"

const sortOptions = [
  { value: "name:asc", label: "নাম (ক–হ)" },
  { value: "name:desc", label: "নাম (হ–ক)" },
  { value: "createdAt:desc", label: "সর্বশেষ যোগ" },
  { value: "createdAt:asc", label: "আগে যোগ হয়েছে" },
] as const
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"

interface DoctorDirectoryResultsProps {
  readonly doctors: readonly DoctorSummary[]
  readonly meta: PaginationMeta
  readonly query: RouteQuery
  readonly sortBy: string
  readonly onSortByChange: (value: string) => void
  readonly onReset: () => void
}

export function DoctorDirectoryResults({
  doctors,
  meta,
  query,
  sortBy,
  onSortByChange,
  onReset,
}: DoctorDirectoryResultsProps) {
  return (
    <div className="space-y-4 lg:col-span-9">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h2
          id="doctors-list-heading"
          className="text-2xl font-bold text-primary sm:text-[1.75rem]"
        >
          ডাক্তারদের তালিকা
        </h2>
        <Select
          value={sortBy}
          onValueChange={(value) => {
            if (value) {
              onSortByChange(value)
            }
          }}
        >
          <SelectTrigger
            aria-label="তালিকা সাজানোর ধরন"
            className="h-11 min-w-44 rounded-lg border-border bg-background px-4 text-base font-semibold text-primary"
          >
            <SelectValue>
              {sortOptions.find((option) => option.value === sortBy)?.label ??
                "নাম অনুযায়ী"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {doctors.length === 0 ? (
        <div className="space-y-3 rounded-xl border border-border bg-muted p-6 text-center">
          <p className="text-lg font-semibold text-primary">
            নির্বাচিত ফিল্টার অনুযায়ী কোনো প্রকাশিত ফলাফল পাওয়া যায়নি।
          </p>
          <Button type="button" variant="outline" onClick={onReset}>
            ফিল্টার রিসেট করুন
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {doctors.map((doctor) => (
            <DoctorDirectoryCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      )}

      <div className="space-y-1.5 rounded-xl border border-border bg-background p-5">
        <h3 className="text-xl font-semibold text-primary sm:text-2xl">
          তথ্য যাচাই
        </h3>
        <p className="text-sm text-muted-foreground sm:text-base">
          যোগাযোগ ও সেবার প্রাপ্যতা সরাসরি নিশ্চিত করুন।
        </p>
      </div>

      <DirectoryPagination
        showSinglePage
        pathname="/doctors"
        query={query}
        meta={meta}
      />
    </div>
  )
}
