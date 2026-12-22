import { getFacilityRecord } from "@/services/facility.service"

import { AdminFacilityForm } from "@/components/shared/admin-facility-form"

type AdminBloodBankEditPageProps = {
  readonly params: Promise<{ id: string }>
}

export default async function AdminBloodBankEditPage({
  params,
}: AdminBloodBankEditPageProps) {
  const { id } = await params
  const { record, history, bloodBank } = await getFacilityRecord(
    id,
    "blood_bank",
    `/blood-banks/${id}`,
  )

  return (
    <AdminFacilityForm
      kind="blood_bank"
      backHref="/blood-banks"
      backLabel="সব ব্লাড ব্যাংক"
      breadcrumbSectionLabel="ব্লাড ব্যাংক"
      title={`সম্পাদনা: ${record.name}`}
      description="ব্লাড ব্যাংকের পরিচয়, যোগাযোগ ও নিবন্ধন কোড হালনাগাদ করুন।"
      nameLabel="ব্লাড ব্যাংকের নাম"
      namePlaceholder="যেমন: ঠাকুরগাঁও ব্লাড ব্যাংক"
      codeLabel="DGHS লাইসেন্স / রেজিস্ট্রেশন কোড"
      record={record}
      history={history}
      bloodBank={bloodBank}
    />
  )
}
