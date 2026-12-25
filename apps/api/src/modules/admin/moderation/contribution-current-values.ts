import type { ContributionTargetEntityTypeSchema } from "@arogdisha/contracts"
import { sql } from "drizzle-orm"
import type { z } from "zod"

import type { Database } from "../../../db"

export async function getContributionCurrentValues(
  db: Pick<Database, "execute">,
  kind: z.output<typeof ContributionTargetEntityTypeSchema>,
  id: string,
  version: number,
) {
  const query = (() => {
    switch (kind) {
      case "doctor":
        return sql`select jsonb_build_object('fullName', full_name, 'degrees', degrees,
          'bmdcRegistration', bmdc_registration, 'workplace', workplace) as fields
          from doctors where id = ${id} and version = ${version}
            and deleted_at is null and publication_status = 'PUBLISHED'`
      case "ambulance":
        return sql`select jsonb_build_object('name', item.name, 'phonePrimary', item.phone_primary,
          'phoneSecondary', item.phone_secondary, 'vehicleType', item.vehicle_type,
          'coverageArea', item.coverage_area, 'publishedFareBdt', item.published_fare_bdt,
          'address', place.address) as fields from ambulance_services item
          left join locations place on place.id = item.location_id
          where item.id = ${id} and item.version = ${version}
            and item.deleted_at is null and item.publication_status = 'PUBLISHED'`
      case "doctor_chamber":
        return sql`select jsonb_build_object('chamberName', item.chamber_name,
          'serialPhone', item.serial_phone, 'visitFeeBdt', item.visit_fee_bdt, 'address', place.address,
          'slots', (select coalesce(jsonb_agg(jsonb_build_object('weekday', slot.weekday,
              'startTimeDhaka', slot.start_time_dhaka, 'endTimeDhaka', slot.end_time_dhaka,
              'isActive', slot.is_active) order by slot.weekday, slot.start_time_dhaka), '[]'::jsonb)
            from doctor_chamber_slots slot where slot.chamber_id = item.id)) as fields
          from doctor_chambers item join doctors parent on parent.id = item.doctor_id
          left join locations place on place.id = item.location_id
          where item.id = ${id} and item.version = ${version} and item.is_active
            and parent.deleted_at is null and parent.publication_status = 'PUBLISHED'`
      case "test_price":
        return sql`select jsonb_build_object('priceBdt', price.price_bdt) as fields
          from test_prices price join healthcare_facilities facility on facility.id = price.facility_id
          where price.id = ${id} and price.version = ${version} and price.archived_at is null
            and facility.deleted_at is null and facility.publication_status = 'PUBLISHED'`
      case "emergency_contact":
        return sql`select jsonb_build_object('title', title, 'phone', phone) as fields
          from emergency_contacts where id = ${id} and version = ${version} and deleted_at is null`
      case "blood_bank_service":
        return sql`select jsonb_build_object('serviceFeeBdt', item.service_fee_bdt) as fields
          from blood_bank_services item join healthcare_facilities facility on facility.id = item.facility_id
          where item.id = ${id} and item.version = ${version}
            and facility.deleted_at is null and facility.publication_status = 'PUBLISHED'`
      case "hospital_fee":
        return sql`select jsonb_build_object('feeBdt', item.fee_bdt) as fields
          from hospital_fees item join healthcare_facilities facility on facility.id = item.facility_id
          where item.id = ${id} and item.version = ${version}
            and facility.deleted_at is null and facility.publication_status = 'PUBLISHED'`
      default:
        return sql`select jsonb_build_object('name', facility.name, 'phonePrimary', facility.phone_primary,
          'phoneSecondary', facility.phone_secondary, 'email', facility.email, 'overview', facility.overview,
          'openingHours', facility.opening_hours, 'dghsCode', facility.dghs_code, 'licenseNo', facility.license_no,
          'address', place.address, 'googleMapsUrl', place.google_maps_url) as fields
          from healthcare_facilities facility left join locations place on place.id = facility.location_id
          where facility.id = ${id} and facility.version = ${version}
            and facility.deleted_at is null and facility.publication_status = 'PUBLISHED'`
    }
  })()
  const { rows } = await db.execute<{ fields: Record<string, unknown> }>(query)
  return rows[0]?.fields ?? null
}
