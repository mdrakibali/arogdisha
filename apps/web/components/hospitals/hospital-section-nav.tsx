"use client"

import { useState } from "react"

import type { HospitalSectionNavItem } from "@/types/hospital.type"

interface HospitalSectionNavProps {
  readonly items: readonly HospitalSectionNavItem[]
}

export function HospitalSectionNav({ items }: HospitalSectionNavProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "overview")

  return (
    <div className="bg-background">
      <div className="container">
        <nav
          aria-label="হাসপাতাল সেকশন নেভিগেশন"
          className="flex items-center gap-6 overflow-x-auto border-b border-border py-3.5"
        >
          {items.map((item) => {
            const isActive = activeId === item.id
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setActiveId(item.id)}
                aria-current={isActive ? "true" : undefined}
                className={`shrink-0 text-base font-medium transition-colors hover:text-action focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:text-lg ${
                  isActive ? "text-action" : "text-foreground"
                }`}
              >
                {item.label}
              </a>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
