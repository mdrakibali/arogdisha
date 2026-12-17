import { notFound } from "next/navigation"

import { AdminFacilityForm } from "@/components/shared/admin-facility-form"
import { ADMIN_PHARMACY_AMBULANCE_ROWS } from "@/mocks/admin.mock"

type AdminServiceEditPageProps = {
  readonly params: Promise<{ id: string }>
}

export default async function AdminServiceEditPage({
  params,
}: AdminServiceEditPageProps) {
  const { id } = await params
  const service = ADMIN_PHARMACY_AMBULANCE_ROWS.find((item) => item.id === id)

  if (!service) {
    notFound()
  }

  return (
    <AdminFacilityForm
      backHref="/pharmacies-ambulances"
      backLabel="সব ফার্মেসি ও অ্যাম্বুলেন্স"
      breadcrumbSectionLabel="ফার্মেসি ও অ্যাম্বুলেন্স"
      title={`সম্পাদনা: ${service.name}`}
      description="ফার্মেসি বা অ্যাম্বুলেন্স সেবার প্রকাশিত পরিচয়, যোগাযোগ ও উৎস হালনাগাদ করুন।"
      nameLabel="প্রতিষ্ঠান বা সেবাদাতার নাম"
      namePlaceholder="যেমন: মেসার্স সুশ্রী মেডিকেল স্টোর"
      codeLabel="লাইসেন্স / নিবন্ধন তথ্য"
      initialData={{
        name: service.name,
        areaKey: service.areaKey,
        address: service.area,
        registryCode: service.codeOrMeta,
        sourceNote: "DGDA / প্রকাশিত তালিকা থেকে সংগৃহীত (ডেমো)।",
      }}
    />
  )
}

