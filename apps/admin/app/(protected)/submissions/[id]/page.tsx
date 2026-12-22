import { getAdminData } from "@/services/session.service"

import { SubmissionReviewClient } from "@/components/submissions/submission-review-client"

type AdminSubmissionDetailPageProps = {
  readonly params: Promise<{ id: string }>
}

export default async function AdminSubmissionDetailPage({
  params,
}: AdminSubmissionDetailPageProps) {
  const { id } = await params
  const { data: submission } = await getAdminData(
    (api) => api.getContributionById(id),
    `/submissions/${id}`,
  )

  return (
    <SubmissionReviewClient
      key={submission.updatedAt}
      submission={submission}
    />
  )
}
