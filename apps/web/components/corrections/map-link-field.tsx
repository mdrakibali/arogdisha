"use client"

import { useState, type ComponentProps } from "react"
import { LocateFixed } from "lucide-react"

import { useUserLocation } from "@/hooks/use-user-location"
import { requestLocation } from "@/lib/user-location"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { Button } from "@arogdisha/ui/components/ui/button"

/** Someone standing at the place can give its map point with one tap. */
export function MapLinkField({
  defaultValue,
  ...props
}: Pick<
  ComponentProps<typeof FormInput>,
  "id" | "name" | "label" | "placeholder" | "error" | "hint" | "required"
> & { defaultValue?: string }) {
  const location = useUserLocation()
  const [here, setHere] = useState<string>()
  const asking = location.status === "asking"

  async function fill() {
    const point = await requestLocation()
    if (point)
      setHere(
        `https://www.google.com/maps?q=${point.latitude.toFixed(6)},${point.longitude.toFixed(6)}`,
      )
  }

  return (
    <div className="space-y-2.5">
      <FormInput
        {...props}
        key={here}
        inputMode="url"
        defaultValue={here ?? defaultValue}
      />
      <Button
        type="button"
        variant="outline"
        size="lg"
        disabled={asking}
        onClick={() => void fill()}
        className="gap-2 text-primary"
      >
        <LocateFixed className="size-5" aria-hidden="true" />
        {asking ? "অবস্থান খোঁজা হচ্ছে" : "আমি এখন এই প্রতিষ্ঠানেই আছি"}
      </Button>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {location.status === "denied" || location.status === "failed"
          ? "অবস্থান পাওয়া যায়নি। Google Maps থেকে লিংক কপি করে দিন।"
          : here
            ? "আপনার এখনকার জায়গাটি বসানো হয়েছে। দেখে জমা দিন।"
            : "প্রতিষ্ঠানে দাঁড়িয়ে চাপলে সেই জায়গাটি প্রস্তাবে বসে যাবে।"}
      </p>
    </div>
  )
}
