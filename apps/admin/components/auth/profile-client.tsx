"use client"

import { useState } from "react"
import type { MeUserDto } from "@arogdisha/contracts"
import { useSignOut } from "@/hooks/use-sign-out"
import { formatAdminDate, statusBadge } from "@/lib/admin-display"
import { ShieldCheck } from "lucide-react"

import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { AdminUserAvatar } from "@/components/shared/admin-photo"
import { PERMISSION_LABELS, ROLE_GUIDE } from "@/constants/role.constant"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@arogdisha/ui/components/ui/alert-dialog"
import { Button } from "@arogdisha/ui/components/ui/button"

export function ProfileClient({ profile }: { profile: MeUserDto }) {
  const [sessionMessage, setSessionMessage] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const endSession = useSignOut()

  async function signOut() {
    if (pending) return
    setPending(true)
    if (!(await endSession()))
      setSessionMessage("সেশন শেষ করা যায়নি। আবার চেষ্টা করুন।")
    setPending(false)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          আমার অ্যাডমিন প্রোফাইল
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          লগইন করা অ্যাডমিনের পরিচয় ও সেশন নিয়ন্ত্রণ।
        </p>
      </div>

      {sessionMessage ? (
        <p
          role="status"
          className="rounded-xl border border-action/30 bg-accent px-4 py-3 text-sm font-medium text-primary"
        >
          {sessionMessage}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="admin-identity-heading"
          className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-xs lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <AdminUserAvatar
                name={profile.name}
                image={profile.image}
                className="size-12 ring-2 ring-accent"
              />
              <div className="min-w-0">
                <h2
                  id="admin-identity-heading"
                  className="truncate text-xl font-bold text-primary"
                >
                  {profile.name}
                </h2>
                <p className="truncate text-sm text-muted-foreground">
                  {profile.email}
                </p>
              </div>
            </div>
            <AdminStatusBadge
              status={statusBadge(profile.status).status}
              label={ROLE_GUIDE[profile.role].label}
            />
          </div>

          <dl className="divide-y divide-border border-t border-border">
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-muted-foreground">প্রবেশ পদ্ধতি</dt>
              <dd className="font-semibold text-primary">Google Auth</dd>
            </div>
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-muted-foreground">অ্যাকাউন্টের অবস্থা</dt>
              <dd className="font-semibold text-primary">
                {statusBadge(profile.status).label}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-muted-foreground">অ্যাকাউন্ট তৈরির তারিখ</dt>
              <dd className="font-semibold text-primary">
                {formatAdminDate(profile.createdAt)}
              </dd>
            </div>
          </dl>

          <AlertDialog>
            <AlertDialogTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-10 rounded-xl text-destructive"
                />
              }
            >
              অ্যাডমিন সেশন শেষ করুন
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="text-lg font-bold text-primary">
                  অ্যাডমিন সেশন শেষ করতে চান?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-sm text-muted-foreground sm:text-base">
                  সেশন শেষ করলে মডারেশন প্যানেল ব্যবহার করতে পুনরায় অনুমোদিত
                  অ্যাকাউন্ট দিয়ে প্রবেশ করতে হবে।
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>বাতিল করুন</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  disabled={pending}
                  onClick={() => void signOut()}
                >
                  হ্যাঁ, সেশন শেষ করুন
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </section>

        <aside
          aria-labelledby="admin-permissions-heading"
          className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-xs lg:col-span-5"
        >
          <div className="flex items-center gap-2 text-primary">
            <ShieldCheck className="size-5 text-action" aria-hidden="true" />
            <h2
              id="admin-permissions-heading"
              className="text-xl font-bold text-primary"
            >
              অনুমোদিত ক্ষমতা
            </h2>
          </div>

          <ul className="space-y-2.5 text-sm text-foreground">
            {profile.permissions.map((perm) => (
              <li key={perm} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-action"
                />
                <span>{PERMISSION_LABELS[perm] ?? perm}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  )
}
