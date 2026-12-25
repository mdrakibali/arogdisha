import { EmergencyContactForm } from "@/components/emergency/emergency-contact-form"
import { getEmergencyContact } from "@/services/emergency.service"

export default async function AdminEditEmergencyContactPage({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>
}) {
  const contact = await getEmergencyContact((await params).id)
  return <EmergencyContactForm contact={contact} />
}
