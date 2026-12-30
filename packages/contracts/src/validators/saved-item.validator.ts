import { z } from "zod"

import { DEFAULT_PAGE_SIZE } from "../constants/pagination.constant"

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

/** All the bell needs until someone opens it. */
export const NotificationCountSchema = z
  .object({ unread: z.number().int().nonnegative() })
  .strict()

export const NotificationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(30).default(DEFAULT_PAGE_SIZE),
})
