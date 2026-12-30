import { ZodError, type z } from "zod"

/** Field errors keyed by field name. Fields of a repeated row use `<rowId>.<field>`. */
export function fieldErrors(error: ZodError) {
  const errors: Record<string, string> = {}
  for (const { path, message } of error.issues) {
    const field = path.map(String).join(".")
    if (field) errors[field] ??= message
  }
  return errors
}

/** The first error of a field that holds a list, such as a chamber schedule. */
export function nestedError(
  errors: Record<string, string> | undefined,
  field: string,
) {
  return Object.entries(errors ?? {}).find(
    ([key]) => key === field || key.startsWith(`${field}.`),
  )?.[1]
}

/**
 * Parses a form that holds a list of rows. A row error carries the row id
 * instead of its position, so it stays with the row when another is removed.
 */
export function parseWithRows<Schema extends z.ZodType>(
  schema: Schema,
  input: unknown,
  list: string,
  rowIds: readonly string[],
): z.output<Schema> {
  const result = schema.safeParse(input)
  if (result.success) return result.data
  throw new ZodError(
    result.error.issues.map((issue) => {
      const [name, index, ...field] = issue.path
      return name === list && typeof index === "number"
        ? { ...issue, path: [rowIds[index] ?? list, ...field] }
        : issue
    }),
  )
}
