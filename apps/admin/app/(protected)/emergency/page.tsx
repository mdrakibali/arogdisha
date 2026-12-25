import Link from "next/link"
import { Pencil, Phone, Plus } from "lucide-react"

import { AdminEmptyState } from "@/components/shared/admin-empty-state"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { EMERGENCY_CATEGORY_OPTIONS } from "@/constants/navigation.constant"
import { statusBadge } from "@/lib/admin-display"
import { getEmergencyContacts } from "@/services/emergency.service"
import { Button } from "@arogdisha/ui/components/ui/button"

export default async function AdminEmergencyPage() {
  const { data: contacts } = await getEmergencyContacts()
  const known = new Set<string>(
    EMERGENCY_CATEGORY_OPTIONS.map(({ value }) => value),
  )
  const groups = EMERGENCY_CATEGORY_OPTIONS.map(({ value, label }) => ({
    value,
    label,
    contacts: contacts.filter(({ category }) =>
      value === "other"
        ? category === value || !known.has(category)
        : category === value,
    ),
  })).filter((group) => group.contacts.length > 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-primary sm:text-3xl">
            জরুরি নম্বর
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            এখানে যা রাখবেন, তা সরাসরি ওয়েবসাইটের জরুরি পাতায় দেখা যাবে।
          </p>
        </div>
        <Button className="gap-1.5" render={<Link href="/emergency/new" />}>
          <Plus className="size-4" aria-hidden="true" />
          <span>নতুন নম্বর</span>
        </Button>
      </div>

      {groups.length === 0 ? (
        <AdminEmptyState
          illustration="empty"
          title="এখনো কোনো জরুরি নম্বর নেই"
          description="“নতুন নম্বর” চাপলে নম্বর যোগ করার ফর্ম খুলবে।"
        />
      ) : null}
      {groups.map((group) => (
        <section
          key={group.value}
          aria-labelledby={`emergency-${group.value}`}
          className="space-y-3"
        >
          <h2
            id={`emergency-${group.value}`}
            className="text-lg font-bold text-primary"
          >
            {group.label}
          </h2>
          <ul className="divide-y divide-border rounded-xl border border-border bg-card">
            {group.contacts.map((contact) => (
              <li
                key={contact.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-primary">{contact.title}</p>
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Phone className="size-3.5" aria-hidden="true" />
                    <span className="font-medium text-foreground">
                      {contact.phone}
                    </span>
                    {contact.is247 ? " · ২৪ ঘণ্টা" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <AdminStatusBadge
                    {...statusBadge(contact.verificationStatus)}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-primary"
                    aria-label={`${contact.title} সম্পাদনা`}
                    render={<Link href={`/emergency/${contact.id}`} />}
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                    সম্পাদনা
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
