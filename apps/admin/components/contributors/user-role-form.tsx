"use client"

import { useActionState, useState } from "react"
import { USER_ROLES, type AdminUserSummary } from "@arogdisha/contracts"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"

import { changeUserRole } from "@/actions/users.action"
import type { AdminActionState } from "@/lib/admin-action"

export function UserRoleForm({ user }: { user: AdminUserSummary }) {
  const [role, setRole] = useState<string>(user.role)
  const [state, action] = useActionState(changeUserRole.bind(null, user.id), {
    status: "idle",
  } satisfies AdminActionState)
  return (
    <form action={action} className="space-y-3 border-t border-border pt-3">
      <FormSelect
        id="user-role"
        name="role"
        label="অ্যাকাউন্টের ভূমিকা"
        options={USER_ROLES.map((value) => ({ value, label: value }))}
        value={role}
        onValueChange={setRole}
      />
      <FormInput
        id="role-reason"
        name="reason"
        label="ভূমিকা বদলের কারণ"
        required
      />
      {state.message && (
        <FormAlert
          variant={state.status === "error" ? "error" : "success"}
          message={state.message}
        />
      )}
      <SubmitButton
        disabled={role === user.role}
        label="ভূমিকা পরিবর্তন করুন"
        pendingLabel="সংরক্ষণ হচ্ছে..."
      />
    </form>
  )
}
