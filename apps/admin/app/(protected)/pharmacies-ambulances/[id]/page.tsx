import { getTransportRecord } from "@/services/facility.service"

import { AdminFacilityForm } from "@/components/shared/admin-facility-form"

type AdminServiceEditPageProps = {
  readonly params: Promise<{ id: string }>
}

export default async function AdminServiceEditPage({
  params,
}: AdminServiceEditPageProps) {
  const { id } = await params
  const { record, history } = await getTransportRecord(id)

  return (
    <AdminFacilityForm
      kind={"facilityType" in record ? "pharmacy" : "ambulance"}
      backHref="/pharmacies-ambulances"
      backLabel="সব ফার্মেসি ও অ্যাম্বুলেন্স"
      breadcrumbSectionLabel="ফার্মেসি ও অ্যাম্বুলেন্স"
      title={`সম্পাদনা: ${record.name}`}
      description="ফার্মেসি বা অ্যাম্বুলেন্স সেবার প্রকাশিত পরিচয়, যোগাযোগ ও উৎস হালনাগাদ করুন।"
      nameLabel="প্রতিষ্ঠান বা সেবাদাতার নাম"
      namePlaceholder="যেমন: মেসার্স সুশ্রী মেডিকেল স্টোর"
      codeLabel="লাইসেন্স / নিবন্ধন তথ্য"
      record={record}
      history={history}
    />
  )
}
