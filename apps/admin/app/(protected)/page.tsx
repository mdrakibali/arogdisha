import Link from "next/link"
import {
  ArrowRight,
  Building2,
  Droplets,
  Plus,
  Stethoscope,
} from "lucide-react"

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
  const global = summary.scope === "GLOBAL"
  const moderation = global || summary.scope === "MODERATION"
  const tasks = [
    ...(moderation
      ? [
          {
            title: "নতুন তথ্য ও সংশোধনের অনুরোধ",
            href: "/submissions",
            count: counts.pendingContributions,
          },
          {
            title: "প্রকাশের অপেক্ষায় রিভিউ",
            href: "/reviews",
            count: counts.pendingReviews,
          },
          {
            title: "অভিযোগে আটকে থাকা পোস্ট ও কমেন্ট",
            href: "/community",
            count: counts.pendingCommunity,
          },
        ]
      : []),
    ...(global || !moderation
      ? [
          {
            title: "যাচাই বাকি থাকা রেকর্ড",
            href: "/verification",
            count: global
              ? counts.unverifiedFacilities
              : (summary.pendingVerification ?? 0),
          },
        ]
      : []),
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
  ]

  return (
    <div className="space-y-6">
      <section className="grid items-end overflow-hidden rounded-2xl bg-accent md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <div className="space-y-3 self-center p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-primary sm:text-3xl">
            {waiting
              ? `আজ ${number.format(waiting)}টি কাজ আপনার অপেক্ষায়`
              : "আজ আর কোনো কাজ বাকি নেই"}
          </h1>
          <p className="text-base text-foreground">
            আগে অনুরোধ আর রিভিউ দেখুন, তারপর যাচাই বাকি রেকর্ড ধরুন।
          </p>
          {global ? (
            <Button
              variant="action"
              className="gap-1.5"
              render={<Link href="/doctors/new" />}
            >
              <Plus className="size-4" aria-hidden="true" />
              নতুন ডাক্তার
            </Button>
          ) : null}
        </div>
        <AdminIllustration
          name="overview"
          className="hidden h-auto w-full md:block"
        />
      </section>

      <section
        aria-labelledby="work-queue-heading"
        className="rounded-xl border border-border bg-card px-6 py-5"
      >
        <h2 id="work-queue-heading" className="text-xl font-bold text-primary">
          কাজের তালিকা
        </h2>
        <ul className="mt-2 divide-y divide-border">
          {tasks.map((task) => (
            <li key={task.href}>
              <Link
                href={task.href}
                className="group flex min-h-14 items-center gap-4 py-2 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                <span className="w-12 shrink-0 text-2xl font-bold text-action">
                  {number.format(task.count)}
                </span>
                <span className="flex-1 text-base font-semibold text-primary group-hover:text-action">
                  {task.title}
                </span>
                <ArrowRight
                  className="size-5 shrink-0 text-action"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {global ? (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <VerificationProgress
            verified={counts.verifiedFacilities}
            unverified={counts.unverifiedFacilities}
          />
          <section
            aria-labelledby="published-heading"
            className="rounded-xl border border-border bg-card px-6 py-5"
          >
            <h2
              id="published-heading"
              className="text-xl font-bold text-primary"
            >
              ওয়েবসাইটে এখন যা আছে
            </h2>
            <ul className="mt-2 divide-y divide-border">
              {records.map(({ label, href, Icon, value }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex min-h-14 items-center gap-3 py-2 text-base font-semibold text-primary hover:text-action"
                  >
                    <Icon
                      className="size-5 shrink-0 text-action"
                      aria-hidden="true"
                    />
                    <span className="flex-1">{label}</span>
                    <span className="text-xl font-bold">
                      {number.format(value)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}

      <RecentActivity events={summary.recentAuditEvents.slice(0, 6)} />
      <RecentFacilities records={recent} />
    </div>
  )
}
