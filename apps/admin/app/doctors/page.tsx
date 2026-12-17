"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Eye, Pencil, Trash2 } from "lucide-react"

import { AdminArchiveDialog } from "@/components/shared/admin-archive-dialog"
import {
  AdminRecordDrawer,
  type AdminDrawerDetail,
} from "@/components/shared/admin-record-drawer"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { AdminToolbar } from "@/components/shared/admin-toolbar"
import { ADMIN_DOCTORS } from "@/mocks/admin.mock"
import type { AdminDoctorRow } from "@/types/admin.type"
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
  const [doctors, setDoctors] =
    useState<readonly AdminDoctorRow[]>(ADMIN_DOCTORS)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [area, setArea] = useState("all")
  const [exportNotice, setExportNotice] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [activeDoc, setActiveDoc] = useState<AdminDoctorRow | null>(null)
  const [archiveTarget, setArchiveTarget] = useState<AdminDoctorRow | null>(
    null,
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return doctors.filter((doc) => {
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
  }, [doctors, search, status, area])

  function toDrawerDetail(doc: AdminDoctorRow): AdminDrawerDetail {
    return {
      id: doc.id,
      title: doc.name,
      subtitle: doc.specialty,
      status: doc.status,
      statusLabel: doc.statusLabel,
      editHref: `/doctors/${doc.slug}`,
      fields: [
        { label: "ডাক্তারের নাম", value: doc.name },
        { label: "বিশেষজ্ঞ বিভাগ", value: doc.specialty },
        { label: "চেম্বারসমূহ", value: doc.chambersLabel },
        { label: "যাচাই অবস্থা", value: doc.statusLabel },
      ],
    }
  }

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
            প্রকাশিত উৎসভিত্তিক প্রোফাইল; BMDC ও বর্তমান চেম্বারের তথ্য নিশ্চিত করা
            প্রয়োজন।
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

        {feedback ? (
          <p
            role="status"
            className="rounded-lg border border-action/30 bg-accent px-3.5 py-2 text-sm font-medium text-primary"
          >
            {feedback}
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
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center">
                    <p className="text-sm text-muted-foreground">
                      নির্বাচিত ফিল্টারে কোনো ডাক্তার পাওয়া যায়নি।
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearch("")
                        setStatus("all")
                        setArea("all")
                      }}
                      className="mt-3 text-primary"
                    >
                      ফিল্টার রিসেট করুন
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((doc) => (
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
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="gap-1 text-primary"
                          onClick={() => setActiveDoc(doc)}
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          <span>দেখুন</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1 text-primary"
                          render={<Link href={`/doctors/${doc.slug}`} />}
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                          <span>সম্পাদনা</span>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label={`${doc.name} আর্কাইভ করুন`}
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setArchiveTarget(doc)}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <p className="text-sm text-muted-foreground">
          মোট {filtered.length}জন ডাক্তার দেখানো হচ্ছে
        </p>
      </div>

      <AdminRecordDrawer
        record={activeDoc ? toDrawerDetail(activeDoc) : null}
        open={activeDoc !== null}
        onOpenChange={(open) => {
          if (!open) setActiveDoc(null)
        }}
        onRequestArchive={(rec) => {
          const found = doctors.find((item) => item.id === rec.id)
          if (found) setArchiveTarget(found)
        }}
      />

      <AdminArchiveDialog
        open={archiveTarget !== null}
        targetName={archiveTarget?.name ?? null}
        onOpenChange={(open) => {
          if (!open) setArchiveTarget(null)
        }}
        onConfirm={(reason) => {
          if (!archiveTarget) return
          setDoctors((prev) =>
            prev.filter((item) => item.id !== archiveTarget.id),
          )
          setFeedback(
            `"${archiveTarget.name}" আর্কাইভ করা হয়েছে (ডেমো)${reason ? ` — কারণ: ${reason}` : ""}।`,
          )
          setArchiveTarget(null)
        }}
      />
    </div>
  )
}
