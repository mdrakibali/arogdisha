import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { AdminFacilityListItem } from "@arogdisha/contracts"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { statusBadge } from "@/lib/admin-display"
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
                <TableCell>{row.facilityType}</TableCell>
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

      <p className="text-sm text-muted-foreground">
        মোট {records.length}টি রেকর্ড দেখানো হচ্ছে
      </p>
    </section>
  )
}
