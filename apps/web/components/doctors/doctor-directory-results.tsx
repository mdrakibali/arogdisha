import { DoctorDirectoryCard } from "@/components/doctors/doctor-directory-card"
import { DOCTOR_SORT_OPTIONS } from "@/mocks/doctor.mock"
import type { DoctorDirectoryItem, DoctorSortOption } from "@/types/doctor.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"

interface DoctorDirectoryResultsProps {
  readonly doctors: readonly DoctorDirectoryItem[]
  readonly sortBy: DoctorSortOption["value"]
  readonly onSortByChange: (value: DoctorSortOption["value"]) => void
  readonly onReset: () => void
}

export function DoctorDirectoryResults({
  doctors,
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
            if (value === "name" || value === "specialty") {
              onSortByChange(value)
            }
          }}
        >
          <SelectTrigger
            aria-label="তালিকা সাজানোর ধরন"
            className="h-11 min-w-44 rounded-lg border-border bg-background px-4 text-base font-semibold text-primary"
          >
            <SelectValue>
              {DOCTOR_SORT_OPTIONS.find((option) => option.value === sortBy)
                ?.label ?? "নাম অনুযায়ী"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {DOCTOR_SORT_OPTIONS.map((option) => (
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
            নির্বাচিত ফিল্টার অনুযায়ী কোনো ডাক্তার পাওয়া যায়নি।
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

      <nav
        aria-label="পৃষ্ঠা নেভিগেশন"
        className="flex items-center justify-center gap-2.5 pt-1"
      >
        <Button variant="outline" size="lg" className="text-primary" disabled>
          পূর্ববর্তী
        </Button>
        <Button variant="action" size="lg" className="w-14" aria-current="page">
          ১
        </Button>
        <Button variant="outline" size="lg" className="text-primary" disabled>
          পরবর্তী
        </Button>
      </nav>
    </div>
  )
}
