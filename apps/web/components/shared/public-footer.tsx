import Link from "next/link"

import { FOOTER_COLUMNS } from "@/constants/navigation.constant"
import { BrandLogo } from "@/components/shared/brand-logo"

export function PublicFooter() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container py-8 sm:py-12 md:py-14">
        <div className="grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4 lg:gap-10">
          <div className="col-span-2 min-w-0 space-y-2.5 lg:col-span-1 lg:space-y-3">
            <BrandLogo tone="dark" />
            <p className="text-base font-semibold text-primary-foreground">
              সঠিক তথ্য, সুস্থতার পথে।
            </p>
            <p className="text-sm text-primary-foreground/80">
              একটি স্বাধীন নাগরিক স্বাস্থ্যতথ্য উদ্যোগ।
            </p>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div
              key={column.title}
              className="min-w-0 space-y-2.5 sm:space-y-3"
            >
              <h2 className="text-sm font-semibold text-primary-foreground sm:text-base">
                {column.title}
              </h2>
              <ul className="space-y-1.5 text-sm text-primary-foreground/85 sm:space-y-2">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-8 items-center rounded-sm transition-colors hover:text-primary-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground sm:min-h-0"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-2.5 border-t border-primary-foreground/20 pt-5 text-xs text-primary-foreground/80 sm:mt-10 sm:gap-3 sm:pt-6 sm:text-sm md:flex-row md:items-center md:justify-between">
          <p>
            আরোগদিশা চিকিৎসকের পরামর্শের বিকল্প নয় এবং কোনো সরকারি হাসপাতালের
            অফিসিয়াল ওয়েবসাইট নয়।
          </p>
          <p className="shrink-0">© ২০২৬ আরোগদিশা</p>
        </div>
      </div>
    </footer>
  )
}
