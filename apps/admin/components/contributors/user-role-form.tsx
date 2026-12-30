"use client"

import { useState } from "react"
import { UserRoleSchema, type AdminUserSummary } from "@arogdisha/contracts"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"

import { changeUserRole } from "@/actions/users.action"
import { ROLE_GUIDE, ROLE_OPTIONS } from "@/constants/role.constant"
import { useAdminForm } from "@/lib/use-admin-form"

export function UserRoleForm({ user }: { user: AdminUserSummary }) {
  const [role, setRole] = useState<string>(user.role)
  const { state, pending, formProps } = useAdminForm(
    changeUserRole.bind(null, user.id),
  )
  return (
    <form {...formProps} className="space-y-3 border-t border-border pt-3">
      <FormSelect
        id="user-role"
        name="role"
        label="অ্যাকাউন্টের ভূমিকা"
        options={ROLE_OPTIONS}
        value={role}
        onValueChange={setRole}
        placeholder="ভূমিকা বেছে নিন"
        hint={ROLE_GUIDE[UserRoleSchema.parse(role)].can}
        error={state.errors?.role}
      />
      <FormInput
        id="role-reason"
        name="reason"
        label="ভূমিকা বদলের কারণ"
        required
        placeholder="যেমন: নিয়মিত সঠিক তথ্য দিচ্ছেন"
        error={state.errors?.reason}
      />
      {state.message && (
        <FormAlert
          variant={state.status === "error" ? "error" : "success"}
          message={state.message}
        />
      )}
      <SubmitButton
        pending={pending}
        disabled={role === user.role}
        label="ভূমিকা পরিবর্তন করুন"
        pendingLabel="সংরক্ষণ হচ্ছে..."
      />
    </form>
  )
}
