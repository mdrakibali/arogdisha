import type {
  AdminAmbulanceItem,
  AdminFacilityDetail,
} from "@arogdisha/contracts"
import { storedMapsUrl } from "@arogdisha/utils"
import { MapPointField } from "@arogdisha/ui/components/common/map-point-field"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"

type AdminFacilityDetailFieldsProps = {
  readonly kind: AdminFacilityDetail["facilityType"] | "ambulance"
  readonly record?: AdminFacilityDetail | AdminAmbulanceItem
  readonly codeLabel: string
  readonly errors?: Record<string, string>
}

/** The optional contact and description fields of a facility or ambulance. */
export function AdminFacilityDetailFields({
  kind,
  record,
  codeLabel,
  errors,
}: AdminFacilityDetailFieldsProps) {
  const facility = record && "facilityType" in record ? record : undefined
  const ambulance = record && "vehicleType" in record ? record : undefined
  const phones = (
    <>
      <FormInput
        id="facility-phone"
        name="phonePrimary"
        type="tel"
        label="ফোন নম্বর (ঐচ্ছিক)"
        defaultValue={record?.phonePrimary ?? ""}
        placeholder="যেমন: ০১৭১২-৩৪৫৬৭৮"
        error={errors?.phonePrimary}
      />
      <FormInput
        id="facility-phone-secondary"
        name="phoneSecondary"
        type="tel"
        label="বিকল্প ফোন নম্বর (ঐচ্ছিক)"
        defaultValue={record?.phoneSecondary ?? ""}
        placeholder="যেমন: ০১৮১২-৩৪৫৬৭৮"
        error={errors?.phoneSecondary}
      />
    </>
  )
  if (kind === "ambulance")
    return (
      <div className="grid gap-5 sm:grid-cols-2">
        {phones}
        <FormInput
          id="ambulance-vehicle"
          name="vehicleType"
          label="যানবাহনের ধরন (ঐচ্ছিক)"
          defaultValue={ambulance?.vehicleType ?? ""}
          placeholder="যেমন: সাধারণ বা আইসিইউ"
          error={errors?.vehicleType}
        />
        <FormInput
          id="ambulance-coverage"
          name="coverageArea"
          label="কোন এলাকায় যায় (ঐচ্ছিক)"
          defaultValue={ambulance?.coverageArea ?? ""}
          placeholder="যেমন: ঠাকুরগাঁও থেকে রংপুর"
          error={errors?.coverageArea}
        />
        <FormInput
          id="ambulance-fare"
          name="publishedFareBdt"
          label="প্রকাশিত ভাড়া, টাকা (ঐচ্ছিক)"
          inputMode="decimal"
          defaultValue={ambulance?.publishedFareBdt ?? ""}
          placeholder="যেমন: ৩৫০০"
          hint="নিশ্চিত না হলে খালি রাখুন।"
          error={errors?.publishedFareBdt}
        />
      </div>
    )
  const code = kind === "pharmacy" ? "licenseNo" : "dghsCode"
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        {phones}
        <FormInput
          id="facility-code"
          name={code}
          label={codeLabel}
          defaultValue={facility?.[code] ?? ""}
          placeholder={
            kind === "pharmacy" ? "যেমন: DC-12345" : "যেমন: 10012345"
          }
          hint="জানা না থাকলে খালি রাখুন।"
          error={errors?.[code]}
        />
        <FormInput
          id="facility-email"
          name="email"
          type="email"
          label="ইমেইল (ঐচ্ছিক)"
          defaultValue={facility?.email ?? ""}
          placeholder="যেমন: info@example.com"
          error={errors?.email}
        />
        <FormInput
          id="facility-hours"
          name="openingHours"
          label="খোলার সময় (ঐচ্ছিক)"
          defaultValue={facility?.openingHours ?? ""}
          placeholder="যেমন: সকাল ৯টা থেকে রাত ৯টা"
          error={errors?.openingHours}
        />
      </div>
      <MapPointField
        id="facility-maps-url"
        name="googleMapsUrl"
        label="ম্যাপে জায়গা (ঐচ্ছিক)"
        defaultValue={
          (facility?.location && storedMapsUrl(facility.location)) ?? ""
        }
        error={errors?.googleMapsUrl}
      />
      <FormTextarea
        id="facility-overview"
        name="overview"
        label="সংক্ষিপ্ত পরিচিতি (ঐচ্ছিক)"
        rows={3}
        defaultValue={facility?.overview ?? ""}
        placeholder="যেমন: এখানে রক্ত পরীক্ষা, এক্স-রে ও আল্ট্রাসনোগ্রাম করা হয়।"
        error={errors?.overview}
      />
    </>
  )
}
