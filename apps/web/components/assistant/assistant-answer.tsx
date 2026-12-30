import Link from "next/link"
import { ArrowRight, Phone, Siren } from "lucide-react"
import type { AssistantGuide } from "@arogdisha/contracts"

import { MatchList } from "@/components/assistant/match-list"
import { TopicAnswer } from "@/components/assistant/topic-answer"
import { HomeDoctorCard } from "@/components/home/doctor-card"
import { LinkButton } from "@/components/shared/link-button"

export function AssistantAnswer({ guide }: { readonly guide: AssistantGuide }) {
  if (guide.topic !== "doctor") return <TopicAnswer guide={guide} />
  return (
    <div className="space-y-5">
      {guide.isEmergency ? (
        <section
          aria-label="জরুরি"
          className="space-y-3 rounded-2xl border-2 border-destructive bg-destructive/5 p-4 sm:p-6"
        >
          <h2 className="flex items-center gap-2 text-xl font-bold text-destructive sm:text-2xl">
            <Siren className="size-6" aria-hidden="true" />
            এখনই জরুরি বিভাগে যান
          </h2>
          <p className="text-base text-foreground sm:text-lg">
            {guide.summary}
          </p>
          <div className="flex flex-wrap gap-2">
            <LinkButton
              href="tel:999"
              size="lg"
              className="gap-2 bg-destructive px-6 text-white hover:bg-destructive/90"
            >
              <Phone className="size-4" aria-hidden="true" />
              ৯৯৯ নম্বরে কল
            </LinkButton>
            <LinkButton href="/ambulances" variant="outline" size="lg">
              অ্যাম্বুলেন্স
            </LinkButton>
            <LinkButton href="/emergency" variant="outline" size="lg">
              জরুরি নম্বর
            </LinkButton>
          </div>
        </section>
      ) : null}

      <section
        aria-labelledby="assistant-answer-heading"
        className="space-y-5 rounded-2xl border border-border bg-card p-4 sm:p-6"
      >
        <div className="space-y-3">
          <h2
            id="assistant-answer-heading"
            className="text-xl font-bold text-primary sm:text-2xl"
          >
            {guide.isEmergency ? "যা করবেন" : "যে ডাক্তার দেখাতে পারেন"}
          </h2>
          {guide.isEmergency ? null : (
            <p className="max-w-3xl text-base leading-relaxed text-foreground sm:text-lg">
              {guide.summary}
            </p>
          )}
          {guide.isEmergency ? null : (
            <ul className="flex flex-wrap gap-2">
              {guide.specialties.map((specialty) => (
                <li key={specialty.id}>
                  <Link
                    href={`/doctors?specialty=${encodeURIComponent(specialty.slug)}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-4 text-base font-semibold text-primary transition-colors hover:text-action focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {specialty.name}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        {guide.matches.length ? <MatchList matches={guide.matches} /> : null}
        <Lines
          title={guide.isEmergency ? null : "যাওয়ার আগে"}
          lines={guide.steps}
        />
        <Lines
          title="ডাক্তারকে জিজ্ঞেস করতে পারেন"
          lines={guide.questionsForDoctor}
        />
        <p className="border-t border-border pt-3 text-sm text-muted-foreground">
          এটি রোগ নির্ণয় নয়, শুধু কোথায় যাবেন তার ধারণা।{" "}
          {guide.source === "ai" ? "উত্তরটি AI লিখেছে, ভুল হতে পারে। " : ""}
          চিকিৎসার সিদ্ধান্ত ডাক্তারের সঙ্গে কথা বলে নিন।
        </p>
      </section>

      {guide.doctors.length ? (
        <section aria-labelledby="assistant-doctors" className="space-y-3">
          <h2
            id="assistant-doctors"
            className="text-xl font-bold text-primary sm:text-2xl"
          >
            {guide.specialties.length ? "এই বিভাগের ডাক্তার" : "ডাক্তার"}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {guide.doctors.map((doctor) => (
              <li key={doctor.id} className="flex">
                <HomeDoctorCard doctor={doctor} />
              </li>
            ))}
          </ul>
        </section>
      ) : guide.isEmergency || guide.matches.length ? null : (
        <p className="text-base text-muted-foreground">
          এই বিভাগের কোনো ডাক্তার এখনো তালিকায় নেই। সদর হাসপাতালের আউটডোরে খোঁজ
          নিন।
        </p>
      )}
    </div>
  )
}

function Lines({
  title,
  lines,
}: {
  readonly title: string | null
  readonly lines: readonly string[]
}) {
  if (lines.length === 0) return null
  return (
    <div className="space-y-2">
      {title ? (
        <h3 className="text-lg font-semibold text-primary">{title}</h3>
      ) : null}
      <ul className="list-disc space-y-1.5 pl-5 text-base text-foreground marker:text-action">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  )
}
