export function DoctorSourceSection() {
  return (
    <section aria-labelledby="doctor-source-heading" className="bg-muted py-6">
      <div className="container space-y-1.5">
        <h2
          id="doctor-source-heading"
          className="text-xl font-semibold text-primary sm:text-[1.375rem]"
        >
          তথ্যের উৎস
        </h2>
        <p className="text-base font-medium text-action sm:text-lg">
          <a
            href="https://doclist-bd.com/doctors/thakurgaon"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            Doclist BD — প্রকাশিত চেম্বার তালিকা; যোগ্যতা ও BMDC নিবন্ধন
            আলাদাভাবে যাচাই প্রয়োজন।
          </a>
        </p>
        <p className="text-sm text-muted-foreground sm:text-base">
          তথ্য সংগ্রহ: ১৬ ডিসেম্বর ২০২৬ · সরাসরি ফোনে বা মাঠপর্যায়ে যাচাই করা
          হয়নি।
        </p>
      </div>
    </section>
  )
}

