import { redirect } from "next/navigation"

import { staffQueueUrl } from "@/lib/staff-queue"

/** Notifications hold paths of this site. These lead staff on to Admin. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ queue: string }> },
) {
  const { queue } = await params
  redirect(staffQueueUrl(process.env.NEXT_PUBLIC_WEB_URL, queue) ?? "/")
}
