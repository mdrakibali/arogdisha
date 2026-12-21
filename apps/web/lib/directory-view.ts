import { publicMediaUrl } from "@/lib/api-client"
import type {
  AmbulanceSummary,
  DoctorSummary,
  PublicFacilityDetail,
  PublicFacilityListItem,
} from "@arogdisha/contracts"

import {
  externalHttpUrl,
  feeLabel,
  freshnessLabel,
  phoneHref,
  unavailable,
  verificationLabel,
} from "@/lib/public-display"
import type { AmbulanceDetailProfile } from "@/types/ambulance.type"
import type { BloodBankDirectoryItem } from "@/types/blood-bank.type"
import type { ClinicDirectoryItem } from "@/types/clinic.type"
import type { DoctorDirectoryItem } from "@/types/doctor.type"
import type { PharmacyProfile } from "@/types/pharmacy.type"

export function doctorDirectoryView(
  doctor: DoctorSummary,
): DoctorDirectoryItem {
  return {
    id: doctor.id,
    slug: doctor.slug,
    name: doctor.fullName,
    initials: doctor.fullName.split(/\s+/).slice(0, 2).join(" "),
    specialty:
      doctor.specialties.map((item) => item.name).join(", ") || unavailable,
    specialtyKey: doctor.specialties[0]?.slug ?? "",
    upazilaKey: "",
    areaCategory: "other-upazila",
    chamberName: doctor.workplace ?? unavailable,
    degrees: doctor.degrees,
    ratingLabel: verificationLabel(doctor.verificationStatus),
    hasChamberInfo: false,
    hasPublishedSchedule: false,
    isVerifiedProfile: doctor.verificationStatus === "VERIFIED",
    imageSrc: publicMediaUrl(doctor.imageUrl),
    imageAlt: doctor.imageAlt ?? undefined,
  }
}

export function clinicDirectoryView(
  clinic: PublicFacilityListItem,
): ClinicDirectoryItem {
  return {
    id: clinic.slug,
    name: clinic.name,
    area: clinic.upazilaName,
    areaKey: clinic.upazilaSlug,
    category: "clinic",
    serviceKeys: [],
    dghsCode: clinic.dghsCode,
    hasPublishedPrice: false,
    isVerified: clinic.verificationStatus === "VERIFIED",
    verificationLabel: verificationLabel(clinic.verificationStatus),
    sourceLabel: clinic.source,
    imageSrc: publicMediaUrl(clinic.imageUrl) ?? "",
    imageAlt: clinic.name,
    mapsUrl: externalHttpUrl(clinic.googleMapsUrl) ?? null,
  }
}

export function bloodBankDirectoryView(
  bank: PublicFacilityListItem,
): BloodBankDirectoryItem {
  return {
    id: bank.id,
    slug: bank.slug,
    name: bank.name,
    area: bank.upazilaName,
    areaKey: bank.upazilaSlug,
    facilityType: "blood-bank",
    dghsCode: bank.dghsCode ?? unavailable,
    ratingText: verificationLabel(bank.verificationStatus),
    mapsUrl: externalHttpUrl(bank.googleMapsUrl) ?? "",
  }
}

export function pharmacyView(record: PublicFacilityDetail): PharmacyProfile {
  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    areaKey: "",
    areaLabel: record.upazilaName,
    address: record.location?.address ?? unavailable,
    openingHours: record.openingHours ?? unavailable,
    phone: phoneHref(record.phonePrimary)?.slice(4),
    contactDetail: record.phonePrimary ?? unavailable,
    licenseNo: record.licenseNo ?? unavailable,
    licenseNote: record.licenseNo ?? unavailable,
    hasPublishedHours: Boolean(record.openingHours),
    hasPublishedPhone: Boolean(record.phonePrimary),
    mapsUrl: externalHttpUrl(record.location?.googleMapsUrl) ?? "",
    sourceLabel: record.sourceName ?? unavailable,
    sourceUrl: externalHttpUrl(record.sourceUrl) ?? "",
    freshnessNote: freshnessLabel(record.lastVerifiedAt, record.isStale),
  }
}

export function ambulanceView(
  record: AmbulanceSummary,
): AmbulanceDetailProfile {
  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    detailTitle: record.name,
    area: record.upazilaName,
    areaKey: record.upazilaSlug,
    contactSummary: record.phonePrimary ?? unavailable,
    phone: phoneHref(record.phonePrimary)?.slice(4),
    serviceAreaNote: record.coverageArea ?? unavailable,
    contactDetail: record.phonePrimary ?? unavailable,
    vehicleType: record.vehicleType ?? unavailable,
    publishedFare: feeLabel(record.publishedFareBdt),
    hasContact: Boolean(record.phonePrimary),
    hasFare: record.publishedFareBdt !== null,
    hasVehicleType: Boolean(record.vehicleType),
    mapsUrl: "",
    sourceLabel: record.sourceName ?? unavailable,
    sourceUrl: "",
  }
}
