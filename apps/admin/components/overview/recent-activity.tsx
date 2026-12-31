import Link from "next/link"
import {
  Activity,
  Ambulance,
  ArrowUpRight,
  Building2,
  Droplets,
  FilePlus2,
  FlaskConical,
  ImageIcon,
  type LucideIcon,
  MessagesSquare,
  ShieldCheck,
  Siren,
  Star,
  Stethoscope,
  Tag,
  Users,
} from "lucide-react"
import type { AdminAuditEventItem } from "@arogdisha/contracts"

import { ROLE_GUIDE } from "@/constants/role.constant"
import { formatAdminDateTime } from "@/lib/admin-display"
import {
  auditActionLabel,
  auditEntityLabel,
  auditEventHref,
} from "@/lib/audit-display"

const ENTITY_ICONS: Record<string, LucideIcon> = {
  doctor: Stethoscope,
  doctor_chamber: Stethoscope,
  healthcare_facility: Building2,
  facility: Building2,
  hospital_fee: Building2,
  blood_bank_service: Droplets,
  ambulance: Ambulance,
  emergency_contact: Siren,
  test_price: Tag,
  medical_test: FlaskConical,
  contribution: FilePlus2,
  review: Star,
  community_post: MessagesSquare,
  community_comment: MessagesSquare,
  information_source: ShieldCheck,
  file: ImageIcon,
  user: Users,
  role_delegation: Users,
}

/** The latest changes, so a wrong edit is noticed the same day. */
export function RecentActivity({ events }: { events: AdminAuditEventItem[] }) {
  if (!events.length) return null
  return (
    <section
      aria-labelledby="recent-activity-heading"
      className="space-y-3 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="recent-activity-heading"
          className="text-xl font-bold text-primary"
        >
          সর্বশেষ পরিবর্তন
        </h2>
        <Link
          href="/audit-log"
          className="text-sm font-medium text-action underline-offset-4 hover:underline"
        >
          সব পরিবর্তন
        </Link>
      </div>
      <ul className="divide-y divide-border">
        {events.map((event) => {
          const href = auditEventHref(event)
          const Icon = ENTITY_ICONS[event.entityType] ?? Activity
          const actorLabel = event.actorName
            ? event.actorRole
              ? `${event.actorName} (${ROLE_GUIDE[event.actorRole].label})`
              : event.actorName
            : null

          return (
            <li
              key={event.id}
              className="flex items-center gap-3 py-3 text-sm sm:text-base"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-action">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-foreground">
                  <span className="font-semibold text-primary">
                    {auditEntityLabel(event.entityType)}
                  </span>{" "}
                  {auditActionLabel(event.action)}
                </p>
                <p className="truncate text-xs text-muted-foreground sm:text-sm">
                  {actorLabel ? `${actorLabel} · ` : ""}
                  {formatAdminDateTime(event.createdAt)}
                </p>
              </div>
              {href ? (
                <Link
                  href={href}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg px-2 text-sm font-medium text-action underline-offset-4 hover:bg-accent/50 hover:underline"
                >
                  দেখুন
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              ) : null}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
