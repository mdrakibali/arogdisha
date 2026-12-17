import { ContributorsManagementClient } from "@/components/contributors/contributors-management-client"
import { ADMIN_MANAGED_USERS } from "@/mocks/admin.mock"

export default function AdminContributorsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          তথ্যদাতা, ব্যবহারকারী ও ভূমিকা
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          নাগরিক ব্যবহারকারী, বিশ্বস্ত তথ্যদাতা ও মডারেটরদের ভূমিকা পরিচালনা এবং
          সাময়িক স্থগিত বা ব্লক নিয়ন্ত্রণ করুন।
        </p>
      </div>

      <ContributorsManagementClient initialUsers={ADMIN_MANAGED_USERS} />
    </div>
  )
}
