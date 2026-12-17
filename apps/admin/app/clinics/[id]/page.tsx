import { notFound } from "next/navigation"

import { AdminFacilityForm } from "@/components/shared/admin-facility-form"
import { ADMIN_CLINICS } from "@/mocks/admin.mock"

type AdminClinicEditPageProps = {
  readonly params: Promise<{ id: string }>
}

export default async function AdminClinicEditPage({
  params,
}: AdminClinicEditPageProps) {
  const { id } = await params
  const clinic = ADMIN_CLINICS.find((item) => item.id === id)

  if (!clinic) {
    notFound()
  }

  return (
    <AdminFacilityForm
      backHref="/clinics"
      backLabel="সব ক্লিনিক"
      breadcrumbSectionLabel="ক্লিনিক ও ডায়াগনস্টিক"
      title={`সম্পাদনা: ${clinic.name}`}
      description="ক্লিনিক বা ডায়াগনস্টিক সেন্টারের প্রকাশিত তথ্য হালনাগাদ করুন।"
      nameLabel="ক্লিনিক বা ডায়াগনস্টিক সেন্টারের নাম"
      namePlaceholder="যেমন: আলফা ডায়াগনস্টিক সেন্টার"
      codeLabel="DGHS রেজিস্ট্রেশন কোড"
      initialData={{
        name: clinic.name,
        areaKey: clinic.areaKey,
        address: clinic.area,
        registryCode: clinic.codeOrMeta,
        sourceNote: "DGHS Facility Registry থেকে সংগৃহীত (ডেমো)।",
      }}
    />
  )
}
