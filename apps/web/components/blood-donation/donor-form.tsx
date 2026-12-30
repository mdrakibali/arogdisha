"use client"

import { useActionState, useState } from "react"
import { useRouter } from "next/navigation"
import {
  BloodDonorInputSchema,
  type MyBloodDonor,
  type UpazilaItem,
} from "@arogdisha/contracts"

import { ActionForm } from "@/components/shared/action-form"
import { todayInDhaka } from "@/lib/blood-donation"
import { BLOOD_GROUP_OPTIONS } from "@/lib/community"
import { socialClient, socialErrorMessage } from "@/lib/social-client"
import {
  fieldText,
  submitSocialForm,
  type SocialFormState,
} from "@/lib/social-form"
import { ConfirmActionDialog } from "@arogdisha/ui/components/common/confirm-action-dialog"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormCheckbox } from "@arogdisha/ui/components/common/form-checkbox"
import { FormDatePicker } from "@arogdisha/ui/components/common/form-date-picker"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Button } from "@arogdisha/ui/components/ui/button"

type DonorFormProps = {
  readonly profile: MyBloodDonor | null
  readonly name: string
  readonly upazilas: readonly UpazilaItem[]
}

export function DonorForm({ profile, name, upazilas }: DonorFormProps) {
  const router = useRouter()
  const [leaving, setLeaving] = useState(false)
  const [leaveError, setLeaveError] = useState<string | null>(null)
  const [state, action, pending] = useActionState(
    (_: SocialFormState, formData: FormData) =>
      submitSocialForm(
        BloodDonorInputSchema,
        {
          displayName: fieldText(formData, "displayName") ?? "",
          bloodGroup: fieldText(formData, "bloodGroup"),
          upazilaSlug: fieldText(formData, "upazilaSlug") ?? "",
          phone: fieldText(formData, "phone") ?? "",
          lastDonatedOn: fieldText(formData, "lastDonatedOn"),
          isAvailable: formData.has("isAvailable"),
          showPhoto: !formData.has("hidePhoto"),
        },
        async (input) => {
          const result = await socialClient.saveMyDonorProfile(input)
          router.refresh()
          return result
        },
      ),
    { success: false },
  )

  async function leave() {
    setLeaving(true)
    setLeaveError(null)
    try {
      await socialClient.removeMyDonorProfile()
      router.push("/blood-donation")
      router.refresh()
    } catch (error) {
      setLeaveError(socialErrorMessage(error))
      setLeaving(false)
    }
  }

  return (
    <ActionForm action={action} state={state} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput
          id="donor-name"
          name="displayName"
          label="নাম"
          defaultValue={profile?.displayName ?? name}
          placeholder="যেমন: রহিম উদ্দিন"
          maxLength={60}
          error={state.errors?.displayName}
          required
        />
        <FormSelect
          id="donor-group"
          name="bloodGroup"
          label="রক্তের গ্রুপ"
          placeholder="গ্রুপ বেছে নিন"
          defaultValue={profile?.bloodGroup}
          options={BLOOD_GROUP_OPTIONS}
          error={state.errors?.bloodGroup}
          required
        />
        <FormSelect
          id="donor-upazila"
          name="upazilaSlug"
          label="উপজেলা"
          placeholder="উপজেলা বেছে নিন"
          defaultValue={profile?.upazilaSlug}
          options={upazilas.map((item) => ({
            value: item.slug,
            label: item.name,
          }))}
          error={state.errors?.upazilaSlug}
          required
        />
        <FormInput
          id="donor-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          label="মোবাইল নম্বর"
          defaultValue={profile?.phone}
          placeholder="যেমন: ০১৭১২-৩৪৫৬৭৮"
          hint="কল বাটনে চাপলে যে কেউ এই নম্বর দেখতে পাবেন।"
          error={state.errors?.phone}
          required
        />
        <FormDatePicker
          name="lastDonatedOn"
          label="শেষ কবে রক্ত দিয়েছেন (ঐচ্ছিক)"
          defaultValue={profile?.lastDonatedOn ?? ""}
          placeholder="আগে দিয়ে থাকলে তারিখ দিন"
          max={todayInDhaka()}
          hint="চার মাস পার না হলে আপনাকে ডাকা হবে না।"
          error={state.errors?.lastDonatedOn}
        />
      </div>
      <FormCheckbox
        // A saved profile brings new starting values, so the box starts over.
        key={`available-${profile?.isAvailable}`}
        id="donor-available"
        name="isAvailable"
        label="এখন তালিকায় আমাকে দেখান"
        description="আপনার নাম, গ্রুপ, উপজেলা ও Google প্রোফাইলের ছবি সবাই দেখবেন। অসুস্থ থাকলে বা এলাকার বাইরে গেলে টিক তুলে দিন।"
        defaultChecked={profile?.isAvailable ?? true}
      />
      <FormCheckbox
        key={`photo-${profile?.showPhoto}`}
        id="donor-hide-photo"
        name="hidePhoto"
        label="আমার ছবি লুকান"
        description="টিক দিলে ছবির জায়গায় শুধু নামের প্রথম অক্ষর থাকবে।"
        defaultChecked={profile ? !profile.showPhoto : false}
      />
      <FormAlert state={state} />
      {leaveError ? (
        <p role="alert" className="text-sm text-destructive">
          {leaveError}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <SubmitButton
          pending={pending}
          label={profile ? "সেভ করুন" : "রক্তদাতা হোন"}
          pendingLabel="সেভ হচ্ছে..."
          size="lg"
        />
        {profile ? (
          <ConfirmActionDialog
            trigger={
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={leaving}
                className="text-destructive"
              >
                তালিকা থেকে নাম মুছুন
              </Button>
            }
            title="তালিকা থেকে নাম মুছবেন?"
            description="আপনার নম্বর ও সব তথ্য মুছে যাবে। কিছুদিনের বিরতি চাইলে শুধু “এখন তালিকায় আমাকে দেখান” টিকটি তুলে দিন।"
            confirmLabel="নাম মুছুন"
            variant="destructive"
            onConfirm={leave}
          />
        ) : null}
      </div>
    </ActionForm>
  )
}
