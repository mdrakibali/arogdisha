import { describe, expect, it } from "vitest"

import { FormAlert } from "../src/components/common/form-alert"
import { FormCheckbox } from "../src/components/common/form-checkbox"
import { FormInput } from "../src/components/common/form-input"
import { FormSelect } from "../src/components/common/form-select"
import { FormTextarea } from "../src/components/common/form-textarea"
import { SubmitButton } from "../src/components/common/submit-button"
import { Button, LinkButton, buttonVariants } from "../src/components/ui/button"
import { useActionForm } from "../src/hooks/use-action-form"
import {
  buildFieldDescribedBy,
  createFormActionError,
  createFormActionSuccess,
  createInitialFormState,
  createValidationErrorState,
  extractFormStrings,
  resolveFieldError,
} from "../src/lib/form-data"

describe("@arogdisha/ui foundation", () => {
  it("resolves single and array field errors consistently", () => {
    expect(resolveFieldError(undefined)).toBeUndefined()
    expect(resolveFieldError("দয়া করে নাম লিখুন")).toBe("দয়া করে নাম লিখুন")
    expect(resolveFieldError(["প্রথম ত্রুটি", "দ্বিতীয় ত্রুটি"])).toBe("প্রথম ত্রুটি")
  })

  it("builds accessible aria-describedby ids prioritizing errors over hints", () => {
    expect(
      buildFieldDescribedBy({
        inputId: "clinic-name",
        hint: "প্রতিষ্ঠানের পূর্ণ নাম লিখুন",
      }),
    ).toEqual({
      errorId: "clinic-name-error",
      hintId: "clinic-name-hint",
      describedBy: "clinic-name-hint",
    })

    expect(
      buildFieldDescribedBy({
        inputId: "clinic-name",
        hint: "প্রতিষ্ঠানের পূর্ণ নাম লিখুন",
        resolvedError: "নাম আবশ্যক",
        callerDescribedBy: "external-help",
      }),
    ).toEqual({
      errorId: "clinic-name-error",
      hintId: "clinic-name-hint",
      describedBy: "external-help clinic-name-error",
    })
  })

  it("extracts non-action string fields from FormData", () => {
    const data = new FormData()
    data.set("nameBn", "নমুনা ক্লিনিক")
    data.set("$ACTION_ID_123", "ignored")
    expect(extractFormStrings(data)).toEqual({ nameBn: "নমুনা ক্লিনিক" })
  })

  it("generates expected button variant and size classes", () => {
    expect(buttonVariants({ variant: "action", size: "lg" })).toContain(
      "bg-action",
    )
    expect(buttonVariants({ variant: "outline", size: "sm" })).toContain(
      "border-border",
    )
    expect(typeof Button).toBe("function")
    expect(typeof LinkButton).toBe("function")
    expect(typeof FormInput).toBe("function")
    expect(typeof FormTextarea).toBe("function")
    expect(typeof FormSelect).toBe("function")
    expect(typeof FormCheckbox).toBe("function")
    expect(typeof FormAlert).toBe("function")
    expect(typeof SubmitButton).toBe("function")
    expect(typeof useActionForm).toBe("function")
  })

  it("creates typed FormActionState envelopes for useActionState and useTransition", () => {
    expect(createInitialFormState()).toEqual({ success: false })

    const errState = createValidationErrorState<{ nameBn: string }>({
      fieldErrors: { nameBn: ["নাম আবশ্যক"] },
      inputs: { nameBn: "" },
    })
    expect(errState.success).toBe(false)
    expect(errState.errors?.nameBn).toEqual(["নাম আবশ্যক"])

    const failState = createFormActionError({ message: "সংযোগে সমস্যা হয়েছে" })
    expect(failState.success).toBe(false)
    expect(failState.message).toBe("সংযোগে সমস্যা হয়েছে")

    const okState = createFormActionSuccess({ message: "সফলভাবে জমা হয়েছে" })
    expect(okState.success).toBe(true)
    expect(okState.message).toBe("সফলভাবে জমা হয়েছে")
  })
})
