"use client"

import type { UpazilaItem } from "@arogdisha/contracts"
import { DirectoryContributeForm } from "./directory-contribute-form"
import { FacilityBaseFields } from "./facility-base-fields"
import { newContributionFields } from "@/constants/contribution-fields.constant"
import { ServiceFeeListFields } from "./service-fee-list-fields"
import type { SelectOption } from "@/types/contribute.type"

export function ClinicContributeForm({
  upazilas,
  tests,
}: {
  upazilas: readonly UpazilaItem[]
  tests: readonly SelectOption[]
}) {
  return (
    <DirectoryContributeForm
      category="clinic"
      fields={(state) => (
        <>
          <FacilityBaseFields
            fields={newContributionFields.clinic}
            upazilas={upazilas}
            state={state}
          />
          <ServiceFeeListFields
            title="ক্লিনিকের সেবা ও পরীক্ষার ফি"
            description="সাধারণ সেবা যোগ করুন অথবা তালিকাভুক্ত পরীক্ষার প্রকাশিত ফি দিন।"
            tests={tests}
          />
        </>
      )}
    />
  )
}
