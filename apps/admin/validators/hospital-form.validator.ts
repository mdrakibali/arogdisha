import {
  AdminHospitalSectionsUpdateSchema,
  type AdminHospitalSectionsSchema,
} from "@arogdisha/contracts"
import { toLatinDigits } from "@arogdisha/utils"
import type { z } from "zod"

import { parseWithRows } from "@/lib/form-errors"
import {
  formAmount,
  formRowIds,
  formText,
  optionalFormText,
} from "@/lib/form-values"

type Sections = z.output<typeof AdminHospitalSectionsSchema>

export function parseDepartmentsForm(form: FormData, expectedVersion: number) {
  const rowIds = formRowIds(form)
  return parseWithRows(
    AdminHospitalSectionsUpdateSchema,
    {
      expectedVersion,
      departments: rowIds.map((id, sortOrder) => ({
        name: formText(form, `${id}.name`),
        floorOrBuilding: optionalFormText(form, `${id}.floorOrBuilding`),
        opdHours: optionalFormText(form, `${id}.opdHours`),
        sortOrder,
      })),
    },
    "departments",
    rowIds,
  )
}

export function parseVisitorStepsForm(
  form: FormData,
  expectedVersion: number,
  saved: Sections["visitorSteps"],
) {
  const rowIds = formRowIds(form)
  const { visitorSteps = [] } = parseWithRows(
    AdminHospitalSectionsUpdateSchema,
    {
      expectedVersion,
      visitorSteps: rowIds.map((id, sortOrder) => {
        const existing = saved.find((step) => step.id === id)
        const removePhoto = formText(form, `${id}.removePhoto`) === "1"
        return {
          stepNumber: Number(toLatinDigits(formText(form, `${id}.stepNumber`))),
          title: formText(form, `${id}.title`),
          description: formText(form, `${id}.description`),
          photoFileId: removePhoto ? null : (existing?.photoFileId ?? null),
          imageAlt: removePhoto ? null : (existing?.imageAlt ?? null),
          sortOrder,
        }
      }),
    },
    "visitorSteps",
    rowIds,
  )
  return visitorSteps.map((step, index) => ({
    step,
    photo: form.get(`${rowIds[index]}.photo`),
  }))
}

export function parseFeesForm(
  form: FormData,
  expectedVersion: number,
  saved: Sections["fees"],
) {
  const rowIds = formRowIds(form)
  return parseWithRows(
    AdminHospitalSectionsUpdateSchema,
    {
      expectedVersion,
      fees: rowIds.map((id) => ({
        // The id keeps the fee's verification when its amount is unchanged.
        ...(saved.some((fee) => fee.id === id) ? { id } : {}),
        serviceName: formText(form, `${id}.serviceName`),
        feeBdt: formAmount(form, `${id}.feeBdt`),
        counterLocation: optionalFormText(form, `${id}.counterLocation`),
        sourceId: optionalFormText(form, `${id}.sourceId`),
      })),
    },
    "fees",
    rowIds,
  )
}
