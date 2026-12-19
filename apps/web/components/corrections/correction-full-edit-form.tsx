"use client"

import { useState, type FormEvent } from "react"
import { ArrowRight, CheckCircle2 } from "lucide-react"

import { ImageUploadDropzone } from "@arogdisha/ui/components/common/image-upload-dropzone"
import type { CorrectionTargetSnapshot } from "@/lib/correction-lookup"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { Button } from "@arogdisha/ui/components/ui/button"

type CorrectionFullEditFormProps = {
  readonly snapshot: CorrectionTargetSnapshot
}

type FieldDiffItem = {
  readonly label: string
  readonly previousValue: string
  readonly nextValue: string
}

export function CorrectionFullEditForm({
  snapshot,
}: CorrectionFullEditFormProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      snapshot.fields.map((field) => [field.key, field.value]),
    ),
  )
  const [sourceNote, setSourceNote] = useState("")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [submittedDiffs, setSubmittedDiffs] = useState<
    readonly FieldDiffItem[]
  >([])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const diffs: FieldDiffItem[] = []

    for (const field of snapshot.fields) {
      const nextVal = (values[field.key] ?? "").trim()
      if (nextVal && nextVal !== field.value.trim()) {
        diffs.push({
          label: field.label,
          previousValue: field.value,
          nextValue: nextVal,
        })
      }
    }

    if (diffs.length === 0) {
      setErrorMessage(
        "অন্তত একটি তথ্য পরিবর্তন করুন অথবা 'দ্রুত সংশোধন' ট্যাব ব্যবহার করুন।",
      )
      return
    }

    if (sourceNote.trim().length < 5) {
      setErrorMessage("অনুগ্রহ করে তথ্যের উৎস বা প্রমাণ উল্লেখ করুন (কমপক্ষে ৫ অক্ষর)।")
      return
    }

    setErrorMessage(null)
    setSubmittedDiffs(diffs)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-xl border border-border bg-card p-6"
      noValidate
    >
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-primary">
          সকল তথ্য একসাথে সম্পাদনা: {snapshot.targetName}
        </h2>
        <p className="text-sm text-muted-foreground">
          বর্তমান তথ্যগুলো আগে থেকেই দেওয়া আছে। শুধু যে তথ্যগুলো পরিবর্তন করতে চান সেগুলো
          এডিট করুন—অনুমোদনের পর লাইভ হবে।
        </p>
      </div>

      {submittedDiffs.length > 0 ? (
        <div
          role="status"
          className="space-y-3 rounded-lg border border-action/30 bg-accent p-4 text-sm text-primary"
        >
          <div className="flex items-start gap-2.5 font-semibold">
            <CheckCircle2
              className="mt-0.5 size-5 shrink-0 text-action"
              aria-hidden="true"
            />
            <span>
              আপনার {submittedDiffs.length}টি পরিবর্তনের প্রস্তাব যাচাইয়ের জন্য জমা
              হয়েছে (ডেমো)।
            </span>
          </div>
          <ul className="space-y-2">
            {submittedDiffs.map((diff) => (
              <li
                key={diff.label}
                className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs sm:text-sm"
              >
                <span className="font-semibold text-primary">
                  {diff.label}:
                </span>
                <span className="text-muted-foreground line-through">
                  {diff.previousValue}
                </span>
                <ArrowRight
                  className="size-3.5 text-action"
                  aria-hidden="true"
                />
                <span className="font-semibold text-primary">
                  {diff.nextValue}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
        >
          {errorMessage}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {snapshot.fields.map((field) => (
          <FormInput
            key={field.key}
            id={`full-edit-${field.key}`}
            name={`edit_${field.key}`}
            label={field.label}
            value={values[field.key] ?? ""}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
            }
          />
        ))}
      </div>

      <FormInput
        id="full-edit-source-note"
        name="sourceNote"
        label="তথ্যের উৎস"
        required
        value={sourceNote}
        onChange={(e) => setSourceNote(e.target.value)}
        placeholder="যেমন: প্রতিষ্ঠানের রসিদ, সাইনবোর্ড বা সরাসরি ফোন কল (তারিখসহ)"
      />

      <ImageUploadDropzone
        id="full-edit-proof-upload"
        name="proofImages"
        label="প্রমাণ বা সাইনবোর্ডের ছবি (ঐচ্ছিক, একাধিক)"
        hint="সাইনবোর্ড বা রসিদের ছবি দিন (সর্বোচ্চ ৫টি)"
        multiple
        maxFiles={5}
      />

      <Button type="submit" variant="action" size="lg">
        পরিবর্তনগুলো পর্যালোচনার জন্য পাঠান
      </Button>
    </form>
  )
}
