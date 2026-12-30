"use client"

import { useState } from "react"
import { useSignOut } from "@/hooks/use-sign-out"
import { Button } from "@arogdisha/ui/components/ui/button"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"

export function SwitchAccountButton() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(false)
  const signOut = useSignOut()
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
          if (!(await signOut())) setError(true)
          setPending(false)
        }}
      >
        অন্য অ্যাকাউন্টে প্রবেশ করুন
      </Button>
    </div>
  )
}
