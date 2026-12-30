import type { DoctorDetail } from "@arogdisha/contracts"
import { unavailable } from "@/lib/public-display"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@arogdisha/ui/components/ui/table"

interface DoctorQualificationsSectionProps {
  doctor: DoctorDetail
}

export function DoctorQualificationsSection({
  doctor,
}: DoctorQualificationsSectionProps) {
  const rows = [
    { id: "degrees", label: "শিক্ষাগত যোগ্যতা", value: doctor.degrees },
    {
      id: "reg",
      label: "রেজিস্ট্রেশন নম্বর",
      value: doctor.bmdcRegistration ?? unavailable,
    },
    {
      id: "workplace",
      label: "কর্মস্থল",
      value: doctor.workplace ?? unavailable,
    },
  ] as const

  return (
    <section
      aria-labelledby="doctor-qualifications-heading"
      className="bg-background py-10"
    >
      <div className="container space-y-5">
        <div className="space-y-1">
          <h2
            id="doctor-qualifications-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            পরিচিতি ও যোগ্যতা
          </h2>
          <p className="text-base text-muted-foreground">
            প্রকাশিত যোগ্যতা ও পেশাগত রেজিস্ট্রেশনের তথ্য এখানে থাকবে।
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-background">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow className="hover:bg-muted">
                <TableHead className="w-1/3 px-4 py-3.5 text-base font-semibold text-primary">
                  তথ্য
                </TableHead>
                <TableHead className="px-4 py-3.5 text-base font-semibold text-primary">
                  বিবরণ
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="px-4 py-4 text-sm whitespace-normal text-foreground sm:text-base">
                    {row.label}
                  </TableCell>
                  <TableCell className="px-4 py-4 text-sm whitespace-normal text-foreground sm:text-base">
                    {row.value}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </section>
  )
}
