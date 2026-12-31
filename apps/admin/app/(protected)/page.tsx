import Link from "next/link"
import {
  Ambulance,
  ArrowRight,
  Building2,
  CheckCircle2,
  Droplets,
  FilePlus2,
  FlaskConical,
  MessagesSquare,
  Pill,
  Plus,
  ShieldCheck,
  Star,
  Stethoscope,
} from "lucide-react"
import { cn } from "cn"

import { RecentActivity } from "@/components/overview/recent-activity"
import { RecentFacilities } from "@/components/overview/recent-facilities"
import { VerificationProgress } from "@/components/overview/verification-progress"
import { AdminIllustration } from "@/components/shared/admin-illustration"
import { getDashboard } from "@/services/dashboard.service"
import { Button } from "@arogdisha/ui/components/ui/button"

const number = new Intl.NumberFormat("bn-BD")

export default async function AdminOverviewPage() {
  const { summary, recent } = await getDashboard()
  const { counts } = summary
  const tasks = [
    {
      title: "নতুন তথ্য ও সংশোধনের অনুরোধ",
      href: "/submissions?status=PENDING",
      count: counts.pendingContributions,
      Icon: FilePlus2,
    },
    {
      title: "প্রকাশের অপেক্ষায় রিভিউ",
      href: "/reviews?status=PENDING",
      count: counts.pendingReviews,
      Icon: Star,
    },
    {
      title: "অভিযোগে আটকে থাকা পোস্ট ও কমেন্ট",
      href: "/community",
      count: counts.pendingCommunity,
      Icon: MessagesSquare,
    },
    {
      title: "যাচাই বাকি থাকা রেকর্ড",
      href: "/verification",
      count: counts.unverifiedFacilities,
      Icon: ShieldCheck,
    },
  ]
  const waiting = tasks.reduce((sum, task) => sum + task.count, 0)
  const records = [
    {
      label: "ডাক্তার",
      href: "/doctors",
      Icon: Stethoscope,
      value: counts.publishedDoctors,
    },
    {
      label: "ক্লিনিক ও ডায়াগনস্টিক",
      href: "/clinics",
      Icon: Building2,
      value: counts.publishedClinics,
    },
    {
      label: "ব্লাড ব্যাংক",
      href: "/blood-banks",
      Icon: Droplets,
      value: counts.bloodBanks,
    },
    {
      label: "ফার্মেসি",
      href: "/pharmacies-ambulances",
      Icon: Pill,
      value: counts.pharmacies,
    },
    {
      label: "অ্যাম্বুলেন্স",
      href: "/pharmacies-ambulances?kind=ambulance",
      Icon: Ambulance,
      value: counts.ambulances,
    },
    {
      label: "মেডিকেল টেস্ট",
      href: "/medical-tests",
      Icon: FlaskConical,
      value: counts.medicalTests,
    },
  ]

  return (
    <div className="space-y-6">
      <section className="grid items-end overflow-hidden rounded-2xl bg-accent md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <div className="space-y-4 self-center p-6 sm:p-8">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-primary sm:text-3xl">
              {waiting
                ? `আজ ${number.format(waiting)}টি কাজ আপনার অপেক্ষায়`
                : "আজ আর কোনো কাজ বাকি নেই"}
            </h1>
            <p className="text-base text-foreground">
              আগে অনুরোধ আর রিভিউ দেখুন, তারপর যাচাই বাকি রেকর্ড ধরুন।
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="action"
              className="min-h-10 gap-1.5 rounded-xl"
              render={<Link href="/doctors/new" />}
            >
              <Plus className="size-4" aria-hidden="true" />
              নতুন ডাক্তার
            </Button>
            <Button
              variant="outline"
              className="min-h-10 gap-1.5 rounded-xl bg-background/80 text-primary hover:bg-background"
              render={<Link href="/clinics/new" />}
            >
              <Building2 className="size-4" aria-hidden="true" />
              নতুন ক্লিনিক
            </Button>
            <Button
              variant="outline"
              className="min-h-10 gap-1.5 rounded-xl bg-background/80 text-primary hover:bg-background"
              render={<Link href="/submissions?status=PENDING" />}
            >
              <FilePlus2 className="size-4" aria-hidden="true" />
              জমা পর্যালোচনা
            </Button>
          </div>
        </div>
        <AdminIllustration
          name="overview"
          className="hidden h-auto w-full md:block"
        />
      </section>

      <section aria-labelledby="work-queue-heading" className="space-y-3">
        <h2 id="work-queue-heading" className="text-xl font-bold text-primary">
          কাজের তালিকা
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tasks.map(({ title, href, count, Icon }) => {
            const hasPending = count > 0
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "group flex flex-col justify-between gap-4 rounded-xl border p-4 shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:p-5",
                  hasPending
                    ? "border-action/30 bg-card hover:border-action/60 hover:bg-accent/30"
                    : "border-border bg-card hover:border-border/80 hover:bg-muted/40",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl",
                      hasPending
                        ? "bg-accent text-action"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span
                    className={cn(
                      "inline-flex min-w-10 items-center justify-center rounded-full px-2.5 py-0.5 text-xl font-bold",
                      hasPending
                        ? "bg-action/10 text-action"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {number.format(count)}
                  </span>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-primary group-hover:text-action sm:text-base">
                    {title}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground group-hover:text-action">
                    {hasPending ? (
                      <>
                        এখন দেখুন
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        <CheckCircle2
                          className="size-3.5 text-action"
                          aria-hidden="true"
                        />
                        বাকি নেই
                      </>
                    )}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <VerificationProgress
          verified={counts.verifiedFacilities}
          unverified={counts.unverifiedFacilities}
        />
        <section
          aria-labelledby="published-heading"
          className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6"
        >
          <h2 id="published-heading" className="text-xl font-bold text-primary">
            ওয়েবসাইটে এখন যা আছে
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {records.map(({ label, href, Icon, value }) => (
              <Link
                key={href}
                href={href}
                className="group flex min-h-16 items-center gap-3 rounded-xl border border-border bg-background px-3.5 py-3 transition-colors hover:border-action/40 hover:bg-accent/30"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-action">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-muted-foreground group-hover:text-primary sm:text-sm">
                    {label}
                  </p>
                  <p className="text-lg font-bold text-primary">
                    {number.format(value)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <RecentActivity events={summary.recentAuditEvents.slice(0, 6)} />
      <RecentFacilities records={recent} />
    </div>
  )
}
