"use client"

import Link from "next/link"

import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import { Label } from "@arogdisha/ui/components/ui/label"
import { Textarea } from "@arogdisha/ui/components/ui/textarea"

type ContributeSourceConsentProps = {
  readonly sourceText: string
  readonly onSourceTextChange: (value: string) => void
  readonly consentChecked: boolean
  readonly onConsentChange: (checked: boolean) => void
  readonly errorMessage: string | null
  readonly sourcePlaceholder?: string
  readonly submitLabel?: string
}

export function ContributeSourceConsent({
  sourceText,
  onSourceTextChange,
  consentChecked,
  onConsentChange,
  errorMessage,
  sourcePlaceholder = "সরকারি রেজিস্ট্রি বা প্রতিষ্ঠানের প্রকাশিত নোটিশ",
  submitLabel = "পর্যালোচনার জন্য জমা দিন",
}: ContributeSourceConsentProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="contribute-source-evidence">তথ্যের উৎস / প্রমাণ *</Label>
        <Textarea
          id="contribute-source-evidence"
          rows={3}
          value={sourceText}
          onChange={(event) => onSourceTextChange(event.target.value)}
          placeholder={sourcePlaceholder}
          required
        />
      </div>

      <label className="flex cursor-pointer items-start gap-2.5 text-sm text-foreground sm:text-base">
        <Checkbox
          checked={consentChecked}
          onCheckedChange={(checked) => onConsentChange(checked === true)}
          className="mt-1"
        />
        <span>তথ্য প্রকাশের অনুমতি আছে এবং তথ্যসমূহ সঠিক।</span>
      </label>

      {errorMessage ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          {errorMessage}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button type="submit" variant="action" size="lg">
          {submitLabel}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          render={<Link href="/contribute" />}
        >
          ফিরে যান
        </Button>
      </div>
    </div>
  )
}

