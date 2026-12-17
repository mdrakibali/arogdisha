import { DoctorEditorClient } from "@/components/doctors/doctor-editor-client"
import { ADMIN_DOCTOR_EDITORS } from "@/mocks/admin.mock"

type AdminDoctorEditPageProps = {
  readonly params: Promise<{ slug: string }>
}

export default async function AdminDoctorEditPage({
  params,
}: AdminDoctorEditPageProps) {
  const { slug } = await params
  const data =
    ADMIN_DOCTOR_EDITORS[slug] ??
    ADMIN_DOCTOR_EDITORS["dr-chandan-kumar-sen"]

  return <DoctorEditorClient initialData={data} />
}

