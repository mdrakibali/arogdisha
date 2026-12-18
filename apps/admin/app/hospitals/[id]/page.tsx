import { HospitalEditorClient } from "@/components/hospitals/hospital-editor-client"

export default async function AdminEditHospitalPage({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>
}) {
  const { id } = await params

  return (
    <HospitalEditorClient
      title="হাসপাতাল ও ভিজিটর গাইড সম্পাদনা"
      description={`রেকর্ড (${id})-এর মূল তথ্য, বিভাগ ও ধাপে ধাপে ভিজিটর গাইড হালনাগাদ করুন।`}
      initialData={{
        name: "২৫০ শয্যা বিশিষ্ট জেনারেল হাসপাতাল, ঠাকুরগাঁও",
        areaKey: "sadar",
        address: "হাসপাতাল রোড, ঠাকুরগাঁও সদর",
        registryCode: "DGHS-THK-250",
        sourceNote: "DGHS Facility Registry",
      }}
    />
  )
}

