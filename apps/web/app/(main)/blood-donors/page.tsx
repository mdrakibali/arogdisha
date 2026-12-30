import { permanentRedirect } from "next/navigation"

/** Old links and notifications still point here. */
export default function OldBloodDonorsPage() {
  permanentRedirect("/blood-donation")
}
