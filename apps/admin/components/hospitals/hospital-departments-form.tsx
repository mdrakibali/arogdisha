"use client"

import { useActionState, useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { saveHospitalSection } from "@/actions/hospital.action"
import type { AdminActionState } from "@/lib/admin-action"
import type { AdminHospitalSectionsSchema } from "@arogdisha/contracts"
import type { z } from "zod"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { Button } from "@arogdisha/ui/components/ui/button"

import type { HospitalDepartmentDraft } from "@/types/admin.type"

type Sections = z.output<typeof AdminHospitalSectionsSchema>

const departmentDrafts = (sections?: Sections): HospitalDepartmentDraft[] =>
  sections?.departments.map((item) => ({
    ...item,
    floorOrBuilding: item.floorOrBuilding ?? "",
    opdHours: item.opdHours ?? "",
  })) ?? [{ id: "new-department", name: "", floorOrBuilding: "", opdHours: "" }]

export function HospitalDepartmentsForm({ sections }: { sections?: Sections }) {
  const [departments, setDepartments] = useState(() =>
    departmentDrafts(sections),
  )
  // Saved rows get new ids, so reload them without losing the save message.
  const [version, setVersion] = useState(sections?.version)
  if (version !== sections?.version) {
    setVersion(sections?.version)
    setDepartments(departmentDrafts(sections))
  }
  const [departmentState, departmentAction] = useActionState(
    saveHospitalSection.bind(null, sections?.facilityId, "departments"),
    { status: "idle" } satisfies AdminActionState,
  )
  return (
    <form
      action={departmentAction}
      className="space-y-5 rounded-xl border border-border bg-card p-6"
    >
      <input type="hidden" name="version" value={sections?.version ?? ""} />
      <input type="hidden" name="count" value={departments.length} />
      {departmentState.message && (
        <FormAlert
          variant={departmentState.status === "error" ? "error" : "success"}
          message={departmentState.message}
        />
      )}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-primary">
            বিভাগ ও বহির্বিভাগ সময়সূচি
          </h2>
          <p className="text-sm text-muted-foreground">
            প্রতিটি বিভাগের ভবন বা তলা এবং বহির্বিভাগের সময় লিখুন। জানা না থাকলে ঘর
            খালি রাখুন।
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() =>
            setDepartments((prev) => [
              ...prev,
              {
                id: `dept-${Date.now()}`,
                name: "",
                floorOrBuilding: "",
                opdHours: "",
              },
            ])
          }
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>বিভাগ যোগ</span>
        </Button>
      </div>

      {departments.map((dept, index) => (
        <div
          key={dept.id}
          className="grid gap-4 rounded-lg border border-border p-4 sm:grid-cols-3"
        >
          <FormInput
            id={`dept-name-${dept.id}`}
            name={`deptName-${index}`}
            label="বিভাগের নাম"
            defaultValue={dept.name}
            placeholder="যেমন: জরুরি বিভাগ"
          />
          <FormInput
            id={`dept-floor-${dept.id}`}
            name={`deptFloor-${index}`}
            label="ভবন / তলা"
            defaultValue={dept.floorOrBuilding}
            placeholder="যেমন: নিচতলা"
          />
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <FormInput
                id={`dept-hours-${dept.id}`}
                name={`deptHours-${index}`}
                label="বহির্বিভাগ সময়"
                defaultValue={dept.opdHours}
                placeholder="সকাল ৮:০০ – দুপুর ২:৩০"
              />
            </div>
            {departments.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="বিভাগ মুছুন"
                onClick={() =>
                  setDepartments((prev) => prev.filter((d) => d.id !== dept.id))
                }
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            ) : null}
          </div>
        </div>
      ))}

      <SubmitButton
        disabled={!sections}
        label="সংরক্ষণ করুন"
        pendingLabel="সংরক্ষণ হচ্ছে..."
      />
      {!sections && (
        <p className="text-sm text-muted-foreground">
          আগে হাসপাতালের মূল রেকর্ড সংরক্ষণ করুন।
        </p>
      )}
    </form>
  )
}
