"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import type {
  AdminBloodBankServicesSchema,
  AdminVerificationHistoryItemSchema,
} from "@arogdisha/contracts"
import type { z } from "zod"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@arogdisha/ui/components/ui/tabs"

import { AdminFacilityHistoryTab } from "@/components/shared/admin-facility-history-tab"
import {
  AdminFacilityInfoForm,
  type AdminFacilityInfoFormProps,
} from "@/components/shared/admin-facility-info-form"
import { AdminFacilityServicesTab } from "@/components/shared/admin-facility-services-tab"

type AdminFacilityFormProps = Omit<
  AdminFacilityInfoFormProps,
  "canChooseTransport"
> & {
  readonly backHref: string
  readonly backLabel: string
  readonly breadcrumbSectionLabel?: string
  readonly title: string
  readonly description: string
  readonly bloodBank?: z.output<typeof AdminBloodBankServicesSchema>
  readonly history?: z.output<typeof AdminVerificationHistoryItemSchema>[]
}

export function AdminFacilityForm({
  backHref,
  backLabel,
  breadcrumbSectionLabel,
  title,
  description,
  record,
  history,
  bloodBank,
  ...form
}: AdminFacilityFormProps) {
  const facility = record && "facilityType" in record ? record : undefined

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        LinkComponent={Link}
        items={[
          { label: "ওভারভিউ", href: "/" },
          { label: breadcrumbSectionLabel ?? backLabel, href: backHref },
          { label: record ? "সম্পাদনা" : "নতুন যোগ" },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-primary sm:text-3xl">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            {description}
          </p>
        </div>

        <Button
          variant="outline"
          size="default"
          className="gap-1.5 text-primary"
          render={<Link href={backHref} />}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </Button>
      </div>

      <Tabs defaultValue="info" className="space-y-4">
        {record ? (
          <TabsList className="flex flex-wrap">
            <TabsTrigger value="info">তথ্য ও ছবি</TabsTrigger>
            {facility ? (
              <TabsTrigger value="services">সেবা ও মূল্য</TabsTrigger>
            ) : null}
            <TabsTrigger value="history">যাচাই ইতিহাস</TabsTrigger>
          </TabsList>
        ) : null}

        <TabsContent value="info">
          <AdminFacilityInfoForm
            {...form}
            record={record}
            canChooseTransport={
              !record && backHref === "/pharmacies-ambulances"
            }
          />
        </TabsContent>

        {record ? (
          <>
            {facility ? (
              <TabsContent value="services">
                <AdminFacilityServicesTab
                  key={`services-${facility.version}-${bloodBank?.version}`}
                  record={facility}
                  bloodBank={bloodBank}
                />
              </TabsContent>
            ) : null}
            <TabsContent value="history">
              <AdminFacilityHistoryTab entries={history} />
            </TabsContent>
          </>
        ) : null}
      </Tabs>
    </div>
  )
}
