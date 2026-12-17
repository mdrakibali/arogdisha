"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"

import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"

interface ServicePriceRow {
  readonly id: string
  readonly name: string
  readonly fee: string
}

const INITIAL_SERVICE_ROWS: readonly ServicePriceRow[] = [
  { id: "svc-1", name: "CBC (Complete Blood Count)", fee: "৪৫০ টাকা" },
  { id: "svc-2", name: "রক্তের গ্রুপ ও ক্রস-ম্যাচিং", fee: "২৫০ টাকা" },
]

export function AdminFacilityServicesTab() {
  const [rows, setRows] =
    useState<readonly ServicePriceRow[]>(INITIAL_SERVICE_ROWS)
  const [newName, setNewName] = useState("")
  const [newFee, setNewFee] = useState("")

  function addRow() {
    if (!newName.trim()) return
    setRows((prev) => [
      ...prev,
      {
        id: `svc-${Date.now()}`,
        name: newName.trim(),
        fee: newFee.trim() || "তথ্য পাওয়া যায়নি",
      },
    ])
    setNewName("")
    setNewFee("")
  }

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-6">
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-primary">
          সেবা ও প্রকাশিত মূল্য তালিকা
        </h2>
        <p className="text-sm text-muted-foreground">
          ডায়াগনস্টিক পরীক্ষা বা ব্লাড ব্যাংকের সার্ভিস ফি যোগ ও হালনাগাদ করুন (রক্তের
          বিক্রয়মূল্য নয়)।
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_180px_auto]">
        <Input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          aria-label="নতুন সেবার নাম"
          placeholder="সেবা বা পরীক্ষার নাম"
        />
        <Input
          value={newFee}
          onChange={(e) => setNewFee(e.target.value)}
          aria-label="প্রকাশিত মূল্য"
          placeholder="যেমন: ৩০০ টাকা"
        />
        <Button
          type="button"
          variant="action"
          className="gap-1.5"
          onClick={addRow}
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>যোগ করুন</span>
        </Button>
      </div>

      <div className="space-y-2">
        {rows.map((row) => (
          <div
            key={row.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-4 py-2.5"
          >
            <div>
              <p className="text-sm font-semibold text-primary">{row.name}</p>
              <p className="text-xs text-muted-foreground">{row.fee}</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label={`${row.name} মুছুন`}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() =>
                setRows((prev) => prev.filter((item) => item.id !== row.id))
              }
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}

export function AdminFacilityHistoryTab() {
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-6">
      <h2 className="text-lg font-bold text-primary">যাচাই ও অডিট ইতিহাস</h2>
      <p className="text-sm text-muted-foreground">
        প্রতিটি অনুমোদিত পরিবর্তন স্বয়ংক্রিয়ভাবে অডিট লগে সংরক্ষিত হয়।
      </p>
      <ul className="space-y-2 text-sm">
        <li className="rounded-lg border border-border bg-muted/40 p-3">
          <span className="font-semibold text-primary">
            DGHS রেজিস্ট্রি মিলিত
          </span>{" "}
          — যাচাইকারী: মো. রাকিব আলী · ১৬ ডিসেম্বর ২০২৬ (ডেমো)
        </li>
        <li className="rounded-lg border border-border bg-muted/40 p-3">
          <span className="font-semibold text-primary">
            প্রাথমিক প্রোফাইল তৈরি
          </span>{" "}
          — নাগরিক অবদান থেকে অনুমোদিত · ১০ ডিসেম্বর ২০২৬ (ডেমো)
        </li>
      </ul>
    </div>
  )
}
