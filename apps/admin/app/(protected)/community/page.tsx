import { CommunityQueue } from "@/components/community/community-queue"
import type { AdminSearchParams } from "@/lib/admin-query"
import { getCommunityItems } from "@/services/moderation.service"

export default async function AdminCommunityPage({
  searchParams,
}: {
  searchParams: AdminSearchParams
}) {
  return <CommunityQueue {...await getCommunityItems(searchParams)} />
}
