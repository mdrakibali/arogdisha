"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { useDemoAuth } from "@/hooks/use-demo-auth"
import { signInDemoUser, signOutDemoUser } from "@/lib/demo-auth"
import { Button } from "@arogdisha/ui/components/ui/button"
import { ConfirmActionDialog } from "@/components/shared/confirm-action-dialog"

export function LoginCardClient() {
  const router = useRouter()
  const user = useDemoAuth()

  function handleDemoLogin() {
    signInDemoUser()
    router.push("/account")
  }

  function handleDemoLogout() {
    signOutDemoUser()
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8 lg:col-span-5">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-action hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        <span>হোমে ফিরুন</span>
      </Link>

      <div className="mt-4 space-y-2">
        <h1
          id="login-heading"
          className="text-2xl font-bold text-primary sm:text-3xl"
        >
          আরোগদিশায় প্রবেশ করুন
        </h1>
        <p className="text-base text-muted-foreground">
          মতামত, অভিযোগ ও তথ্য সংশোধন জমা দিতে Google অ্যাকাউন্ট ব্যবহার করুন।
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {user ? (
          <div className="space-y-3 rounded-xl border border-action/30 bg-accent/60 p-4">
            <p className="text-sm font-semibold text-primary">
              আপনি {user.name} হিসেবে প্রবেশ করেছেন (ডেমো)।
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="action"
                size="default"
                render={<Link href="/account" />}
              >
                আমার অ্যাকাউন্টে যান
              </Button>
              <ConfirmActionDialog
                trigger={
                  <Button type="button" variant="outline" size="default">
                    লগ আউট
                  </Button>
                }
                title="লগ আউট করতে চান?"
                description="এই ডিভাইস থেকে আপনার বর্তমান সেশন শেষ হয়ে যাবে।"
                confirmLabel="হ্যাঁ, লগ আউট করুন"
                variant="action"
                onConfirm={handleDemoLogout}
              />
            </div>
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleDemoLogin}
            className="w-full text-base font-semibold text-primary"
          >
            Google দিয়ে প্রবেশ করুন (ডেমো)
          </Button>
        )}

        <p className="text-sm text-muted-foreground">
          সাধারণ তথ্য দেখতে প্রবেশের প্রয়োজন নেই।
        </p>

        <div className="border-t border-border pt-4">
          <Link
            href="/help"
            className="text-sm font-medium text-action hover:underline"
          >
            গোপনীয়তা নীতি ও ব্যবহারের শর্তাবলি
          </Link>
        </div>
      </div>
    </div>
  )
}
