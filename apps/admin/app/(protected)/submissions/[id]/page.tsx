import { getAdminData, getAdminProfile } from "@/services/session.service"

import { SubmissionReviewClient } from "@/components/submissions/submission-review-client"

type AdminSubmissionDetailPageProps = {
  readonly params: Promise<{ id: string }>
}

export default async function AdminSubmissionDetailPage({
  params,
}: AdminSubmissionDetailPageProps) {
  const { id } = await params
  const path = `/submissions/${id}`
  const profile = await getAdminProfile(path)
  const canCite = profile.permissions.includes("verification:execute")
  const canLookUp =
    profile.permissions.includes("doctor:manage") &&
    profile.permissions.includes("test_price:manage")
  const [{ data: submission }, sources, specialties, facilities] =
    await Promise.all([
      getAdminData((api) => api.getContributionById(id), path),
      canCite ? getAdminData((api) => api.listSources(), path) : undefined,
      canLookUp
        ? getAdminData((api) => api.listSpecialties(), path)
        : undefined,
      canLookUp
        ? getAdminData((api) => api.lookupPriceFacilities({ limit: 50 }), path)
        : undefined,
    ])

  return (
    <SubmissionReviewClient
      key={submission.updatedAt}
      submission={submission}
      sources={sources?.data}
      recordNames={Object.fromEntries(
        [...(specialties?.data ?? []), ...(facilities?.data ?? [])].map(
          ({ id, name }) => [id, name],
        ),
      )}
    />
  )
}
