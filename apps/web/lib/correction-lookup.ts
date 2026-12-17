import { AMBULANCE_PROFILES } from "@/mocks/ambulance.mock"
import { BLOOD_BANK_DETAIL_PROFILES } from "@/mocks/blood-bank.mock"
import { CLINIC_DIRECTORY_ITEMS } from "@/mocks/clinic.mock"
import { DOCTOR_PROFILES } from "@/mocks/doctor.mock"
import { THAKURGAON_HOSPITAL_PROFILE } from "@/mocks/hospital.mock"
import { PHARMACY_PROFILES } from "@/mocks/pharmacy.mock"
import { ALL_MEDICAL_TESTS } from "@/mocks/test.mock"

export interface CorrectionSnapshotField {
  readonly key: "fee" | "phone" | "schedule" | "address" | "services" | "other"
  readonly label: string
  readonly value: string
}

export interface CorrectionTargetSnapshot {
  readonly targetType: string
  readonly slug: string
  readonly targetName: string
  readonly subtitle: string
  readonly fields: readonly CorrectionSnapshotField[]
}

export function lookupCorrectionTarget(
  type?: string,
  slug?: string,
): CorrectionTargetSnapshot | undefined {
  if (!type) return undefined

  if (type === "hospital") {
    return {
      targetType: "hospital",
      slug: "thakurgaon-general-hospital",
      targetName: THAKURGAON_HOSPITAL_PROFILE.name,
      subtitle: THAKURGAON_HOSPITAL_PROFILE.location,
      fields: [
        {
          key: "address",
          label: "ঠিকানা",
          value: THAKURGAON_HOSPITAL_PROFILE.location,
        },
        {
          key: "phone",
          label: "যোগাযোগ / ইমেইল",
          value: THAKURGAON_HOSPITAL_PROFILE.registryEmail,
        },
        {
          key: "services",
          label: "প্রতিষ্ঠানের ধরন ও উৎস",
          value: THAKURGAON_HOSPITAL_PROFILE.sourceRegistryName,
        },
      ],
    }
  }

  if (!slug) return undefined

  if (type === "clinic") {
    const clinic = CLINIC_DIRECTORY_ITEMS.find((item) => item.id === slug)
    if (!clinic) return undefined
    return {
      targetType: "clinic",
      slug: clinic.id,
      targetName: clinic.name,
      subtitle: `${clinic.area} · DGHS কোড: ${clinic.dghsCode}`,
      fields: [
        { key: "address", label: "ঠিকানা", value: clinic.area },
        {
          key: "services",
          label: "ক্লিনিক কোড",
          value: `DGHS কোড: ${clinic.dghsCode}`,
        },
      ],
    }
  }

  if (type === "doctor") {
    const doctor = DOCTOR_PROFILES.find((item) => item.slug === slug)
    if (!doctor) return undefined
    return {
      targetType: "doctor",
      slug: doctor.slug,
      targetName: doctor.name,
      subtitle: `${doctor.specialty} · ${doctor.degrees}`,
      fields: [
        { key: "address", label: "চেম্বার", value: doctor.chamberName },
        {
          key: "schedule",
          label: "সময়সূচি",
          value: doctor.chamberStatusNote,
        },
        {
          key: "other",
          label: "নিবন্ধন নম্বর",
          value: doctor.registrationNumber,
        },
      ],
    }
  }

  if (type === "blood-bank") {
    const bank = BLOOD_BANK_DETAIL_PROFILES.find((item) => item.slug === slug)
    if (!bank) return undefined
    return {
      targetType: "blood-bank",
      slug: bank.slug,
      targetName: bank.name,
      subtitle: `${bank.area} · DGHS কোড: ${bank.dghsCode}`,
      fields: [
        { key: "address", label: "ঠিকানা", value: bank.address },
        { key: "phone", label: "যোগাযোগ", value: bank.contactInfo },
        { key: "schedule", label: "সেবার সময়", value: bank.serviceHours },
      ],
    }
  }

  if (type === "pharmacy") {
    const pharmacy = PHARMACY_PROFILES.find((item) => item.slug === slug)
    if (!pharmacy) return undefined
    return {
      targetType: "pharmacy",
      slug: pharmacy.slug,
      targetName: pharmacy.name,
      subtitle: `${pharmacy.areaLabel} · লাইসেন্স: ${pharmacy.licenseNo}`,
      fields: [
        { key: "address", label: "ঠিকানা", value: pharmacy.address },
        { key: "phone", label: "যোগাযোগ", value: pharmacy.contactDetail },
        { key: "schedule", label: "খোলার সময়", value: pharmacy.openingHours },
      ],
    }
  }

  if (type === "ambulance") {
    const amb = AMBULANCE_PROFILES.find((item) => item.slug === slug)
    if (!amb) return undefined
    return {
      targetType: "ambulance",
      slug: amb.slug,
      targetName: amb.name,
      subtitle: `${amb.area} · ${amb.vehicleType}`,
      fields: [
        { key: "phone", label: "যোগাযোগ", value: amb.contactDetail },
        { key: "fee", label: "প্রকাশিত ভাড়া", value: amb.publishedFare },
        { key: "address", label: "সেবার এলাকা", value: amb.serviceAreaNote },
      ],
    }
  }

  if (type === "test-price") {
    const test = ALL_MEDICAL_TESTS.find((item) => item.slug === slug)
    if (!test) return undefined
    return {
      targetType: "test-price",
      slug: test.slug,
      targetName: `${test.shortName} (${test.fullName})`,
      subtitle: "পরীক্ষার প্রকাশিত মূল্য তুলনা",
      fields: [
        { key: "fee", label: "পরীক্ষার নাম", value: test.fullName },
      ],
    }
  }

  return undefined
}

