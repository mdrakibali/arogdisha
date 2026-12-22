import { DoctorEditorClient } from "@/components/doctors/doctor-editor-client"
import { getDoctorEditor } from "@/services/doctor.service"

export default async function AdminNewDoctorPage() {
  return <DoctorEditorClient {...await getDoctorEditor()} />
}
