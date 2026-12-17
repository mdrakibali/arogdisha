"use client"

import { CONTRIBUTE_UPAZILA_OPTIONS } from "@/mocks/contribute.mock"
import type { SelectOption } from "@/types/contribute.type"
import { Input } from "@arogdisha/ui/components/ui/input"
import { Label } from "@arogdisha/ui/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"

export interface FacilityFormValues {
  readonly name: string
  readonly serviceType: string
  readonly licenseNumber: string
  readonly upazila: string
  readonly address: string
  readonly contactAndHours: string
  readonly mapsUrl: string
  readonly photoSource: string
}

type FacilityBaseFieldsProps = {
  readonly values: FacilityFormValues
  readonly onChange: (field: keyof FacilityFormValues, value: string) => void
  readonly serviceTypeOptions?: readonly SelectOption[]
  readonly fixedServiceTypeLabel?: string
  readonly contactLabel?: string
}

export function FacilityBaseFields({
  values,
  onChange,
  serviceTypeOptions,
  fixedServiceTypeLabel,
  contactLabel = "প্রকাশিত ফোন ও সময়সূচি",
}: FacilityBaseFieldsProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="facility-name">প্রতিষ্ঠানের নাম *</Label>
        <Input
          id="facility-name"
          value={values.name}
          onChange={(event) => onChange("name", event.target.value)}
          placeholder="নাম লিখুন"
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="facility-service-type">সেবার ধরন *</Label>
        {fixedServiceTypeLabel ? (
          <div
            id="facility-service-type"
            className="flex h-11 items-center rounded-lg border border-border bg-muted px-3 text-base font-medium text-primary"
          >
            {fixedServiceTypeLabel}
          </div>
        ) : (
          <Select
            value={values.serviceType}
            onValueChange={(value) => onChange("serviceType", value ?? "")}
          >
            <SelectTrigger id="facility-service-type" className="w-full">
              <SelectValue placeholder="সেবার ধরন নির্বাচন করুন">
                {serviceTypeOptions?.find(
                  (opt) => opt.value === values.serviceType,
                )?.label ?? "সেবার ধরন নির্বাচন করুন"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {serviceTypeOptions?.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="facility-license">নিবন্ধন / লাইসেন্স</Label>
        <Input
          id="facility-license"
          value={values.licenseNumber}
          onChange={(event) => onChange("licenseNumber", event.target.value)}
          placeholder="প্রকাশিত নম্বর"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="facility-upazila">উপজেলা *</Label>
        <Select
          value={values.upazila}
          onValueChange={(value) => onChange("upazila", value ?? "")}
        >
          <SelectTrigger id="facility-upazila" className="w-full">
            <SelectValue placeholder="উপজেলা নির্বাচন করুন">
              {CONTRIBUTE_UPAZILA_OPTIONS.find(
                (opt) => opt.value === values.upazila,
              )?.label ?? "উপজেলা নির্বাচন করুন"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {CONTRIBUTE_UPAZILA_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="facility-address">বিস্তারিত ঠিকানা</Label>
        <Input
          id="facility-address"
          value={values.address}
          onChange={(event) => onChange("address", event.target.value)}
          placeholder="রাস্তা, এলাকা, ভবন ও ঠিকানা লিখুন"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="facility-contact">{contactLabel}</Label>
        <Input
          id="facility-contact"
          value={values.contactAndHours}
          onChange={(event) => onChange("contactAndHours", event.target.value)}
          placeholder="যোগাযোগ"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="facility-maps">Google Maps লিংক</Label>
        <Input
          id="facility-maps"
          value={values.mapsUrl}
          onChange={(event) => onChange("mapsUrl", event.target.value)}
          placeholder="প্রতিষ্ঠানের সঠিক অবস্থান"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="facility-photo">প্রতিষ্ঠানের ছবি</Label>
        <Input
          id="facility-photo"
          value={values.photoSource}
          onChange={(event) => onChange("photoSource", event.target.value)}
          placeholder="প্রকাশের অনুমতিসহ ছবি"
        />
      </div>
    </div>
  )
}

