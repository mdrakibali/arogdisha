import { notFound } from "next/navigation"

import { SubmissionReviewClient } from "@/components/submissions/submission-review-client"
import { ADMIN_SUBMISSIONS } from "@/mocks/admin.mock"

type AdminSubmissionDetailPageProps = {
  readonly params: Promise<{ id: string }>
}

export default async function AdminSubmissionDetailPage({
  params,
}: AdminSubmissionDetailPageProps) {
  const { id } = await params
  const submission = ADMIN_SUBMISSIONS.find((item) => item.id === id)

  if (!submission) {
    notFound()
  }

  return <SubmissionReviewClient submission={submission} />
}

