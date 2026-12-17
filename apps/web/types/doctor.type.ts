export interface DoctorFilterOption {
  readonly id: string
  readonly label: string
}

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
  readonly imageSrc: string
  readonly imageAlt: string
  readonly hasChamberInfo: boolean
  readonly hasPublishedSchedule: boolean
  readonly isVerifiedProfile: boolean
}

export interface DoctorChamberSchedule {
  readonly id: string
  readonly chamberName: string
  readonly locationLabel: string
  readonly mapsUrl: string
  readonly days: string
  readonly hours: string
  readonly serialPhone: string
  readonly visitFee: string
}

export interface DoctorReviewItem {
  readonly id: string
  readonly authorName: string
  readonly rating: 1 | 2 | 3 | 4 | 5
  readonly visitContext: string
  readonly comment: string
  readonly createdAtLabel: string
}

export interface DoctorProfileDetail extends DoctorDirectoryItem {
  readonly registrationNumber: string
  readonly workplace: string
  readonly chamberStatusNote: string
  readonly chambers: readonly DoctorChamberSchedule[]
  readonly defaultReviews: readonly DoctorReviewItem[]
}
