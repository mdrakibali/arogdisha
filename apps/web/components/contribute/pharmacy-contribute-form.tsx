"use client"

import type { UpazilaItem } from "@arogdisha/contracts"
import { DirectoryContributeForm } from "./directory-contribute-form"
import { FacilityBaseFields } from "./facility-base-fields"

export function PharmacyContributeForm({
  upazilas,
}: {
  upazilas: readonly UpazilaItem[]
}) {
  return (
    <DirectoryContributeForm
      category="pharmacy"
      fields={(state) => (
        <>
          <FacilityBaseFields
            fields={[
              "name",
              "upazilaSlug",
              "address",
              "phonePrimary",
              "phoneSecondary",
              "email",
              "googleMapsUrl",
            ]}
            upazilas={upazilas}
            state={state}
          />
          <FacilityBaseFields
            fields={["licenseNo", "openingHours", "dghsCode", "overview"]}
            upazilas={upazilas}
            state={state}
            labels={{ licenseNo: "প্রকাশিত ওষুধ বিক্রয় লাইসেন্স" }}
          />
        </>
      )}
    />
  )
}
