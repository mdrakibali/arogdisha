"use client"

import { useMemo, useState } from "react"
import Link from "next/link"

import { ADMIN_DOCTORS } from "@/mocks/admin.mock"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { AdminToolbar } from "@/components/shared/admin-toolbar"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@arogdisha/ui/components/ui/table"

export default function AdminDoctorsPage() {
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [area, setArea] = useState("all")
  const [exportNotice, setExportNotice] = useState(false)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return ADMIN_DOCTORS.filter((doc) => {
      if (q) {
        const match =
          doc.name.toLowerCase().includes(q) ||
          doc.specialty.toLowerCase().includes(q)
        if (!match) return false
      }
      if (status !== "all" && doc.status !== status) return false
      if (area !== "all" && doc.areaKey !== area) return false
      return true
    })
  }, [search, status, area])

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">ডাক্তার</h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          একটি ডাক্তার পরিচয়ের অধীনে একাধিক চেম্বার ও সময়সূচি পরিচালনা করুন।
        </p>
      </div>

      <div className="space-y-5 rounded-xl border border-border bg-card p-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-primary">ডাক্তার ডিরেক্টরি</h2>
          <p className="text-sm text-muted-foreground">
            প্রকাশিত উৎসভিত্তিক প্রোফাইল; BMDC ও বর্তমান চেম্বারের তথ্য নিশ্চিত
            করা প্রয়োজন।
          </p>
        </div>

        <AdminToolbar
          searchPlaceholder="নাম, বিশেষজ্ঞতা বা BMDC খুঁজুন"
          searchValue={search}
          onSearchChange={setSearch}
          statusValue={status}
          onStatusChange={setStatus}
          areaValue={area}
          onAreaChange={setArea}
          addLabel="ডাক্তার যোগ করুন"
          addHref="/doctors/new"
          onExport={() => setExportNotice(true)}
        />

        {exportNotice ? (
          <p className="rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-primary">
            {filtered.length}জন ডাক্তারের ডেমো এক্সপোর্ট প্রস্তুত হয়েছে।
          </p>
        ) : null}

        <div className="overflow-x-auto rounded-lg border border-border">
          <Table>
            <TableHeader className="bg-muted/70">
              <TableRow>
                <TableHead>ডাক্তার</TableHead>
                <TableHead>বিশেষজ্ঞতা</TableHead>
                <TableHead>চেম্বার</TableHead>
                <TableHead>অবস্থা</TableHead>
                <TableHead className="text-right">কার্যক্রম</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell className="font-semibold text-primary">
                    {doc.name}
                  </TableCell>
                  <TableCell>{doc.specialty}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {doc.chambersLabel}
                  </TableCell>
                  <TableCell>
                    <AdminStatusBadge
                      status={doc.status}
                      label={doc.statusLabel}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-primary"
                      render={<Link href={`/doctors/${doc.slug}`} />}
                    >
                      সম্পাদনা
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <p className="text-sm text-muted-foreground">
          মোট {filtered.length}টি রেকর্ড দেখানো হচ্ছে
        </p>
      </div>
    </div>
  )
}

