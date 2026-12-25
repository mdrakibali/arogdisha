import type { SearchResultItem } from "@arogdisha/contracts"

export const correctionTargetOptions = [
  { value: "doctor", label: "ডাক্তার", entity: "doctor" },
  {
    value: "doctor_chamber",
    label: "চেম্বার ও সময়সূচি",
    entity: "doctor",
    child: true,
  },
  {
    value: "clinic",
    label: "ক্লিনিক ও ডায়াগনস্টিক",
    entity: "clinic_diagnostic",
  },
  {
    value: "test_price",
    label: "পরীক্ষার মূল্য",
    entity: "clinic_diagnostic",
    child: true,
  },
  { value: "hospital", label: "হাসপাতাল", entity: "hospital" },
  {
    value: "hospital_fee",
    label: "হাসপাতালের ফি",
    entity: "hospital",
    child: true,
  },
  { value: "blood-bank", label: "ব্লাড ব্যাংক", entity: "blood_bank" },
  {
    value: "blood_bank_service",
    label: "ব্লাড ব্যাংকের সেবা ও ফি",
    entity: "blood_bank",
    child: true,
  },
  { value: "pharmacy", label: "ফার্মেসি", entity: "pharmacy" },
  { value: "ambulance", label: "অ্যাম্বুলেন্স", entity: "ambulance" },
  { value: "emergency_contact", label: "জরুরি যোগাযোগ", child: true },
] satisfies readonly {
  value: string
  label: string
  entity?: SearchResultItem["entityType"]
  child?: boolean
}[]
