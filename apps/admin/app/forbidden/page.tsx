import { SwitchAccountButton } from "@/components/auth/switch-account-button"
import { AdminIllustration } from "@/components/shared/admin-illustration"

export default function AdminForbiddenPage() {
  return (
    <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-border bg-card p-8 text-center">
      <AdminIllustration name="forbidden" className="mx-auto h-auto w-64" />
      <h1 className="text-2xl font-bold text-primary">
        এই অ্যাকাউন্টের অনুমতি নেই
      </h1>
      <p className="text-sm text-muted-foreground">
        অ্যাডমিন প্যানেলে ঢুকতে অনুমোদিত অ্যাকাউন্ট লাগে। অন্য Google অ্যাকাউন্ট দিয়ে
        চেষ্টা করুন।
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <SwitchAccountButton />
      </div>
    </div>
  )
}
