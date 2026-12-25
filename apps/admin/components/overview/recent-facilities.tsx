import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { AdminFacilityListItem } from "@arogdisha/contracts"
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
  return (
    <section
      aria-labelledby="recent-records-heading"
      className="space-y-4 rounded-lg border border-border bg-card p-4 sm:rounded-xl sm:p-6"
    >
      <h2
        id="recent-records-heading"
        className="text-lg font-bold text-primary sm:text-xl"
      >
        সাম্প্রতিক প্রতিষ্ঠানের রেকর্ড
      </h2>

      <div className="space-y-2.5 md:hidden">
        {records.length === 0 ? (
          <p className="rounded-lg border border-border bg-background p-4 text-center text-sm text-muted-foreground">
            কোনো রেকর্ড পাওয়া যায়নি।
          </p>
        ) : (
          records.map((row) => (
            <Link
              key={row.id}
              href={`${facilityPaths[row.facilityType]}/${row.id}`}
              className="flex items-start justify-between gap-2.5 rounded-lg border border-border bg-background p-3.5 transition-colors hover:border-action/40"
            >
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
              <div className="flex shrink-0 items-center gap-1.5">
                <AdminStatusBadge {...statusBadge(row.verificationStatus)} />
                <ArrowUpRight
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))
        )}
      </div>

      <div className="hidden overflow-x-auto rounded-lg border border-border md:block">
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
            {records.length === 0 && (
              <TableRow>
                <TableCell colSpan={5}>কোনো রেকর্ড পাওয়া যায়নি।</TableCell>
              </TableRow>
            )}
            {records.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-semibold text-primary">
                  {row.name}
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

      <p className="text-xs text-muted-foreground sm:text-sm">
        মোট {records.length}টি রেকর্ড দেখানো হচ্ছে
      </p>
    </section>
  )
}
