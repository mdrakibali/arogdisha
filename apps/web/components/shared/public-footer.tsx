import Link from "next/link"

import { FOOTER_COLUMNS } from "@/constants/navigation.constant"
import { BrandLogo } from "@/components/shared/brand-logo"

export function PublicFooter() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container py-12 md:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo tone="dark" />
            <p className="text-base font-semibold text-primary-foreground">
              সঠিক তথ্য, সুস্থতার পথে।
            </p>
            <p className="text-sm text-primary-foreground/80">
              একটি স্বাধীন নাগরিক স্বাস্থ্যতথ্য উদ্যোগ।
            </p>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title} className="space-y-3">
              <h2 className="text-base font-semibold text-primary-foreground">
                {column.title}
              </h2>
              <ul className="space-y-2 text-sm text-primary-foreground/85">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="rounded-sm transition-colors hover:text-primary-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-primary-foreground/20 pt-6 text-sm text-primary-foreground/80 md:flex-row md:items-center md:justify-between">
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

