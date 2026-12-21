import type { SearchResultItem } from "@arogdisha/contracts"

export const SEARCH_CATEGORIES = [
  { id: "all", label: "সব" },
  { id: "hospital", label: "হাসপাতাল" },
  { id: "doctor", label: "ডাক্তার" },
  { id: "clinic_diagnostic", label: "ক্লিনিক ও ডায়াগনস্টিক" },
  { id: "test", label: "পরীক্ষা" },
  { id: "pharmacy", label: "ফার্মেসি" },
  { id: "blood_bank", label: "ব্লাড ব্যাংক" },
  { id: "ambulance", label: "অ্যাম্বুলেন্স" },
  { id: "emergency", label: "জরুরি সেবা" },
] as const satisfies readonly {
  id: SearchResultItem["entityType"] | "all"
  label: string
}[]
