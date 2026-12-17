import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@arogdisha/ui/components/ui/card"

export function ClinicContactSection() {
  return (
    <section
      aria-label="ঠিকানা, যোগাযোগ ও তথ্য সংশোধন"
      className="bg-muted py-9 md:py-12"
    >
      <div className="container grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>ঠিকানা ও যোগাযোগ</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-base text-muted-foreground">
              ঠিকানা, ফোন ও খোলার সময়: তথ্য পাওয়া যায়নি।
            </p>
            <p className="text-sm text-muted-foreground">
              এই নমুনা রেকর্ডে কোনো যোগাযোগের তথ্য যোগ করা হয়নি।
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>তথ্য সংশোধন</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-base text-muted-foreground">
              প্রতিষ্ঠান-সংক্রান্ত তথ্য যাচাই হলে সংশোধনের ব্যবস্থা এখানে যুক্ত হবে।
            </p>
            <p className="text-sm text-muted-foreground">
              এই নমুনা পৃষ্ঠায় তথ্য জমা দেওয়ার সুবিধা চালু নেই।
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
