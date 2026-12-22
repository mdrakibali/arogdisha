import { DoctorEditorClient } from "@/components/doctors/doctor-editor-client"
import { getDoctorEditor } from "@/services/doctor.service"

export default async function AdminEditDoctorPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  return <DoctorEditorClient {...await getDoctorEditor((await params).slug)} />
}
