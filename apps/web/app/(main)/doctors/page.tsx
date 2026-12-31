import type { Metadata } from "next"
import { z } from "zod"
import { WeekdaySchema } from "@arogdisha/contracts"
import { DoctorDirectoryClient } from "@/components/doctors/doctor-directory-client"
import { todayInDhaka } from "@/lib/chamber-schedule"
import { publicPageMetadata } from "@/lib/seo"
import { directoryQuery, queryValue, type RouteQuery } from "@/lib/route-query"
import { getDoctors } from "@/services/doctor.service"
import {
  getSpecialties,
  getUpazilas,
} from "@/services/directory-lookups.service"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: "ডাক্তার খুঁজুন | আরোগদিশা",
    description:
      "ঠাকুরগাঁও জেলার বিশেষজ্ঞ ডাক্তারদের চেম্বার, যোগ্যতা ও প্রকাশিত সময়সূচি অনুযায়ী খুঁজুন।",
    path: "/doctors",
  })
}

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const query = await searchParams
  const filters = directoryQuery(query)
  const [upazilas, specialties] = await Promise.all([
    getUpazilas(),
    getSpecialties(),
  ])
  const specialty = specialties.find(
    (item) => item.slug === queryValue(query.specialty),
  )?.slug
  const requestedDay = queryValue(query.day)
  const parsedDay = WeekdaySchema.safeParse(
    requestedDay === "today" ? todayInDhaka() : requestedDay,
  )
  const day = parsedDay.success ? parsedDay.data : undefined
  const sort = queryValue(query.sort) === "createdAt" ? "createdAt" : "name"
  const facilityId = z.uuid().safeParse(queryValue(query.facilityId)).data
  const order = queryValue(query.order) === "desc" ? "desc" : "asc"
  const result = await getDoctors({
    ...filters,
    specialty,
    day,
    sort,
    order,
    facilityId,
  })
  return (
    <DoctorDirectoryClient
      key={JSON.stringify(query)}
      items={result.data}
      meta={result.meta}
      query={{
        ...query,
        specialty,
        day,
        sort: query.sort ? sort : undefined,
        order: query.order ? order : undefined,
        facilityId,
      }}
      upazilas={upazilas}
      specialties={specialties}
    />
  )
}
