import { AdminLoginCard } from "@/components/auth/admin-login-card"

import { adminSessionOrigins } from "@/lib/api-configuration"

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ oauthError?: string }>
}) {
  return (
    <div className="py-12">
      <AdminLoginCard
        available={adminSessionOrigins() !== null}
        failed={Boolean((await searchParams).oauthError)}
      />
    </div>
  )
}
