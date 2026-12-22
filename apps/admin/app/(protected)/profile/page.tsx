import { ProfileClient } from "@/components/auth/profile-client"
import { getAdminProfile } from "@/services/session.service"

export default async function AdminProfilePage() {
  return <ProfileClient profile={await getAdminProfile("/profile")} />
}
