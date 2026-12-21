import Link from "next/link"
import {
  Ambulance,
  Building2,
  Droplets,
  LifeBuoy,
  Microscope,
  Pill,
  ReceiptText,
  Stethoscope,
} from "lucide-react"

import { HOME_CATEGORY_ITEMS } from "@/constants/home.constant"
import type { CategoryIconName } from "@/types/home.type"

function renderCategoryIcon(icon: CategoryIconName) {
  const iconClass = "size-6 text-action"
  switch (icon) {
    case "hospital":
      return <Building2 className={iconClass} aria-hidden="true" />
    case "stethoscope":
      return <Stethoscope className={iconClass} aria-hidden="true" />
    case "microscope":
      return <Microscope className={iconClass} aria-hidden="true" />
    case "receipt":
      return <ReceiptText className={iconClass} aria-hidden="true" />
    case "pill":
      return <Pill className={iconClass} aria-hidden="true" />
    case "droplet":
      return <Droplets className={iconClass} aria-hidden="true" />
    case "ambulance":
      return <Ambulance className={iconClass} aria-hidden="true" />
    case "life-buoy":
      return <LifeBuoy className={iconClass} aria-hidden="true" />
  }
}

export function ServiceCategoriesSection() {
  return (
    <section
      aria-labelledby="categories-heading"
      className="bg-muted py-10 md:py-12"
    >
      <div className="container space-y-6">
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <h2
            id="categories-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            কোন সেবাটি খুঁজছেন?
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            ডাক্তার খোঁজা থেকে জরুরি যোগাযোগ—প্রয়োজনের সেবাটি বেছে নিন।
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {HOME_CATEGORY_ITEMS.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group flex flex-col gap-3 rounded-2xl border border-border bg-background p-5 transition-colors hover:border-action/50 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              <span className="flex size-12 items-center justify-center rounded-xl bg-accent">
                {renderCategoryIcon(item.icon)}
              </span>
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-primary group-hover:text-action sm:text-xl">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground">{item.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
