"use client"

import type { UpazilaItem } from "@arogdisha/contracts"
import { DirectoryContributeForm } from "./directory-contribute-form"
import { FacilityBaseFields } from "./facility-base-fields"
import { newContributionFields } from "@/constants/contribution-fields.constant"
import { ServiceFeeListFields } from "./service-fee-list-fields"

export function BloodBankContributeForm({
  upazilas,
}: {
  upazilas: readonly UpazilaItem[]
}) {
  return (
    <DirectoryContributeForm
      category="blood_bank"
      fields={(state) => (
        <>
          <FacilityBaseFields
            fields={newContributionFields.blood_bank}
            upazilas={upazilas}
            state={state}
          />
          <ServiceFeeListFields
            errors={state.errors}
            title="রক্ত পরিসঞ্চালন কেন্দ্রের সেবা ও ফি"
            description="রক্তের টেস্ট ও পরিসঞ্চালনের যে ফি জানেন, শুধু সেগুলো দিন। রক্ত বিক্রির কোনো তথ্য দেওয়া যাবে না।"
          />
        </>
      )}
    />
  )
}
