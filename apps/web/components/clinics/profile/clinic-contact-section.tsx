import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@arogdisha/ui/components/ui/card"

import type { ClinicDetailWithServices } from "@arogdisha/contracts"
import { unavailable } from "@/lib/public-display"

type ClinicContactSectionProps = {
  contact: ClinicDetailWithServices
}

export function ClinicContactSection({ contact }: ClinicContactSectionProps) {
  return (
    <section aria-label="ঠিকানা ও যোগাযোগ" className="bg-muted py-9 md:py-12">
      <div className="container flex flex-col gap-4">
        <p className="text-sm text-muted-foreground" role="note">
          প্রতিষ্ঠানের প্রকাশিত যোগাযোগ ও সময়সূচি।
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>ঠিকানা ও যোগাযোগ</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-3 text-base text-foreground">
                <div>
                  <dt className="font-semibold text-primary">ঠিকানা</dt>
                  <dd>{contact.location?.address ?? unavailable}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-primary">ফোন</dt>
                  <dd className="break-words">
                    {[contact.phonePrimary, contact.phoneSecondary]
                      .filter(Boolean)
                      .join(" · ") || unavailable}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-primary">রেজিস্ট্রি ইমেইল</dt>
                  <dd className="break-all">{contact.email ?? unavailable}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>খোলার সময়</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-base text-foreground">
              <p className="font-semibold text-primary">প্রকাশিত সময়সূচি</p>
              <p>{contact.openingHours ?? unavailable}</p>
              <p className="text-sm text-muted-foreground">
                যাওয়ার আগে সময় নিশ্চিত করুন।
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
