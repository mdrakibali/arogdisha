import { AdminLoginCard } from "@/components/auth/admin-login-card"
import { AdminIllustration } from "@/components/shared/admin-illustration"
import { adminSessionOrigins } from "@/lib/api-configuration"

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ oauthError?: string }>
}) {
  return (
    <div className="mx-auto grid max-w-4xl items-center overflow-hidden rounded-2xl border border-border bg-card md:my-8 md:grid-cols-2">
      <AdminIllustration
        name="login"
        className="hidden h-full w-full object-cover md:block"
      />
      <AdminLoginCard
        available={adminSessionOrigins() !== null}
        failed={Boolean((await searchParams).oauthError)}
      />
    </div>
  )
}
