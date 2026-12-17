import { notFound } from "next/navigation"

import { AdminFacilityForm } from "@/components/shared/admin-facility-form"
import { ADMIN_BLOOD_BANKS } from "@/mocks/admin.mock"

type AdminBloodBankEditPageProps = {
  readonly params: Promise<{ id: string }>
}

export default async function AdminBloodBankEditPage({
  params,
}: AdminBloodBankEditPageProps) {
  const { id } = await params
  const bank = ADMIN_BLOOD_BANKS.find((item) => item.id === id)

  if (!bank) {
    notFound()
  }

  return (
    <AdminFacilityForm
      backHref="/blood-banks"
      backLabel="সব ব্লাড ব্যাংক"
      breadcrumbSectionLabel="ব্লাড ব্যাংক"
      title={`সম্পাদনা: ${bank.name}`}
      description="ব্লাড ব্যাংকের পরিচয়, যোগাযোগ ও নিবন্ধন কোড হালনাগাদ করুন।"
      nameLabel="ব্লাড ব্যাংকের নাম"
      namePlaceholder="যেমন: ঠাকুরগাঁও ব্লাড ব্যাংক"
      codeLabel="DGHS লাইসেন্স / রেজিস্ট্রেশন কোড"
      initialData={{
        name: bank.name,
        areaKey: bank.areaKey,
        address: bank.area,
        registryCode: bank.codeOrMeta,
        sourceNote: "DGHS Facility Registry থেকে সংগৃহীত (ডেমো)।",
      }}
    />
  )
}
