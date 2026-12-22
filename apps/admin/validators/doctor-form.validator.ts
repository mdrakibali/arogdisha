import {
  AdminChamberInputSchema,
  WEEKDAY_LABEL_BN,
  WeekdaySchema,
} from "@arogdisha/contracts"

import { formText } from "@/lib/admin-action"

export function parseChamberForm(form: FormData, prefix = "", isActive = true) {
  const get = (field: string) => formText(form, `${prefix}${field}`)
  const startTimeDhaka = get("start")
  const endTimeDhaka = get("end")
  const days = get("days")
  const weekdays = days
    ? days.split(/[,،]+/).map((day) => {
        const value = day.trim()
        return WeekdaySchema.parse(
          Object.entries(WEEKDAY_LABEL_BN).find(
            ([, label]) => label === value,
          )?.[0] ?? value.toUpperCase(),
        )
      })
    : []
  const fee = get("fee").replace(/[০-৯]/g, (n) =>
    String("০১২৩৪৫৬৭৮৯".indexOf(n)),
  )
  return AdminChamberInputSchema.omit({ doctorId: true }).parse({
    chamberName: get("facility"),
    upazilaSlug: get("area"),
    serialPhone: get("phone") || null,
    visitFeeBdt: fee || null,
    isPrimary: form.get(`${prefix}primary`) === "on",
    isActive,
    slots: weekdays.map((weekday) => ({
      weekday,
      startTimeDhaka,
      endTimeDhaka,
      isActive: true,
    })),
  })
}
