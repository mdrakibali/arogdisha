import { AdminFacilityForm } from "@/components/shared/admin-facility-form"

export default function AdminNewClinicPage() {
  return (
    <AdminFacilityForm
      kind="clinic_diagnostic"
      backHref="/clinics"
      backLabel="সব ক্লিনিক"
      title="নতুন ক্লিনিক / ডায়াগনস্টিক যোগ করুন"
      description="ক্লিনিক বা ডায়াগনস্টিক সেন্টারের প্রকাশিত পরিচয়, যোগাযোগ ও উৎস যোগ করুন।"
      nameLabel="ক্লিনিক বা ডায়াগনস্টিক সেন্টারের নাম"
      namePlaceholder="যেমন: আলফা ডায়াগনস্টিক সেন্টার"
      codeLabel="DGHS রেজিস্ট্রেশন কোড"
    />
  )
}
