import { getCurrentProfile } from "@/services/account.service"
import Image from "next/image"

import { LoginCardClient } from "@/components/auth/login-card-client"

export const metadata = {
  title: "আরোগদিশায় প্রবেশ করুন | আরোগদিশা",
  description: "মতামত ও তথ্য সংশোধন জমা দিতে Google অ্যাকাউন্ট দিয়ে প্রবেশ করুন।",
} as const

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ oauthError?: string }>
}) {
  const [session, query] = await Promise.all([
    getCurrentProfile(),
    searchParams,
  ])
  const name = session.status === "active" ? session.profile.name : undefined
  return (
    <section
      aria-labelledby="login-heading"
      className="bg-muted py-12 sm:py-16"
    >
      <div className="container grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-card">
            <Image
              src="/images/auth/login-doctors.png"
              alt="চিকিৎসক ও স্বাস্থ্যকর্মীদের প্রতীকী ছবি"
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
              priority
            />
          </div>
          <p className="text-xl font-bold text-primary sm:text-2xl">
            আপনার অভিজ্ঞতা অন্যের পথ সহজ করতে পারে।
          </p>
        </div>

        <div className="lg:col-span-5">
          {query.oauthError ? (
            <p role="alert" className="mb-3 text-destructive">
              Google দিয়ে প্রবেশ সম্পন্ন হয়নি।
            </p>
          ) : null}
          {session.status === "forbidden" ? (
            <p role="alert" className="mb-3 text-destructive">
              অ্যাকাউন্ট ব্যবহারের অনুমতি নেই।
            </p>
          ) : null}
          <LoginCardClient
            name={name}
            unavailable={session.status === "unavailable"}
          />
        </div>
      </div>
    </section>
  )
}
