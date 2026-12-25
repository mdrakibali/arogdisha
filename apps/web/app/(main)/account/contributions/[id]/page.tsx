import {
  CONTRIBUTION_CATEGORY_LABELS,
  CONTRIBUTION_FIELD_LABELS,
} from "@arogdisha/contracts"
import {
  getContributionFacilityOptions,
  getContributionTestOptions,
} from "@/services/contribution-lookups.service"
import { notFound } from "next/navigation"
import { z } from "zod"
import { ApiClientError } from "@arogdisha/api-client"

import { AccountAccessNotice } from "@/components/account/account-access-notice"
import { AccountShell } from "@/components/account/account-shell"
import { ContributionEditForm } from "@/components/account/contribution-edit-form"
import { CONTRIBUTION_STATUS_LABELS } from "@/constants/account.constant"
import { type ContributionField } from "@/constants/contribution-fields.constant"
import { requireProfile } from "@/services/account.service"
import { getMyContribution } from "@/services/contribution.service"
import {
  getSpecialties,
  getUpazilas,
} from "@/services/directory-lookups.service"

export const metadata = { title: "অবদানের বিস্তারিত | আরোগদিশা" }

export default async function ContributionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const id = z.uuid().safeParse((await params).id)
  if (!id.success) notFound()
  const session = await requireProfile(`/account/contributions/${id.data}`)
  if (session.status !== "active")
    return <AccountAccessNotice status={session.status} />
  const item = await getMyContribution(id.data).catch((error: unknown) => {
    if (error instanceof ApiClientError && error.statusCode === 403) return null
    throw error
  })
  if (!item) return <AccountAccessNotice status="forbidden" />
  const editable = ["DRAFT", "PENDING", "NEEDS_REVISION"].includes(item.status)
  const [upazilas, specialties, facilities, tests] = await Promise.all([
    editable && !item.targetEntityId && item.category !== "doctor"
      ? getUpazilas()
      : [],
    editable && item.category === "doctor" ? getSpecialties() : [],
    editable && !item.targetEntityId && item.category === "doctor"
      ? getContributionFacilityOptions()
      : undefined,
    editable && !item.targetEntityId && item.category === "clinic"
      ? getContributionTestOptions()
      : undefined,
  ])
  const date = new Intl.DateTimeFormat("bn-BD", {
    dateStyle: "medium",
    timeZone: "Asia/Dhaka",
  })
  return (
    <AccountShell
      activeId="contributions"
      breadcrumbLabel="অবদানের বিস্তারিত"
      title={CONTRIBUTION_CATEGORY_LABELS[item.category]}
      description={CONTRIBUTION_STATUS_LABELS[item.status]}
    >
      <div className="space-y-5 rounded-xl border border-border bg-card p-5">
        {item.sourceNote ? (
          <p className="break-words">উৎস · {item.sourceNote}</p>
        ) : null}
        {item.conflict ? (
          <p role="status">সংশ্লিষ্ট প্রকাশিত রেকর্ড পরিবর্তিত হয়েছে।</p>
        ) : null}
        <dl className="space-y-2">
          {Object.entries(item.proposedPayload).map(([field, value]) => (
            <div key={field}>
              <dt className="font-semibold text-primary">
                {CONTRIBUTION_FIELD_LABELS[field as ContributionField] ?? field}
              </dt>
              <dd className="break-words">
                {value === null
                  ? "প্রকাশিত তথ্য নেই"
                  : typeof value === "object"
                    ? JSON.stringify(value)
                    : String(value)}
              </dd>
            </div>
          ))}
        </dl>
        <h2 className="text-xl font-semibold text-primary">
          পর্যালোচনার ইতিহাস
        </h2>
        {item.moderationHistory.length ? (
          <ul className="space-y-2">
            {item.moderationHistory.map((entry, index) => (
              <li key={`${entry.createdAt}:${index}`}>
                {CONTRIBUTION_STATUS_LABELS[entry.decision]} ·{" "}
                {date.format(new Date(entry.createdAt))}
                <p>{entry.reason}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p>পর্যালোচনার সিদ্ধান্ত এখনো নেই।</p>
        )}
        {editable ? (
          <ContributionEditForm
            item={item}
            facilities={facilities}
            tests={tests}
            upazilas={upazilas.map((part) => ({
              value: part.slug,
              label: part.name,
            }))}
            specialties={specialties.map((part) => ({
              value: part.id,
              label: part.name,
            }))}
          />
        ) : null}
      </div>
    </AccountShell>
  )
}
