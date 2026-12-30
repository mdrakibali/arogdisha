"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { BLOOD_GROUPS, type UpazilaItem } from "@arogdisha/contracts"
import { cn } from "cn"

import { donationHref, type DonationQuery } from "@/lib/blood-donation"
import { bloodGroupLabel } from "@/lib/community"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"

const EVERYWHERE = "all"

/** Every change shows its result at once, so there is no search button. */
export function DonorFilters({
  query,
  upazilas,
}: {
  readonly query: DonationQuery
  readonly upazilas: readonly UpazilaItem[]
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const areas = [
    { value: EVERYWHERE, label: "উপজেলা: সব" },
    ...upazilas.map((item) => ({ value: item.slug, label: item.name })),
  ]

  function change(next: Partial<DonationQuery>) {
    startTransition(() =>
      router.push(donationHref({ ...query, ...next, page: 1 }), {
        scroll: false,
      }),
    )
  }

  return (
    <div
      aria-busy={pending}
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 lg:flex-row lg:items-center lg:justify-between"
    >
      <div
        role="group"
        aria-label="রক্তের গ্রুপ"
        className="grid grid-cols-4 gap-2 sm:flex sm:flex-wrap"
      >
        {[undefined, ...BLOOD_GROUPS].map((group) => {
          const active = group === query.group
          return (
            <Button
              key={group ?? EVERYWHERE}
              type="button"
              variant="outline"
              aria-pressed={active}
              onClick={() => change({ group })}
              className={cn(
                "min-w-13 px-3 text-base font-semibold",
                !group && "col-span-4 sm:col-span-1",
                active
                  ? "border-destructive bg-destructive text-white hover:bg-destructive/90 hover:text-white"
                  : "text-foreground",
              )}
            >
              {group ? bloodGroupLabel(group) : "সব গ্রুপ"}
            </Button>
          )
        })}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-base font-medium whitespace-nowrap text-foreground">
          <Checkbox
            checked={query.ready}
            onCheckedChange={(ready) => change({ ready })}
          />
          এখনই দিতে পারবেন
        </label>
        <Select
          items={areas}
          value={query.upazila ?? EVERYWHERE}
          onValueChange={(value) =>
            change({
              upazila: !value || value === EVERYWHERE ? undefined : value,
            })
          }
        >
          <SelectTrigger
            aria-label="উপজেলা"
            className="h-11 w-full px-3 text-base font-medium text-primary sm:w-48"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {areas.map((area) => (
              <SelectItem key={area.value} value={area.value}>
                {area.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
