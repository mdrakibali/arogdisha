import Link from "next/link"
import { MapPin } from "lucide-react"

import { HOME_DOCTOR_PREVIEWS } from "@/mocks/home-directory.mock"
import { Avatar, AvatarFallback } from "@arogdisha/ui/components/ui/avatar"
import { LinkButton } from "@arogdisha/ui/components/ui/button"
import { Card, CardContent } from "@arogdisha/ui/components/ui/card"

export function DoctorDiscoverySection() {
  return (
    <section
      aria-labelledby="doctor-discovery-heading"
      className="bg-background py-10"
    >
      <div className="container space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-1.5">
            <h2
              id="doctor-discovery-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              ঠাকুরগাঁওয়ের ডাক্তার খুঁজুন
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              বিশেষজ্ঞ বিভাগ অনুযায়ী ডাক্তার খুঁজুন। চেম্বারের ঠিকানা, প্রকাশিত সময়সূচি ও
              ভিজিট ফি দেখুন।
            </p>
          </div>

          <LinkButton href="/doctors" variant="outline" size="lg">
            সব ডাক্তার দেখুন
          </LinkButton>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {HOME_DOCTOR_PREVIEWS.map((doctor) => (
            <Link
              key={doctor.id}
              href={doctor.href}
              className="group rounded-2xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              <Card className="h-full border-border bg-background transition-colors group-hover:border-action/50">
                <CardContent className="flex h-full flex-col gap-2.5 p-5">
                  <div className="flex aspect-[357/192] w-full items-center justify-center rounded-[10px] border border-border bg-muted">
                    <Avatar
                      aria-label={`${doctor.name} এর প্রতীকী পরিচিতি`}
                      className="size-20"
                    >
                      <AvatarFallback>{doctor.initials}</AvatarFallback>
                    </Avatar>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    ছবি প্রকাশিত নয়
                  </p>

                  <div className="space-y-0.5">
                    <h3 className="text-lg font-semibold text-primary group-hover:text-action sm:text-xl">
                      {doctor.name}
                    </h3>
                    <p className="text-sm font-medium text-action sm:text-base">
                      {doctor.specialty}
                    </p>
                  </div>

                  <div className="mt-auto flex items-start gap-2 border-t border-border pt-3 text-sm text-muted-foreground">
                    <MapPin
                      className="mt-0.5 size-4 shrink-0 text-action"
                      aria-hidden="true"
                    />
                    <span>{doctor.chamberName}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <p className="text-sm text-muted-foreground">
          প্রকাশিত তথ্য: Doclist BD · চেম্বার ও নিবন্ধন সরাসরি যাচাই করুন।
        </p>
      </div>
    </section>
  )
}
