import { getCurrentProfile } from "@/services/account.service"

import { Illustration } from "@/components/shared/illustration"
import { LoginCardClient } from "@/components/auth/login-card-client"
import { NOINDEX_ROBOTS } from "@/lib/seo"

export const metadata = {
  title: "আরোগদিশায় লগইন করুন | আরোগদিশা",
  description: "রিভিউ ও তথ্য সংশোধন জমা দিতে Google অ্যাকাউন্ট দিয়ে লগইন করুন।",
  robots: NOINDEX_ROBOTS,
} as const

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ oauthError?: string }>
}) {
  const [session, query] = await Promise.all([
    // A person must reach the sign-in button even when the API has trouble.
    getCurrentProfile().catch(() => null),
    searchParams,
  ])
  const name = session?.status === "active" ? session.profile.name : undefined
  return (
    <section
      aria-labelledby="login-heading"
      className="bg-muted py-12 sm:py-16"
    >
      <div className="container grid items-center gap-10 lg:grid-cols-12">
        <div className="hidden overflow-hidden rounded-2xl bg-accent lg:col-span-6 lg:block">
          <Illustration
            name="login"
            priority
            alt="হাসপাতালের সামনে দিশা, এক কৃষক এবং কোলে শিশু নিয়ে এক মা"
            className="aspect-[640/560] w-full object-cover object-bottom"
          />
        </div>

        <div className="lg:col-span-6">
          <p className="mb-5 text-2xl font-bold leading-snug text-primary sm:text-3xl">
            আপনার অভিজ্ঞতা অন্যের পথ সহজ করতে পারে।
          </p>
          {query.oauthError ? (
            <p role="alert" className="mb-3 text-destructive">
              Google দিয়ে লগইন সম্পন্ন হয়নি।
            </p>
          ) : null}
          {session?.status === "forbidden" ? (
            <p role="alert" className="mb-3 text-destructive">
              অ্যাকাউন্ট ব্যবহারের অনুমতি নেই।
            </p>
          ) : null}
          <LoginCardClient
            name={name}
            unavailable={session?.status === "unavailable"}
          />
        </div>
      </div>
    </section>
  )
}
