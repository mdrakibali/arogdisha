import { AdminFacilityForm } from "@/components/shared/admin-facility-form"

export default function AdminNewBloodBankPage() {
  return (
    <AdminFacilityForm
      kind="blood_bank"
      backHref="/blood-banks"
      backLabel="সব ব্লাড ব্যাংক"
      title="নতুন ব্লাড ব্যাংক যোগ করুন"
      description="রক্ত পরিসঞ্চালন কেন্দ্র বা ব্লাড ব্যাংকের প্রকাশিত তথ্য ও নিবন্ধন কোড যোগ করুন।"
      nameLabel="ব্লাড ব্যাংকের নাম"
      namePlaceholder="যেমন: ঠাকুরগাঁও ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার"
      codeLabel="DGHS লাইসেন্স / রেজিস্ট্রেশন কোড"
    />
  )
}
