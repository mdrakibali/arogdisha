import Link from "next/link"

export function AccountAccessNotice({
  status,
}: {
  status: "forbidden" | "unavailable"
}) {
  return (
    <section
      className="container space-y-3 py-12"
      aria-labelledby="account-unavailable-heading"
    >
      <h1
        id="account-unavailable-heading"
        className="text-2xl font-bold text-primary"
      >
        {status === "forbidden"
          ? "অ্যাকাউন্ট ব্যবহারের অনুমতি নেই"
          : "অ্যাকাউন্ট সেবা উপলব্ধ নয়"}
      </h1>
      <p className="text-muted-foreground">
        {status === "forbidden"
          ? "অ্যাকাউন্ট স্থগিত থাকলে সহায়তা কেন্দ্রে যোগাযোগ করুন।"
          : "এই পরিবেশে অ্যাকাউন্ট সেবা সক্রিয় হয়নি।"}
      </p>
      <Link href="/help" className="text-action underline">
        সহায়তা কেন্দ্র
      </Link>
    </section>
  )
}
