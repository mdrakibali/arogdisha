import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@arogdisha/ui/components/ui/card"

import type { ClinicContactDetails } from "@/types/clinic.type"

type ClinicContactSectionProps = {
  readonly contact: ClinicContactDetails
}

export function ClinicContactSection({ contact }: ClinicContactSectionProps) {
  return (
    <section
      aria-label="ঠিকানা ও যোগাযোগ"
      className="bg-muted py-9 md:py-12"
    >
      <div className="container flex flex-col gap-4">
        <p className="text-sm text-muted-foreground" role="note">
          উপজেলা ও ইমেইল সরকারি রেজিস্ট্রি থেকে; ফোন ও সময়সূচি ডেমো।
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
                  <dd>{contact.address}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-primary">ফোন</dt>
                  <dd className="break-words">{contact.phoneDisplay}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-primary">রেজিস্ট্রি ইমেইল</dt>
                  <dd className="break-all">{contact.email}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>সময় ও নিবন্ধন</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-base text-foreground">
              <p className="font-semibold text-primary">প্রতিদিন খোলা</p>
              <p>{contact.openingHours}</p>
              <p className="text-sm text-muted-foreground">
                সময়সূচি নমুনা মাত্র; প্রকৃত লাইসেন্স ও নিবন্ধন যাচাই করা হয়নি।
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
