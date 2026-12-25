import { Illustration } from "@/components/shared/illustration"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function AccountAccessNotice({
  status,
}: {
  status: "forbidden" | "unavailable"
}) {
  return (
    <section
      className="container py-10 sm:py-14"
      aria-labelledby="account-unavailable-heading"
    >
      <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-border bg-card p-8 text-center">
        <Illustration
          name="spot-locked"
          priority
          className="mx-auto h-auto w-64"
        />
        <h1
          id="account-unavailable-heading"
          className="text-2xl font-bold text-primary"
        >
          {status === "forbidden"
            ? "অ্যাকাউন্ট ব্যবহারের অনুমতি নেই"
            : "অ্যাকাউন্ট সেবা এখন বন্ধ আছে"}
        </h1>
        <p className="text-base text-muted-foreground">
          {status === "forbidden"
            ? "অ্যাকাউন্ট স্থগিত থাকলে সহায়তা কেন্দ্রে যোগাযোগ করুন।"
            : "ডাক্তার, ক্লিনিক ও জরুরি নম্বর দেখতে অ্যাকাউন্ট লাগে না।"}
        </p>
        <LinkButton href="/help" variant="outline" size="lg">
          সহায়তা কেন্দ্র
        </LinkButton>
      </div>
    </section>
  )
}
