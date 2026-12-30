"use client"

import { useMemo, useState } from "react"
import type { PublicFacilityListItem, UpazilaItem } from "@arogdisha/contracts"

import { Map } from "lucide-react"

import { LocationPanel } from "@/components/nearby/location-panel"
import { NearbyPlaceCard } from "@/components/nearby/nearby-place-card"
import {
  FacilityTypeChips,
  type FacilityTypeFilter,
} from "@/components/shared/facility-type-chips"
import { EmptyState } from "@/components/shared/empty-state"
import { LinkButton } from "@/components/shared/link-button"
import { useUserLocation } from "@/hooks/use-user-location"
import { placesByDistance } from "@/lib/nearby"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { Button } from "@arogdisha/ui/components/ui/button"

export function NearbyClient({
  facilities,
  upazilas,
}: {
  facilities: PublicFacilityListItem[]
  upazilas: UpazilaItem[]
}) {
  const location = useUserLocation()
  const [type, setType] = useState<FacilityTypeFilter>("all")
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

      <LinkButton
        href="/map"
        variant="outline"
        size="lg"
        className="w-full gap-2 text-primary sm:w-auto"
      >
        <Map className="size-5" aria-hidden="true" />
        মানচিত্রে দেখুন
      </LinkButton>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <FacilityTypeChips
          value={type}
          onChange={setType}
          className="flex-wrap"
        />
        <div className="w-full shrink-0 sm:w-56">
          <FormSelect
            id="nearby-upazila"
            name="upazila"
            label="উপজেলা"
            value={upazila}
            options={[
              { value: "all", label: "সব উপজেলা" },
              ...upazilas.map((item) => ({
                value: item.slug,
                label: item.name,
              })),
            ]}
            onValueChange={setUpazila}
          />
        </div>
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
                আমাদের মানচিত্রে এদের জায়গা এখনো বসানো হয়নি। “পথ দেখুন” চাপলে
                Google Maps নাম দিয়ে খুঁজবে।
              </p>
            ) : null}
          </div>
          <ul className="space-y-3">
            {unmeasured.map((place) => (
              <NearbyPlaceCard
                key={place.facility.id}
                place={place}
                askForPoint={point !== null}
              />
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
