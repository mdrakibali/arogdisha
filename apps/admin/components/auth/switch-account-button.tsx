"use client"

import { useState } from "react"
import { signOutAdmin } from "@/lib/auth-client"
import { Button } from "@arogdisha/ui/components/ui/button"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"

export function SwitchAccountButton() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(false)
  return (
    <div className="space-y-3">
      {error && (
        <FormAlert
          variant="error"
          message="সেশন শেষ করা যায়নি। আবার চেষ্টা করুন।"
        />
      )}
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={async () => {
          if (pending) return
          setError(false)
          setPending(true)
          if (!(await signOutAdmin())) setError(true)
          setPending(false)
        }}
      >
        অন্য অ্যাকাউন্টে প্রবেশ করুন
      </Button>
    </div>
  )
}
