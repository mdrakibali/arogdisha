import { CLINIC_DIRECTORY_ITEMS } from "@/mocks/clinic.mock"
import { DOCTOR_PROFILES } from "@/mocks/doctor.mock"
import type {
  DiagnosticPreviewItem,
  DoctorPreviewItem,
} from "@/types/home.type"

export const HOME_DOCTOR_PREVIEWS: readonly DoctorPreviewItem[] =
  DOCTOR_PROFILES.slice(0, 3).map((doctor) => ({
    id: doctor.id,
    name: doctor.name,
    initials: doctor.initials,
    specialty: doctor.specialty,
    degrees: doctor.degrees,
    chamberName: doctor.chamberName,
    chamberStatusNote: doctor.chamberStatusNote,
    ratingLabel: doctor.ratingLabel,
    imageSrc: doctor.imageSrc,
    imageAlt: doctor.imageAlt,
    href: `/doctors/${doctor.slug}`,
  }))

export const HOME_DIAGNOSTIC_PREVIEWS: readonly DiagnosticPreviewItem[] =
  CLINIC_DIRECTORY_ITEMS.slice(0, 3).map((clinic) => ({
    id: clinic.id,
    name: clinic.name,
    location: clinic.area,
    dghsCode: clinic.dghsCode,
    testStatusLabel: "পরীক্ষা ও ডেমো মূল্য দেখুন",
    verificationLabel: "ডেমো তথ্য",
    imageSrc: clinic.imageSrc,
    imageAlt: clinic.imageAlt,
    href: `/clinics/${clinic.id}`,
  }))
