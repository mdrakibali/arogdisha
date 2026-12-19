import type { FilterOption } from "@/types/filter.type"
import type { PublishedReviewItem } from "@/types/review.type"

export type DoctorFilterOption = FilterOption

export interface DoctorUpazilaOption {
  readonly value: string
  readonly label: string
}

export interface DoctorSortOption {
  readonly value: "name" | "specialty"
  readonly label: string
}

export interface DoctorDirectoryItem {
  readonly id: string
  readonly slug: string
  readonly name: string
  readonly initials: string
  readonly specialty: string
  readonly specialtyKey: string
  readonly upazilaKey: string
  readonly areaCategory: "sadar" | "other-upazila"
  readonly chamberName: string
  readonly degrees: string
  readonly ratingLabel: string
  readonly hasChamberInfo: boolean
  readonly hasPublishedSchedule: boolean
  readonly isVerifiedProfile: boolean
  readonly imageSrc?: string
  readonly imageAlt?: string
}

export interface DoctorChamberSchedule {
  readonly id: string
  readonly chamberName: string
  readonly locationLabel: string
  readonly mapsUrl: string
  readonly days?: string
  readonly hours?: string
  readonly slots?: readonly { id: string; day: string; hours: string }[]
  readonly attribution?: string
  readonly serialPhone: string
  readonly visitFee: string
}

export type DoctorReviewItem = PublishedReviewItem

export interface DoctorProfileDetail extends DoctorDirectoryItem {
  readonly registrationNumber: string
  readonly workplace: string
  readonly chamberStatusNote: string
  readonly chambers: readonly DoctorChamberSchedule[]
  readonly defaultReviews: readonly DoctorReviewItem[]
}
