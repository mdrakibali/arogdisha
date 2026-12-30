import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"

export function SourceNoteField({
  name = "sourceNote",
  defaultValue,
  error,
}: {
  name?: string
  defaultValue?: string
  error?: string[]
}) {
  return (
    <FormTextarea
      name={name}
      label="কোথা থেকে জেনেছেন?"
      hint="এক লাইনেই লিখুন। যিনি তথ্যটি মিলিয়ে দেখবেন, তাঁর কাজে লাগবে।"
      placeholder="যেমন: চেম্বারের সাইনবোর্ড, ভিজিটিং কার্ড, নিজে ফোন করে জেনেছি"
      rows={3}
      maxLength={300}
      defaultValue={defaultValue}
      error={error}
      required
    />
  )
}
