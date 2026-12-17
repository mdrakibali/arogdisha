export function AdminFacilityHistoryTab() {
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-6">
      <h2 className="text-lg font-bold text-primary">যাচাই ও অডিট ইতিহাস</h2>
      <p className="text-sm text-muted-foreground">
        প্রতিটি অনুমোদিত পরিবর্তন স্বয়ংক্রিয়ভাবে অডিট লগে সংরক্ষিত হয়।
      </p>
      <ul className="space-y-2 text-sm">
        <li className="rounded-lg border border-border bg-muted/40 p-3">
          <span className="font-semibold text-primary">
            DGHS রেজিস্ট্রি মিলিত
          </span>{" "}
          — যাচাইকারী: মো. রাকিব আলী · ১৬ ডিসেম্বর ২০২৬ (ডেমো)
        </li>
        <li className="rounded-lg border border-border bg-muted/40 p-3">
          <span className="font-semibold text-primary">
            প্রাথমিক প্রোফাইল তৈরি
          </span>{" "}
          — নাগরিক অবদান থেকে অনুমোদিত · ১০ ডিসেম্বর ২০২৬ (ডেমো)
        </li>
      </ul>
    </div>
  )
}
