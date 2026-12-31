import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { AdminFacilityListItem } from "@arogdisha/contracts"
import { AdminPhoto } from "@/components/shared/admin-photo"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { FACILITY_TYPE_LABELS, statusBadge } from "@/lib/admin-display"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@arogdisha/ui/components/ui/table"

const facilityPaths = {
  hospital: "/hospitals",
  clinic_diagnostic: "/clinics",
  blood_bank: "/blood-banks",
  pharmacy: "/pharmacies-ambulances",
}

export function RecentFacilities({
  records,
}: {
  records: AdminFacilityListItem[]
}) {
  if (!records.length) return null
  return (
    <section
      aria-labelledby="recent-records-heading"
      className="space-y-4 rounded-xl border border-border bg-card p-4 shadow-xs sm:p-6"
    >
      <h2
        id="recent-records-heading"
        className="text-lg font-bold text-primary sm:text-xl"
      >
        সাম্প্রতিক প্রতিষ্ঠানের রেকর্ড
      </h2>

      <div className="space-y-2.5 md:hidden">
        {records.map((row) => (
          <Link
            key={row.id}
            href={`${facilityPaths[row.facilityType]}/${row.id}`}
            className="flex items-center justify-between gap-2.5 rounded-xl border border-border bg-background p-3.5 transition-colors hover:border-action/40"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <AdminPhoto fileId={row.photoFileId} className="size-10" />
              <div className="min-w-0 space-y-0.5">
                <p className="truncate text-sm font-semibold text-primary">
                  {row.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {FACILITY_TYPE_LABELS[row.facilityType]}
                  {row.dghsCode || row.licenseNo
                    ? ` · ${row.dghsCode ?? row.licenseNo}`
                    : ""}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <AdminStatusBadge {...statusBadge(row.verificationStatus)} />
              <ArrowUpRight
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
          </Link>
        ))}
      </div>

      <div className="hidden overflow-x-auto rounded-xl border border-border md:block">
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
            {records.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-semibold text-primary">
                  <div className="flex items-center gap-3">
                    <AdminPhoto fileId={row.photoFileId} className="size-10" />
                    <span>{row.name}</span>
                  </div>
                </TableCell>
                <TableCell>{FACILITY_TYPE_LABELS[row.facilityType]}</TableCell>
                <TableCell className="text-muted-foreground">
                  {row.dghsCode ?? row.licenseNo ?? "—"}
                </TableCell>
                <TableCell>
                  <AdminStatusBadge {...statusBadge(row.verificationStatus)} />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`${row.name} খুলুন`}
                    className="rounded-lg"
                    render={
                      <Link
                        href={`${facilityPaths[row.facilityType]}/${row.id}`}
                      />
                    }
                  >
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  )
}
