import { AdminStatusBadge } from "@/components/shared/admin-status-badge"

const DEMO_STAFF_ROLES = [
  {
    id: "st-1",
    name: "মো. রাকিব আলী",
    role: "প্রধান অ্যাডমিন",
    scope: "সম্পূর্ণ প্যানেল ও অডিট লগ",
  },
  {
    id: "st-2",
    name: "ঠাকুরগাঁও স্বেচ্ছাসেবী যাচাইকারী",
    role: "এলাকাভিত্তিক যাচাইকারী",
    scope: "ঠাকুরগাঁও সদর · তথ্য যাচাই ও সংশোধন",
  },
] as const

export default function AdminContributorsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          তথ্যদাতা ও ভূমিকা
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          মডারেটর ও বিশ্বস্ত স্থানীয় যাচাইকারীদের দায়িত্বের সীমা পরিচালনা
          করুন।
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {DEMO_STAFF_ROLES.map((staff) => (
          <article
            key={staff.id}
            className="space-y-2 rounded-xl border border-border bg-card p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-primary">{staff.name}</h2>
              <AdminStatusBadge status="verified" label={staff.role} />
            </div>
            <p className="text-sm text-muted-foreground">{staff.scope}</p>
          </article>
        ))}
      </div>
    </div>
  )
}

