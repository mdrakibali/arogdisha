"use client"

import Link from "next/link"
import { Pencil, Trash2 } from "lucide-react"

import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import type { AdminRecordStatus } from "@/types/admin.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@arogdisha/ui/components/ui/dialog"

export interface AdminDrawerDetail {
  readonly id: string
  readonly title: string
  readonly subtitle: string
  readonly status: AdminRecordStatus
  readonly statusLabel: string
  readonly editHref: string
  readonly fields: readonly { readonly label: string; readonly value: string }[]
}

type AdminRecordDrawerProps = {
  readonly record: AdminDrawerDetail | null
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
  readonly onRequestArchive: (record: AdminDrawerDetail) => void
}

export function AdminRecordDrawer({
  record,
  open,
  onOpenChange,
  onRequestArchive,
}: AdminRecordDrawerProps) {
  if (!record) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="border-b border-border pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <AdminStatusBadge
              status={record.status}
              label={record.statusLabel}
            />
          </div>
          <DialogTitle className="text-xl font-bold text-primary">
            {record.title}
          </DialogTitle>
          <DialogDescription>{record.subtitle}</DialogDescription>
        </DialogHeader>

        <dl className="grid gap-3 py-2 sm:grid-cols-2">
          {record.fields.map((field) => (
            <div
              key={field.label}
              className="rounded-lg border border-border bg-muted/40 p-3"
            >
              <dt className="text-xs font-medium text-muted-foreground">
                {field.label}
              </dt>
              <dd className="mt-0.5 text-sm font-semibold text-foreground">
                {field.value}
              </dd>
            </div>
          ))}
        </dl>

        <DialogFooter className="border-t border-border pt-3 sm:justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => {
              onOpenChange(false)
              onRequestArchive(record)
            }}
          >
            <Trash2 className="size-4" aria-hidden="true" />
            <span>আর্কাইভ / মুছুন</span>
          </Button>
          <Button
            variant="action"
            size="sm"
            className="gap-1.5"
            render={<Link href={record.editHref} />}
          >
            <Pencil className="size-4" aria-hidden="true" />
            <span>সম্পাদনা করুন</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
