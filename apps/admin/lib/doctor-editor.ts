import type { AdminChamberDraft } from "@/types/admin.type"

export function createEmptyChamber(index: number): AdminChamberDraft {
  return {
    id: `ch-${Date.now()}-${index}`,
    label: `চেম্বার ${index}`,
    isPrimary: index === 1,
    facilityName: "",
    days: "",
    startTime: "16:00",
    endTime: "20:00",
    feeAndPhone: "",
    sourceAndDate: "",
  }
}
