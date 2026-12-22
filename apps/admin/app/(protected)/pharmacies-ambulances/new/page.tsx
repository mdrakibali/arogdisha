import { AdminFacilityForm } from "@/components/shared/admin-facility-form"

export default function AdminNewServicePage() {
  return (
    <AdminFacilityForm
      kind="pharmacy"
      backHref="/pharmacies-ambulances"
      backLabel="সব ফার্মেসি ও অ্যাম্বুলেন্স"
      title="নতুন ফার্মেসি বা অ্যাম্বুলেন্স যোগ করুন"
      description="ফার্মেসি বা অ্যাম্বুলেন্স সেবার প্রকাশিত পরিচয়, যোগাযোগ ও উৎস যোগ করুন।"
      nameLabel="প্রতিষ্ঠান বা সেবাদাতার নাম"
      namePlaceholder="যেমন: মেসার্স সুশ্রী মেডিকেল স্টোর বা সদর অ্যাম্বুলেন্স"
      codeLabel="লাইসেন্স / নিবন্ধন তথ্য (ঐচ্ছিক)"
    />
  )
}
