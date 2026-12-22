import { HospitalEditorClient } from "@/components/hospitals/hospital-editor-client"
import { getFacilityRecord } from "@/services/facility.service"
import { getAdminData } from "@/services/session.service"

export default async function AdminEditHospitalPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const path = `/hospitals/${id}`
  const [{ record, history }, { data: sections }, { data: sources }] =
    await Promise.all([
      getFacilityRecord(id, "hospital", path),
      getAdminData((api) => api.getHospitalSections(id), path),
      getAdminData((api) => api.listSources(), path),
    ])
  return (
    <HospitalEditorClient
      title="হাসপাতাল ও ভিজিটর গাইড সম্পাদনা"
      description={`${record.name}-এর মূল তথ্য, বিভাগ ও ধাপে ধাপে ভিজিটর গাইড হালনাগাদ করুন।`}
      record={record}
      history={history}
      sections={sections}
      sources={sources}
    />
  )
}
