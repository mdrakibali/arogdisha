import type { AssistantGuide } from "@arogdisha/contracts"

import { MatchList } from "@/components/assistant/match-list"
import { DonorCard } from "@/components/blood-donation/donor-card"
import { LinkButton } from "@/components/shared/link-button"
import { ASSISTANT_TOPICS } from "@/constants/assistant.constant"
import { donationHref } from "@/lib/blood-donation"
import { bloodGroupLabel } from "@/lib/community"

/** The answer for anything other than a health problem. */
export function TopicAnswer({ guide }: { readonly guide: AssistantGuide }) {
  const { title, links } = ASSISTANT_TOPICS[guide.topic]
  const group = guide.bloodGroup
  const actions =
    group && guide.donors.length
      ? [
          {
            label: `সব ${bloodGroupLabel(group)} রক্তদাতা`,
            href: donationHref({
              group,
              upazila: undefined,
              ready: false,
              page: 1,
            }),
          },
          ...links.slice(1),
        ]
      : links
  return (
    <section
      aria-labelledby="assistant-answer-heading"
      className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6"
    >
      <h2
        id="assistant-answer-heading"
        className="text-xl font-bold text-primary sm:text-2xl"
      >
        {title}
      </h2>
      <p className="max-w-3xl text-base leading-relaxed text-foreground sm:text-lg">
        {group && !guide.donors.length
          ? `${bloodGroupLabel(group)} গ্রুপের কোনো রক্তদাতা এখনো তালিকায় নেই। রক্ত চেয়ে পোস্ট দিন বা ব্লাড ব্যাংকে ফোন করুন।`
          : guide.summary}
      </p>
      {guide.donors.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {guide.donors.map((donor) => (
            <DonorCard key={donor.id} donor={donor} />
          ))}
        </ul>
      ) : null}
      {guide.matches.length ? (
        <div className="space-y-2">
          {guide.topic === "blood" ? (
            <h3 className="text-lg font-semibold text-primary">ব্লাড ব্যাংক</h3>
          ) : null}
          <MatchList matches={guide.matches} />
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {actions.map((action, index) => (
          <LinkButton
            key={action.href}
            href={action.href}
            variant={index === 0 ? "action" : "outline"}
            size="lg"
          >
            {action.label}
          </LinkButton>
        ))}
      </div>
    </section>
  )
}
