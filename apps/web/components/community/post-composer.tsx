"use client"

import { useActionState, useState } from "react"
import { Droplets, Megaphone, MessageCircleQuestion } from "lucide-react"
import { cn } from "cn"
import {
  CommunityPostInputSchema,
  type CommunityPost,
  type PostKind,
  type UpazilaItem,
} from "@arogdisha/contracts"

import { ActionForm } from "@/components/shared/action-form"
import { BLOOD_GROUP_OPTIONS, POST_KIND_LABEL } from "@/lib/community"
import { socialClient } from "@/lib/social-client"
import {
  fieldText,
  submitSocialForm,
  type SocialFormState,
} from "@/lib/social-form"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormCheckbox } from "@arogdisha/ui/components/common/form-checkbox"
import { FormDatePicker } from "@arogdisha/ui/components/common/form-date-picker"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Button } from "@arogdisha/ui/components/ui/button"

const KIND_ICON = {
  QUESTION: MessageCircleQuestion,
  BLOOD: Droplets,
  NOTICE: Megaphone,
}
const KINDS = ["QUESTION", "BLOOD", "NOTICE"] as const
const WHOLE_DISTRICT = "all"

const BODY = {
  QUESTION: {
    label: "আপনার প্রশ্ন",
    placeholder:
      "যেমন: সদর হাসপাতালে আলট্রাসনোগ্রামের সিরিয়াল কখন দেয়? আগে থেকে নাম লেখাতে হয়?",
  },
  BLOOD: {
    label: "আর কিছু জানাতে চান? (ঐচ্ছিক)",
    placeholder: "যেমন: অপারেশনের রোগী, সকাল ১০টার মধ্যে এলে ভালো হয়",
  },
  NOTICE: {
    label: "কী জানাতে চান?",
    placeholder:
      "যেমন: শুক্রবার সদর হাসপাতাল মাঠে বিনা মূল্যে চক্ষু শিবির, সকাল ৯টা থেকে",
  },
}

export function PostComposer({
  initialKind,
  upazilas,
  onPosted,
  onClose,
}: {
  readonly initialKind: PostKind
  readonly upazilas: readonly UpazilaItem[]
  readonly onPosted: (post: CommunityPost) => void
  readonly onClose: () => void
}) {
  const [kind, setKind] = useState(initialKind)

  async function submit(_: SocialFormState, formData: FormData) {
    const upazila = fieldText(formData, "upazilaSlug")
    const shared = {
      kind,
      body: fieldText(formData, "body") ?? "",
      upazilaSlug: upazila === WHOLE_DISTRICT ? null : upazila,
    }
    const value =
      kind === "BLOOD"
        ? {
            ...shared,
            blood: {
              bloodGroup: fieldText(formData, "bloodGroup"),
              bags: fieldText(formData, "bags") ?? undefined,
              neededOn: fieldText(formData, "neededOn"),
              place: fieldText(formData, "place") ?? "",
              contactPhone: fieldText(formData, "contactPhone") ?? "",
            },
          }
        : {
            ...shared,
            hideName: kind === "QUESTION" && formData.has("hideName"),
          }
    return submitSocialForm(CommunityPostInputSchema, value, async (input) => {
      const result = await socialClient.createPost(input)
      onPosted(result.data)
      return result
    })
  }
  const [state, action, pending] = useActionState(submit, { success: false })

  return (
    <div className="space-y-4 rounded-2xl border border-action/40 bg-card p-4 sm:p-5">
      <div
        role="group"
        aria-label="কী ধরনের পোস্ট"
        className="grid grid-cols-3 gap-2"
      >
        {KINDS.map((item) => {
          const Icon = KIND_ICON[item]
          return (
            <Button
              key={item}
              type="button"
              variant="outline"
              size="lg"
              aria-pressed={kind === item}
              onClick={() => setKind(item)}
              className={cn(
                "gap-2 rounded-lg px-2 text-primary",
                kind === item && "border-action bg-accent",
              )}
            >
              <Icon className="size-4 text-action" aria-hidden="true" />
              {POST_KIND_LABEL[item]}
            </Button>
          )
        })}
      </div>

      <ActionForm
        key={kind}
        action={action}
        state={state}
        className="space-y-4"
      >
        {kind === "BLOOD" ? <BloodFields state={state} /> : null}
        <FormTextarea
          id="post-body"
          name="body"
          label={BODY[kind].label}
          placeholder={BODY[kind].placeholder}
          rows={kind === "BLOOD" ? 2 : 4}
          maxLength={kind === "BLOOD" ? 600 : 1200}
          error={state.errors?.body}
          required={kind !== "BLOOD"}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormSelect
            id="post-upazila"
            name="upazilaSlug"
            label="কোন এলাকার জন্য"
            defaultValue={WHOLE_DISTRICT}
            options={[
              { value: WHOLE_DISTRICT, label: "পুরো ঠাকুরগাঁও জেলা" },
              ...upazilas.map((item) => ({
                value: item.slug,
                label: item.name,
              })),
            ]}
          />
        </div>
        {kind === "QUESTION" ? (
          <FormCheckbox
            id="post-hide-name"
            name="hideName"
            label="আমার নাম লুকিয়ে রাখুন"
            description="অসুখের প্রশ্নে নাম না দেখানোই ভালো। শুধু মডারেটর নাম জানতে পারবেন।"
            defaultChecked
          />
        ) : null}
        <p className="text-sm text-muted-foreground">
          রোগীর নাম, রিপোর্ট বা পরিচয়পত্রের তথ্য লিখবেন না। রক্ত বা অঙ্গ কেনাবেচার
          কথা লেখা আইনত নিষিদ্ধ।
        </p>
        <FormAlert state={state} />
        <div className="flex flex-wrap gap-2">
          <SubmitButton
            pending={pending}
            label="পোস্ট করুন"
            pendingLabel="পোস্ট হচ্ছে..."
            size="lg"
          />
          <Button type="button" variant="outline" size="lg" onClick={onClose}>
            বাতিল
          </Button>
        </div>
      </ActionForm>
    </div>
  )
}

function BloodFields({ state }: { readonly state: SocialFormState }) {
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
