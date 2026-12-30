import { sql } from "drizzle-orm"

import type { Database } from "../../../db"
import { contributions, reviews } from "../../../db/schema"
import {
  contributionTargetUpazila,
  reviewTargetUpazila,
} from "./moderation-target-area"

export function reviewTargetFields(db: Database) {
  const target = (field: "name" | "slug") => {
    const facilityColumn = sql.identifier(field)
    const doctorColumn = sql.identifier(field === "name" ? "full_name" : "slug")
    return sql<string | null>`case when ${reviews.targetType} = 'doctor'
      then (select ${doctorColumn} from doctors where id = ${reviews.targetId})
      else (select ${facilityColumn} from healthcare_facilities where id = ${reviews.targetId}) end`
  }
  return {
    targetName: target("name"),
    targetSlug: target("slug"),
    upazila: sql<
      string | null
    >`(select slug from upazilas where id = (${reviewTargetUpazila(db)}))`,
  }
}

export function contributionTargetFields(db: Database) {
  return {
    targetName: sql<string | null>`case ${contributions.targetEntityType}
      when 'doctor' then (select full_name from doctors where id = ${contributions.targetEntityId})
      when 'doctor_chamber' then (select chamber_name from doctor_chambers where id = ${contributions.targetEntityId})
      when 'ambulance' then (select name from ambulance_services where id = ${contributions.targetEntityId})
      when 'emergency_contact' then (select title from emergency_contacts where id = ${contributions.targetEntityId})
      when 'hospital_fee' then (select service_name from hospital_fees where id = ${contributions.targetEntityId})
      when 'blood_bank_service' then (select service_name from blood_bank_services where id = ${contributions.targetEntityId})
      when 'test_price' then (select medical_tests.name from test_prices join medical_tests on medical_tests.id = test_prices.test_id
        where test_prices.id = ${contributions.targetEntityId})
      else (select name from healthcare_facilities where id = ${contributions.targetEntityId}) end`,
    upazila: sql<
      string | null
    >`(select slug from upazilas where id = (${contributionTargetUpazila(db)}))`,
  }
}
