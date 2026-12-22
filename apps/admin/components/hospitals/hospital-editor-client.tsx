"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { HospitalDepartmentsForm } from "@/components/hospitals/hospital-departments-form"
import { HospitalGuideForm } from "@/components/hospitals/hospital-guide-form"
import { HospitalFeesForm } from "@/components/hospitals/hospital-fees-form"
import { AdminFacilityForm } from "@/components/shared/admin-facility-form"
import type {
  AdminFacilityDetail,
  AdminHospitalSectionsSchema,
  AdminSourceItemSchema,
  AdminVerificationHistoryItemSchema,
} from "@arogdisha/contracts"
import type { z } from "zod"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@arogdisha/ui/components/ui/tabs"

export function HospitalEditorClient({
  title,
  description,
  record,
  sections,
  history,
  sources = [],
}: {
  title: string
  description: string
  record?: AdminFacilityDetail
  sections?: z.output<typeof AdminHospitalSectionsSchema>
  sources?: z.output<typeof AdminSourceItemSchema>[]
  history?: z.output<typeof AdminVerificationHistoryItemSchema>[]
}) {
  return (
    <div className="space-y-6">
      <Tabs defaultValue="profile" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList className="flex flex-wrap">
            <TabsTrigger value="profile">মূল তথ্য ও ছবি</TabsTrigger>
            <TabsTrigger value="departments">বিভাগ ও সময়সূচি</TabsTrigger>
            <TabsTrigger value="guide">ভিজিটর গাইড ও দালাল সতর্কতা</TabsTrigger>
          </TabsList>

          <Button
            variant="outline"
            size="default"
            className="gap-1.5 text-primary"
            render={<Link href="/hospitals" />}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>সব হাসপাতাল</span>
          </Button>
        </div>

        <TabsContent value="profile">
          <AdminFacilityForm
            backHref="/hospitals"
            backLabel="হাসপাতাল ও গাইড"
            title={title}
            description={description}
            nameLabel="হাসপাতালের নাম"
            namePlaceholder="যেমন: ২৫০ শয্যা বিশিষ্ট জেনারেল হাসপাতাল, ঠাকুরগাঁও"
            kind="hospital"
            record={record}
            history={history}
          />
        </TabsContent>

        <TabsContent value="departments" className="space-y-4">
          <HospitalDepartmentsForm
            key={sections?.version}
            sections={sections}
          />
          {sections && (
            <HospitalFeesForm
              key={sections.version}
              sections={sections}
              sources={sources}
            />
          )}
        </TabsContent>

        <TabsContent value="guide" className="space-y-4">
          <HospitalGuideForm key={sections?.version} sections={sections} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
