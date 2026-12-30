import { z } from "zod"

import { DEFAULT_PAGE_SIZE } from "../constants/pagination.constant"
import { WeekdaySchema } from "../constants/weekday.constant"
import { ThakurgaonUpazilaSlugSchema } from "./facility.validator"

export const PaginationQuerySchema = z.object({
  page: z.coerce.number<number>().int().min(1).default(1),
  limit: z.coerce
    .number<number>()
    .int()
    .min(1)
    .max(100)
    .default(DEFAULT_PAGE_SIZE),
})

const order = z.enum(["asc", "desc"])
const upazila = ThakurgaonUpazilaSlugSchema.optional()

export const DirectoryListQuerySchema = PaginationQuerySchema.extend({
  upazila,
  q: z.string().trim().max(120).optional(),
})

export const DoctorListQuerySchema = DirectoryListQuerySchema.extend({
  specialty: z.string().trim().min(1).optional(),
  facilityId: z.uuid().optional(),
  day: WeekdaySchema.optional(),
  sort: z.enum(["name", "createdAt"]).default("name"),
  order: order.default("asc"),
})

export const TestListQuerySchema = DirectoryListQuerySchema.extend({
  category: z.enum(["blood", "imaging", "other"]).optional(),
  sort: z.enum(["name", "category"]).default("name"),
  order: order.default("asc"),
})

export const TestPricesQuerySchema = PaginationQuerySchema.extend({
  upazila,
  facilityId: z.uuid().optional(),
  published: z.literal("yes").optional(),
  sort: z.enum(["price", "facility"]).default("price"),
  order: order.default("asc"),
})

export const AmbulanceListQuerySchema = DirectoryListQuerySchema.extend({
  vehicleType: z.string().trim().max(60).optional(),
  coverageArea: z.string().trim().max(120).optional(),
  sort: z.enum(["name", "fare", "verified"]).optional(),
  order: order.optional(),
})
