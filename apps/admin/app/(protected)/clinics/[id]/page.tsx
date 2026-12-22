import { getFacilityRecord } from "@/services/facility.service"

import { AdminFacilityForm } from "@/components/shared/admin-facility-form"

type AdminClinicEditPageProps = {
  readonly params: Promise<{ id: string }>
}

export default async function AdminClinicEditPage({
  params,
}: AdminClinicEditPageProps) {
  const { id } = await params
  const { record, history } = await getFacilityRecord(
    id,
    "clinic_diagnostic",
    `/clinics/${id}`,
  )

  return (
    <AdminFacilityForm
      kind="clinic_diagnostic"
      backHref="/clinics"
      backLabel="সব ক্লিনিক"
      breadcrumbSectionLabel="ক্লিনিক ও ডায়াগনস্টিক"
      title={`সম্পাদনা: ${record.name}`}
      description="ক্লিনিক বা ডায়াগনস্টিক সেন্টারের প্রকাশিত তথ্য হালনাগাদ করুন।"
      nameLabel="ক্লিনিক বা ডায়াগনস্টিক সেন্টারের নাম"
      namePlaceholder="যেমন: আলফা ডায়াগনস্টিক সেন্টার"
      codeLabel="DGHS রেজিস্ট্রেশন কোড"
      record={record}
      history={history}
    />
  )
}
