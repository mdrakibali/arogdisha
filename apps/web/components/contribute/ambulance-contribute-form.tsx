"use client"

import type { UpazilaItem } from "@arogdisha/contracts"
import { DirectoryContributeForm } from "./directory-contribute-form"
import { FacilityBaseFields } from "./facility-base-fields"

export function AmbulanceContributeForm({
  upazilas,
}: {
  upazilas: readonly UpazilaItem[]
}) {
  return (
    <DirectoryContributeForm
      category="ambulance"
      fields={(state) => (
        <>
          <FacilityBaseFields
            fields={[
              "name",
              "upazilaSlug",
              "address",
              "phonePrimary",
              "phoneSecondary",
            ]}
            upazilas={upazilas}
            state={state}
          />
          <FacilityBaseFields
            fields={["vehicleType", "coverageArea", "publishedFareBdt"]}
            upazilas={upazilas}
            state={state}
            labels={{ publishedFareBdt: "প্রকাশিত অ্যাম্বুলেন্স ভাড়া (৳)" }}
          />
        </>
      )}
    />
  )
}
