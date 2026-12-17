import Image from "next/image"
import Link from "next/link"
import { MapPin } from "lucide-react"

import { HOME_DIAGNOSTIC_PREVIEWS } from "@/mocks/home-directory.mock"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { LinkButton } from "@arogdisha/ui/components/ui/button"
import { Card, CardContent } from "@arogdisha/ui/components/ui/card"

export function DiagnosticDirectorySection() {
  return (
    <section
      aria-labelledby="diagnostic-directory-heading"
      className="bg-background py-12 md:py-[60px]"
    >
      <div className="container space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-1.5">
            <h2
              id="diagnostic-directory-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              ক্লিনিক ও ডায়াগনস্টিক সেন্টার
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              কোথায় কী সেবা বা পরীক্ষা পাওয়া যায়, প্রকাশিত ফি কত এবং কীভাবে
              যাবেন—জেনে নিন।
            </p>
          </div>

          <LinkButton href="/clinics" variant="outline" size="lg">
            সব সেন্টার দেখুন
          </LinkButton>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {HOME_DIAGNOSTIC_PREVIEWS.map((center) => (
            <Link
              key={center.id}
              href={center.href}
              className="group rounded-2xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              <Card className="h-full border-border bg-background transition-colors group-hover:border-action/50">
                <CardContent className="flex h-full flex-col gap-3 p-4">
                  <div className="relative aspect-[365/184] w-full overflow-hidden rounded-[10px] border border-border bg-muted">
                    <Image
                      src={center.imageSrc}
                      alt={center.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 365px"
                      className="object-cover"
                    />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold text-primary group-hover:text-action sm:text-xl">
                      {center.name}
                    </h3>
                    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin
                        className="size-4 shrink-0 text-action"
                        aria-hidden="true"
                      />
                      <span>{center.location}</span>
                    </p>
                  </div>

                  <p className="text-sm text-muted-foreground">
                    {center.testStatusLabel}
                  </p>

                  <div className="mt-auto pt-2">
                    <Badge variant="secondary">
                      {center.verificationLabel}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <p className="text-sm text-muted-foreground">
          এখানে দেখানো নাম, এলাকা ও ছবি নকশার উদাহরণ; কোনো যাচাইকৃত
          প্রতিষ্ঠান-রেকর্ড নয়।
        </p>
      </div>
    </section>
  )
}
