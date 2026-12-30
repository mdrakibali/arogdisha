import { z } from "zod"

export const SavedEntityTypeSchema = z.enum([
  "doctor",
  "hospital",
  "clinic_diagnostic",
  "blood_bank",
  "pharmacy",
])

export const SavedItemInputSchema = z
  .object({ entityType: SavedEntityTypeSchema, entityId: z.uuid() })
  .strict()

export const SavedItemSchema = SavedItemInputSchema.extend({
  slug: z.string().min(1),
  title: z.string().min(1),
  detail: z.string().nullable(),
  phone: z.string().nullable(),
}).strict()

export const NotificationItemSchema = z
  .object({
    id: z.uuid(),
    title: z.string(),
    href: z.string().startsWith("/"),
    isRead: z.boolean(),
    createdAt: z.iso.datetime(),
  })
  .strict()

export const NotificationListSchema = z
  .object({
    unread: z.number().int().nonnegative(),
    items: z.array(NotificationItemSchema),
  })
  .strict()
