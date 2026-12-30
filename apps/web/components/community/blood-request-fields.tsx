import { BLOOD_GROUP_OPTIONS } from "@/lib/community"
import type { SocialFormState } from "@/lib/social-form"
import { FormDatePicker } from "@arogdisha/ui/components/common/form-date-picker"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"

export function BloodRequestFields({
  state,
}: {
  readonly state: SocialFormState
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormSelect
        id="post-blood-group"
        name="bloodGroup"
        label="রক্তের গ্রুপ"
        placeholder="গ্রুপ বেছে নিন"
        options={BLOOD_GROUP_OPTIONS}
        error={state.errors?.bloodGroup}
        required
      />
      <FormInput
        id="post-bags"
        name="bags"
        label="কত ব্যাগ"
        inputMode="numeric"
        defaultValue="১"
        placeholder="যেমন: ২"
        error={state.errors?.bags}
        required
      />
      <FormInput
        id="post-place"
        name="place"
        label="কোথায় লাগবে"
        placeholder="যেমন: ২৫০ শয্যা হাসপাতাল, সার্জারি ওয়ার্ড"
        error={state.errors?.place}
        required
      />
      <FormDatePicker
        name="neededOn"
        label="কবে লাগবে"
        placeholder="তারিখ বেছে নিন"
        error={state.errors?.neededOn}
        required
      />
      <FormInput
        id="post-contact-phone"
        name="contactPhone"
        type="tel"
        inputMode="tel"
        label="যোগাযোগের মোবাইল নম্বর"
        placeholder="যেমন: ০১৭১২-৩৪৫৬৭৮"
        hint="নম্বরটি সবাই দেখবেন। রক্ত পেলে বা তারিখ পার হলে আর দেখা যাবে না।"
        error={state.errors?.contactPhone}
        required
      />
    </div>
  )
}
