import Link from "next/link"
import { ShieldCheck } from "lucide-react"
import type { AdminDoctorDetail } from "@arogdisha/contracts"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Button } from "@arogdisha/ui/components/ui/button"

/** Only the steps that can succeed for this record: save, verify, publish. */
export function DoctorEditorActions({
  doctor,
}: {
  doctor?: Pick<
    AdminDoctorDetail,
    "fullName" | "publicationStatus" | "verificationStatus"
  >
}) {
  const published = doctor?.publicationStatus === "PUBLISHED"
  const verified = doctor?.verificationStatus === "VERIFIED"
  return (
    <>
      {doctor && !verified ? (
        <Button
          variant="outline"
          className="gap-1.5 text-primary"
          render={
            <Link
              href={`/verification?q=${encodeURIComponent(doctor.fullName)}`}
            />
          }
        >
          <ShieldCheck className="size-4" aria-hidden="true" />
          <span>{published ? "তথ্য যাচাই করুন" : "যাচাই করুন, তারপর প্রকাশ"}</span>
        </Button>
      ) : null}
      {published ? (
        <SubmitButton
          name="intent"
          value="draft"
          variant="outline"
          label="ওয়েবসাইট থেকে সরান"
          pendingLabel="সরানো হচ্ছে..."
        />
      ) : null}
      {doctor && !published && verified ? (
        <SubmitButton
          name="intent"
          value="publish"
          variant="outline"
          label="প্রকাশ করুন"
          pendingLabel="প্রকাশ হচ্ছে..."
        />
      ) : null}
      <SubmitButton
        name="intent"
        value="submit"
        label={published ? "সংরক্ষণ করুন" : "খসড়া সংরক্ষণ"}
        pendingLabel="সংরক্ষণ হচ্ছে..."
      />
    </>
  )
}
