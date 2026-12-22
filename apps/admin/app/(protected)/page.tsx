import Link from "next/link"
import {
  ArrowUpRight,
  Building2,
  Clock,
  Droplets,
  ShieldCheck,
  Stethoscope,
} from "lucide-react"

import { OverviewAnalyticsCharts } from "@/components/overview/overview-analytics-charts"
import { getDashboard } from "@/services/dashboard.service"
import { formatAdminDate, statusBadge } from "@/lib/admin-display"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@arogdisha/ui/components/ui/table"

const WORK_QUEUE_ITEMS = [
  {
    id: "new-submissions",
    title: "নতুন প্রতিষ্ঠানের তথ্য ও সংশোধন",
    description: "পরিচয়, ঠিকানা ও ডুপ্লিকেট রেকর্ড যাচাই করুন",
    href: "/submissions",
  },
  {
    id: "reviews",
    title: "রেটিং ও রিভিউ মডারেশন",
    description: "সম্মতি, নিরাপত্তা ও ব্যক্তিগত তথ্য যাচাই করুন",
    href: "/reviews",
  },
  {
    id: "verification",
    title: "তথ্য যাচাইকরণ",
    description: "বর্তমান যোগাযোগ, লাইসেন্স ও সময়সূচি নিশ্চিত করুন",
    href: "/verification",
  },
] as const

const SAFEGUARD_RULES = [
  "পাবলিক রেটিংয়ে কেবল অনুমোদিত রিভিউই গণনা করা হয়।",
  "কোনো রোগীর ব্যক্তিগত মেডিক্যাল রেকর্ড সংরক্ষণ করা হয় না।",
  "প্রতিটি সিদ্ধান্তে উৎস ও অডিট লগ সংরক্ষণ বাধ্যতামূলক।",
] as const

const KPI_META = {
  doctors: {
    href: "/doctors",
    Icon: Stethoscope,
    iconBg: "bg-emerald-50 text-emerald-700",
  },
  clinics: {
    href: "/clinics",
    Icon: Building2,
    iconBg: "bg-teal-50 text-teal-700",
  },
  "blood-banks": {
    href: "/blood-banks",
    Icon: Droplets,
    iconBg: "bg-rose-50 text-rose-700",
  },
  community: {
    href: "/reviews",
    Icon: Clock,
    iconBg: "bg-amber-50 text-amber-700",
  },
} as const

const facilityPaths = {
  hospital: "/hospitals", clinic_diagnostic: "/clinics", blood_bank: "/blood-banks", pharmacy: "/pharmacies-ambulances",
}

export default async function AdminOverviewPage() {
  const { summary, recent, canReadAudit } = await getDashboard()
  const { counts } = summary
  const global = summary.scope === "GLOBAL"
  const moderation = global || summary.scope === "MODERATION"
  const kpis = [
    { id: "doctors", label: "ডাক্তার", value: global ? counts.doctors : null, caption: global ? `${counts.publishedDoctors} প্রকাশিত` : "" },
    { id: "clinics", label: "ক্লিনিক ও ডায়াগনস্টিক", value: global ? counts.publishedClinics : null, caption: "প্রকাশিত" },
    { id: "blood-banks", label: "ব্লাড ব্যাংক", value: global ? counts.bloodBanks : null, caption: "ডিরেক্টরি রেকর্ড" },
    { id: "community", label: moderation ? "মডারেশন কিউ" : "যাচাই কিউ", value: moderation ? counts.pendingContributions + counts.pendingReviews : summary.pendingVerification,
      caption: moderation ? `${counts.pendingContributions} অবদান · ${counts.pendingReviews} রিভিউ` : "অপেক্ষমাণ" },
  ] as const
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">ওভারভিউ</h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          ঠাকুরগাঁও জেলার স্বাস্থ্যসেবা রেকর্ড ও কমিউনিটি অবদান পরিচালনা করুন।
        </p>
      </div>

      <section
        aria-label="সারসংক্ষেপ"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {kpis.map((kpi) => {
          const meta = KPI_META[kpi.id]
          const Icon = meta.Icon
          return (
            <Link
              key={kpi.id}
              href={kpi.id === "community" && !moderation ? "/verification" : meta.href}
              className="group flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 transition-all hover:border-action/50 hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-muted-foreground">
                  {kpi.label}
                </p>
                <span
                  className={`flex size-9 items-center justify-center rounded-lg ${meta.iconBg}`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-3xl font-extrabold tracking-tight text-primary">
                  {kpi.value ?? "—"}
                </p>
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>{kpi.caption}</span>
                  <ArrowUpRight
                    className="size-3.5 shrink-0 text-action opacity-0 transition-opacity group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Link>
          )
        })}
      </section>

      <OverviewAnalyticsCharts verified={global ? counts.verifiedFacilities : undefined} pending={global ? counts.unverifiedFacilities : summary.pendingVerification} />

      <div className="grid gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="work-queue-heading"
          className="space-y-4 rounded-xl border border-border bg-card p-6 lg:col-span-7"
        >
          <div className="space-y-1">
            <h2
              id="work-queue-heading"
              className="text-xl font-bold text-primary"
            >
              পর্যালোচনার কাজের কিউ
            </h2>
            <p className="text-sm text-muted-foreground">
              যাচাই ও প্রকাশনার সিদ্ধান্তগুলো অগ্রাধিকার অনুযায়ী দেখুন।
            </p>
          </div>

          <div className="divide-y divide-border border-t border-border">
            {WORK_QUEUE_ITEMS.filter((item) => global || (moderation ? item.id !== "verification" : item.id === "verification")).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 py-3.5"
              >
                <div className="space-y-0.5">
                  <p className="font-semibold text-primary">{item.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0 text-primary"
                  render={<Link href={item.href} />}
                >
                  খুলুন
                </Button>
              </div>
            ))}
          </div>
        </section>

        <aside
          aria-labelledby="safeguards-heading"
          className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-6 lg:col-span-5"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <ShieldCheck className="size-5 text-action" aria-hidden="true" />
              <h2 id="safeguards-heading" className="text-xl font-bold">
                প্রকাশনার সুরক্ষা নীতি
              </h2>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {SAFEGUARD_RULES.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 size-1.5 shrink-0 rounded-full bg-action"
                  />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          {canReadAudit && <Button
            variant="outline"
            size="default"
            className="w-fit text-primary"
            render={<Link href="/audit-log" />}
          >
            অডিট লগ দেখুন
          </Button>}
        </aside>
      </div>

      <section
        aria-labelledby="recent-records-heading"
        className="space-y-4 rounded-xl border border-border bg-card p-6"
      >
        <h2
          id="recent-records-heading"
          className="text-xl font-bold text-primary"
        >
          সাম্প্রতিক প্রতিষ্ঠানের রেকর্ড
        </h2>

        <div className="overflow-x-auto rounded-lg border border-border">
          <Table>
            <TableHeader className="bg-muted/70">
              <TableRow>
                <TableHead>প্রতিষ্ঠান</TableHead>
                <TableHead>ধরন</TableHead>
                <TableHead>উৎস</TableHead>
                <TableHead>যাচাই অবস্থা</TableHead>
                <TableHead className="text-right">খুলুন</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.length === 0 && <TableRow><TableCell colSpan={5}>কোনো রেকর্ড পাওয়া যায়নি।</TableCell></TableRow>}
              {recent.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-semibold text-primary">
                    {row.name}
                  </TableCell>
                  <TableCell>{row.facilityType}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.dghsCode ?? row.licenseNo ?? "—"}
                  </TableCell>
                  <TableCell>
                    <AdminStatusBadge
                      {...statusBadge(row.verificationStatus)}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`${row.name} খুলুন`}
                      render={<Link href={`${facilityPaths[row.facilityType]}/${row.id}`} />}
                    >
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <p className="text-sm text-muted-foreground">
          মোট {recent.length}টি রেকর্ড দেখানো হচ্ছে
        </p>
      </section>
      {summary.recentAuditEvents.length > 0 && <section className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h2 className="text-xl font-bold text-primary">সাম্প্রতিক কার্যক্রম</h2>
        <ul className="divide-y divide-border">
          {summary.recentAuditEvents.map((item) => <li key={item.id} className="py-2 text-sm">
            {item.action} · {item.entityType} · {formatAdminDate(item.createdAt)}
          </li>)}
        </ul>
      </section>}
    </div>
  )
}
