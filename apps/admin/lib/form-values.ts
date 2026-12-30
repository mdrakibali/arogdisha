import { toLatinDigits } from "@arogdisha/utils"

export const formText = (form: FormData, key: string) => {
  const value = form.get(key)
  return typeof value === "string" ? value.trim() : ""
}

/** An empty field means "no value", so clearing a field stores null. */
export const optionalFormText = (form: FormData, key: string) =>
  formText(form, key) || null

/** Phone numbers may be typed with Bangla digits. */
export const formPhone = (form: FormData, key: string) =>
  toLatinDigits(formText(form, key)) || null

/** Reads "১,২০০" or "1200 ৳". A missing amount stays null, never 0. */
export const parseAmount = (value: string) =>
  toLatinDigits(value).replace(/[,\s৳]/g, "") || null

export const formAmount = (form: FormData, key: string) =>
  parseAmount(formText(form, key))

/** The ids of the repeated rows in a form. Each row names its fields `<id>.<field>`. */
export const formRowIds = (form: FormData) =>
  form.getAll("rowId").filter((id): id is string => typeof id === "string")
