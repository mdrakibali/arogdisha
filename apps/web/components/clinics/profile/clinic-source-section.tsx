export function ClinicSourceSection() {
  return (
    <section
      aria-labelledby="clinic-source-heading"
      className="bg-background py-8"
    >
      <div className="container flex flex-col gap-2">
        <h2
          id="clinic-source-heading"
          className="text-lg font-semibold text-primary"
        >
          তথ্যের উৎস
        </h2>
        <p className="text-base text-muted-foreground">
          এই নমুনা তথ্যের জন্য কোনো যাচাইকৃত উৎস নেই।
        </p>
      </div>
    </section>
  )
}
