"use client"

import { BarChart3 } from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

export function OverviewAnalyticsCharts({
  verified,
  pending,
}: {
  verified?: number
  pending?: number
}) {
  const verification =
    verified === undefined && pending === undefined
      ? []
      : [
          {
            category: verified === undefined ? "যাচাই কিউ" : "প্রতিষ্ঠান",
            verified,
            pending,
          },
        ]

  return (
    <section
      aria-label="ভিজিট ও যাচাই পরিসংখ্যান"
      className="grid gap-4 sm:gap-6 lg:grid-cols-12"
    >
      <article className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:p-6 lg:col-span-7">
        <div className="space-y-0.5">
          <h2 className="text-base font-bold text-primary sm:text-lg">
            ব্যবহারকারী ভিজিট ও লগইন
          </h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            গত ৭ দিনের দৈনিক ভিজিট এবং প্রবেশের পরিসংখ্যান।
          </p>
        </div>

        <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/40 px-4 text-center sm:h-60">
          <BarChart3
            className="size-8 text-muted-foreground/70"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-foreground">
            দৈনিক ভিজিট ডেটা এখনো সংযুক্ত হয়নি
          </p>
          <p className="max-w-xs text-xs text-muted-foreground">
            অ্যানালিটিক্স সংযুক্ত হলে এখানে গত ৭ দিনের প্রবণতা দেখা যাবে।
          </p>
        </div>
      </article>

      <article className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:p-6 lg:col-span-5">
        <div className="space-y-0.5">
          <h2 className="text-base font-bold text-primary sm:text-lg">
            তথ্য যাচাইয়ের অগ্রগতি
          </h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            যাচাইকৃত ও যাচাই বাকি রেকর্ডের তুলনা।
          </p>
        </div>

        <div className="h-48 w-full sm:h-60">
          {verification.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/40 px-4 text-center">
              <p className="text-sm text-muted-foreground">
                যাচাইয়ের পরিসংখ্যান উপলব্ধ নয়।
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={verification}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                />
                <Tooltip />
                <Bar
                  dataKey="verified"
                  name="যাচাইকৃত"
                  fill="var(--action)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="pending"
                  name="যাচাই প্রয়োজন"
                  fill="var(--chart-4)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </article>
    </section>
  )
}
