import type {
  AdminAmbulanceItem,
  AdminFacilityDetail,
} from "@arogdisha/contracts"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"

type AdminFacilityDetailFieldsProps = {
  readonly kind: AdminFacilityDetail["facilityType"] | "ambulance"
  readonly record?: AdminFacilityDetail | AdminAmbulanceItem
}

/** The optional contact and description fields of a facility or ambulance. */
export function AdminFacilityDetailFields({
  kind,
  record,
}: AdminFacilityDetailFieldsProps) {
  const facility = record && "facilityType" in record ? record : undefined
  const ambulance = record && "vehicleType" in record ? record : undefined
  const secondPhone = (
    <FormInput
      id="facility-phone-secondary"
      name="phoneSecondary"
      label="বিকল্প ফোন নম্বর (ঐচ্ছিক)"
      defaultValue={record?.phoneSecondary ?? ""}
    />
  )
  if (kind === "ambulance")
    return (
      <div className="grid gap-5 sm:grid-cols-3">
        {secondPhone}
        <FormInput
          id="ambulance-coverage"
          name="coverageArea"
          label="কোন এলাকায় যায় (ঐচ্ছিক)"
          defaultValue={ambulance?.coverageArea ?? ""}
          placeholder="যেমন: ঠাকুরগাঁও থেকে রংপুর"
        />
        <FormInput
          id="ambulance-fare"
          name="publishedFare"
          label="প্রকাশিত ভাড়া, টাকা (ঐচ্ছিক)"
          inputMode="decimal"
          defaultValue={ambulance?.publishedFareBdt ?? ""}
          hint="নিশ্চিত না হলে খালি রাখুন।"
        />
      </div>
    )
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        {secondPhone}
        <FormInput
          id="facility-email"
          name="email"
          type="email"
          label="ইমেইল (ঐচ্ছিক)"
          defaultValue={facility?.email ?? ""}
        />
      </div>
      <FormInput
        id="facility-hours"
        name="openingHours"
        label="খোলার সময় (ঐচ্ছিক)"
        defaultValue={facility?.openingHours ?? ""}
        placeholder="যেমন: প্রতিদিন সকাল ৮:০০ – রাত ১০:০০"
      />
      <FormTextarea
        id="facility-overview"
        name="overview"
        label="সংক্ষিপ্ত পরিচিতি (ঐচ্ছিক)"
        rows={3}
        defaultValue={facility?.overview ?? ""}
      />
    </>
  )
}
