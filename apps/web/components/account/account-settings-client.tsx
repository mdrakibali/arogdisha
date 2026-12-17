"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { signOutDemoUser } from "@/lib/demo-auth"
import { Button } from "@arogdisha/ui/components/ui/button"

export function AccountSettingsClient() {
  const router = useRouter()
  const [deleteRequested, setDeleteRequested] = useState(false)

  function handleLogout() {
    signOutDemoUser()
    router.push("/login")
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-primary">অ্যাকাউন্ট সেটিংস</h2>
        <p className="text-base text-muted-foreground">
          অ্যাকাউন্ট, সেশন ও গোপনীয়তা নিয়ন্ত্রণ করুন।
        </p>
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h3 className="text-xl font-bold text-primary">গোপনীয়তা</h3>
        <p className="text-base text-muted-foreground">
          আপনার জমা দেওয়া তথ্য ও অ্যাকাউন্ট নিয়ন্ত্রণ করুন।
        </p>
        <Button
          variant="outline"
          size="lg"
          className="text-primary"
          render={<Link href="/help" />}
        >
          গোপনীয়তা নীতি
        </Button>
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h3 className="text-xl font-bold text-primary">
          অ্যাকাউন্ট থেকে বের হন
        </h3>
        <p className="text-base text-muted-foreground">
          এই ডিভাইসের সেশন শেষ করুন।
        </p>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="text-primary"
          onClick={handleLogout}
        >
          লগ আউট
        </Button>
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h3 className="text-xl font-bold text-primary">
          অ্যাকাউন্ট মুছে ফেলার অনুরোধ
        </h3>
        <p className="text-base text-muted-foreground">
          তথ্য সংরক্ষণের নীতি অনুযায়ী অনুরোধ পর্যালোচনা করা হবে।
        </p>
        {deleteRequested ? (
          <p className="rounded-lg bg-accent px-3.5 py-2.5 text-sm font-medium text-primary">
            অ্যাকাউন্ট মুছে ফেলার অনুরোধ গৃহীত হয়েছে (ডেমো)।
          </p>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="text-primary"
            onClick={() => setDeleteRequested(true)}
          >
            অনুরোধ পাঠান
          </Button>
        )}
      </div>
    </div>
  )
}

