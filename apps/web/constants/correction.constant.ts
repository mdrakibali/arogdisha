export const CORRECTION_TARGET_TYPE_OPTIONS = [
  { value: "test-price", label: "পরীক্ষার মূল্য (Test Price)" },
  { value: "doctor", label: "ডাক্তার ও চেম্বার" },
  { value: "clinic", label: "ক্লিনিক ও ডায়াগনস্টিক" },
  { value: "hospital", label: "হাসপাতাল" },
  { value: "blood-bank", label: "ব্লাড ব্যাংক" },
  { value: "pharmacy", label: "ফার্মেসি" },
  { value: "ambulance", label: "অ্যাম্বুলেন্স" },
] as const

export const CORRECTION_FIELD_OPTIONS = [
  { value: "fee", label: "পরীক্ষার ফি / ভিজিট / ভাড়া" },
  { value: "phone", label: "ফোন নম্বর / যোগাযোগ" },
  { value: "schedule", label: "চেম্বার বা খোলার সময়সূচি" },
  { value: "address", label: "ঠিকানা / অবস্থান" },
  { value: "services", label: "সেবা বা বিভাগের তথ্য" },
  { value: "other", label: "অন্যান্য তথ্য" },
] as const

