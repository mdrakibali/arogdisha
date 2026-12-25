"use client"

import { useMemo, useState } from "react"
import type { PublicFacilityListItem, UpazilaItem } from "@arogdisha/contracts"
import { cn } from "cn"

import { LocationPanel } from "@/components/nearby/location-panel"
import { NearbyPlaceCard } from "@/components/nearby/nearby-place-card"
import { EmptyState } from "@/components/shared/empty-state"
import { useUserLocation } from "@/hooks/use-user-location"
import { placesByDistance } from "@/lib/nearby"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { Button } from "@arogdisha/ui/components/ui/button"

type FacilityType = PublicFacilityListItem["facilityType"]

const TYPE_OPTIONS: readonly { value: FacilityType | "all"; label: string }[] =
  [
    { value: "all", label: "সব" },
    { value: "hospital", label: "হাসপাতাল" },
    { value: "clinic_diagnostic", label: "ক্লিনিক ও ডায়াগনস্টিক" },
    { value: "pharmacy", label: "ফার্মেসি" },
    { value: "blood_bank", label: "ব্লাড ব্যাংক" },
  ]

export function NearbyClient({
  facilities,
  upazilas,
}: {
  facilities: PublicFacilityListItem[]
  upazilas: UpazilaItem[]
}) {
  const location = useUserLocation()
  const [type, setType] = useState<FacilityType | "all">("all")
  const [upazila, setUpazila] = useState("all")
  const point = location.status === "ready" ? location.point : null
  const places = useMemo(
    () =>
      placesByDistance(
        facilities.filter(
          (item) =>
            (type === "all" || item.facilityType === type) &&
            (upazila === "all" || item.upazilaSlug === upazila),
        ),
        point,
      ),
    [facilities, point, type, upazila],
  )
  const measured = places.filter((place) => place.km !== null)
  const unmeasured = places.filter((place) => place.km === null)

  return (
    <div className="container space-y-6 py-6 sm:py-9">
      <LocationPanel location={location} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div
          role="group"
          aria-label="সেবার ধরন"
          className="flex flex-wrap gap-2"
        >
          {TYPE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={type === option.value}
              onClick={() => setType(option.value)}
              className={cn(
                "min-h-11 rounded-full border px-4 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring",
                type === option.value
                  ? "border-action bg-accent text-primary"
                  : "border-border bg-background text-muted-foreground hover:border-action/40 hover:text-primary",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <FormSelect
          id="nearby-upazila"
          name="upazila"
          label="উপজেলা"
          value={upazila}
          options={[
            { value: "all", label: "সব উপজেলা" },
            ...upazilas.map((item) => ({ value: item.slug, label: item.name })),
          ]}
          onValueChange={setUpazila}
        />
      </div>

      {!places.length ? (
        <EmptyState
          illustration="spot-search"
          title="এই উপজেলায় এমন সেবা এখনো তালিকায় নেই"
          description="অন্য উপজেলা বা অন্য ধরনের সেবা বেছে দেখুন।"
        >
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setType("all")
              setUpazila("all")
            }}
          >
            সব সেবা দেখুন
          </Button>
        </EmptyState>
      ) : null}

      {measured.length ? (
        <section aria-labelledby="nearest-heading" className="space-y-3">
          <h2 id="nearest-heading" className="text-xl font-bold text-primary">
            কাছ থেকে দূরে
          </h2>
          <ul className="space-y-3">
            {measured.map((place) => (
              <NearbyPlaceCard key={place.facility.id} place={place} />
            ))}
          </ul>
        </section>
      ) : null}

      {unmeasured.length ? (
        <section aria-labelledby="other-places-heading" className="space-y-3">
          <div className="space-y-1">
            <h2
              id="other-places-heading"
              className="text-xl font-bold text-primary"
            >
              {point ? "যেগুলোর দূরত্ব মাপা যায়নি" : "সব সেবা"}
            </h2>
            {point ? (
              <p className="text-base text-muted-foreground">
                মানচিত্রে এদের সঠিক জায়গা এখনো যাচাই হয়নি। “পথ দেখুন” চাপলে Google
                Maps নাম দিয়ে খুঁজবে।
              </p>
            ) : null}
          </div>
          <ul className="space-y-3">
            {unmeasured.map((place) => (
              <NearbyPlaceCard key={place.facility.id} place={place} />
            ))}
          </ul>
        </section>
      ) : null}

      <p className="text-sm text-muted-foreground">
        মানচিত্রের অবস্থান: DGHS Facility Registry এবং{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="text-action underline"
        >
          © OpenStreetMap contributors
        </a>
      </p>
    </div>
  )
}
