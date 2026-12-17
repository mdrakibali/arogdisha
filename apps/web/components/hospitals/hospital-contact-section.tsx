import Link from "next/link"
import { ExternalLink } from "lucide-react"

import type { HospitalProfileData } from "@/types/hospital.type"

interface HospitalContactSectionProps {
  readonly hospital: HospitalProfileData
}

export function HospitalContactSection({
  hospital,
}: HospitalContactSectionProps) {
  return (
    <section
      id="contacts"
      aria-labelledby="hospital-contacts-heading"
      className="scroll-mt-24 bg-background py-12"
    >
      <div className="container space-y-6">
        <div className="space-y-1.5">
          <h2
            id="hospital-contacts-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            অবস্থান ও যোগাযোগ
          </h2>
          <p className="text-base text-muted-foreground">
            প্রকাশিত যোগাযোগ ও মানচিত্রের মাধ্যমে হাসপাতাল খুঁজুন।
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-xl border border-border bg-background p-5 lg:col-span-5">
            <dl className="divide-y divide-border">
              {hospital.contactFields.map((field) => (
                <div
                  key={field.id}
                  className="space-y-1 py-3 first:pt-0 last:pb-0"
                >
                  <dt className="text-sm font-medium text-muted-foreground">
                    {field.label}
                  </dt>
                  <dd className="text-lg font-semibold text-primary">
                    {field.href ? (
                      <Link
                        href={field.href}
                        className="break-all hover:underline"
                      >
                        {field.value}
                      </Link>
                    ) : (
                      field.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="text-base font-semibold text-destructive">
              {hospital.emergencyNumberLabel}
            </p>

            <Link
              href={hospital.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 text-base font-semibold text-primary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              <span>যাওয়ার পথ</span>
              <ExternalLink className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-3 rounded-xl bg-muted p-6 lg:col-span-7">
            <h3 className="text-2xl font-bold text-primary sm:text-[1.75rem]">
              হাসপাতালে যাওয়ার পথ
            </h3>
            <p className="text-base text-muted-foreground">
              Google Maps-এ খুলে নিজের অবস্থান থেকে দূরত্ব, সময় ও রুট দেখুন।
            </p>
            <div className="pt-1">
              <Link
                href={hospital.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-action px-6 text-base font-semibold text-action-foreground transition-colors hover:bg-action/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:text-lg"
              >
                <span>Google Maps-এ খুলুন</span>
                <ExternalLink className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
