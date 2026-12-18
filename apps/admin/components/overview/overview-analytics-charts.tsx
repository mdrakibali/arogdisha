"use client"

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import {
  ADMIN_ENTITY_VERIFICATION_STATS,
  ADMIN_VISIT_LOGIN_TREND,
} from "@/mocks/admin.mock"
import { Badge } from "@arogdisha/ui/components/ui/badge"

export function OverviewAnalyticsCharts() {
  return (
    <section
      aria-label="ভিজিট ও যাচাই পরিসংখ্যান"
      className="grid gap-6 lg:grid-cols-12"
    >
      <article className="space-y-4 rounded-xl border border-border bg-card p-6 lg:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="text-lg font-bold text-primary">
              ব্যবহারকারী ভিজিট ও Google লগইন (গত ৭ দিন)
            </h2>
            <p className="text-sm text-muted-foreground">
              পাবলিক সাইটে দৈনিক ভিজিট এবং Google প্রবেশের তুলনামূলক প্রবণতা।
            </p>
          </div>
          <Badge variant="secondary" className="bg-accent text-primary">
            ডেমো এনালিটিক্স
          </Badge>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={[...ADMIN_VISIT_LOGIN_TREND]}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
              />
              <YAxis tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="visits"
                name="ভিজিট"
                stroke="var(--primary)"
                fill="var(--accent)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="logins"
                name="Google লগইন"
                stroke="var(--action)"
                fill="var(--chart-2)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </article>

      <article className="space-y-4 rounded-xl border border-border bg-card p-6 lg:col-span-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="text-lg font-bold text-primary">
              তথ্য যাচাইয়ের অগ্রগতি
            </h2>
            <p className="text-sm text-muted-foreground">
              বিভাগ অনুযায়ী যাচাইকৃত ও যাচাই বাকি রেকর্ড।
            </p>
          </div>
          <Badge variant="secondary" className="bg-muted text-muted-foreground">
            ডেমো
          </Badge>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[...ADMIN_ENTITY_VERIFICATION_STATS]}
              margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                dataKey="category"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              />
              <YAxis tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
              <Tooltip />
              <Bar
                dataKey="verified"
                name="যাচাইকৃত"
                fill="var(--action)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="pending"
                name="যাচাই প্রয়োজন"
                fill="var(--chart-4)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>
    </section>
  )
}
