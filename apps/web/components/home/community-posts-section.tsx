import Link from "next/link"
import {
  ArrowRight,
  Droplets,
  Megaphone,
  MessageCircle,
  MessageSquarePlus,
  Phone,
  ThumbsUp,
} from "lucide-react"
import type { CommunityPost } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { PersonMark } from "@/components/community/person-mark"
import { LinkButton } from "@/components/shared/link-button"
import {
  bloodGroupLabel,
  bloodUrgencyLabel,
  dayLabel,
  POST_KIND_LABEL,
  timeAgo,
} from "@/lib/community"

function KindPill({ kind }: { readonly kind: CommunityPost["kind"] }) {
  const styles: Record<CommunityPost["kind"], string> = {
    BLOOD: "bg-destructive/10 text-destructive",
    QUESTION: "bg-accent text-primary",
    NOTICE: "bg-status-pending-bg text-foreground",
  }
  const Icon = kind === "BLOOD" ? Droplets : Megaphone
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${styles[kind]}`}
    >
      {kind === "QUESTION" ? null : (
        <Icon className="size-3.5" aria-hidden="true" />
      )}
      {POST_KIND_LABEL[kind]}
    </span>
  )
}

export function CommunityPostsSection({
  posts,
}: {
  readonly posts: readonly CommunityPost[]
}) {
  if (!posts.length) return null
  return (
    <section
      data-tour="community-posts"
      aria-labelledby="home-community-heading"
      className="bg-background py-10 sm:py-14"
    >
      <div className="container space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2">
            <h2
              id="home-community-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              কমিউনিটির সাম্প্রতিক পোস্ট
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              স্বাস্থ্যসেবা নিয়ে প্রশ্ন, জরুরি রক্তের অনুরোধ ও স্থানীয় খবর দেখুন এবং উত্তর
              দিয়ে সাহায্য করুন।
            </p>
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <LinkButton
              href="/community?write=1"
              variant="action"
              size="lg"
              className="flex-1 sm:flex-none"
            >
              <MessageSquarePlus className="size-4" aria-hidden="true" />
              পোস্ট করুন
            </LinkButton>
            <LinkButton
              href="/community"
              variant="outline"
              size="lg"
              className="flex-1 sm:flex-none"
            >
              সব পোস্ট
            </LinkButton>
          </div>
        </div>

        <ul className="grid gap-3.5 sm:gap-4 md:grid-cols-2">
          {posts.map((post) => {
            const href = `/community/${encodeURIComponent(post.id)}`
            return (
              <li key={post.id} className="flex min-w-0">
                <article className="group relative flex w-full min-w-0 flex-col gap-3 overflow-hidden rounded-2xl border border-border bg-card p-3.5 shadow-xs transition-all hover:border-action/50 hover:shadow-md sm:p-5">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                      <PersonMark
                        name={post.author.name}
                        image={post.author.imageUrl}
                        className="size-10 shrink-0"
                      />
                      <div className="min-w-0 leading-snug">
                        <p className="truncate text-sm font-semibold text-foreground sm:text-base">
                          {post.author.name}
                        </p>
                        <p className="text-xs text-muted-foreground sm:text-sm">
                          {post.upazilaName ? `${post.upazilaName}, ` : ""}
                          <time
                            dateTime={post.createdAt}
                            suppressHydrationWarning
                          >
                            {timeAgo(post.createdAt)}
                          </time>
                        </p>
                      </div>
                    </div>
                    <KindPill kind={post.kind} />
                  </div>

                  {post.blood ? (
                    <div className="flex min-w-0 items-start gap-2.5 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2.5 sm:gap-3">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-destructive text-lg font-bold text-white">
                        {bloodGroupLabel(post.blood.bloodGroup)}
                      </span>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        {!post.isResolved &&
                        post.blood.contactPhone &&
                        bloodUrgencyLabel(post.blood.neededOn) ? (
                          <span className="inline-flex items-center rounded-full bg-destructive px-2 py-0.5 text-[11px] font-semibold text-white">
                            {bloodUrgencyLabel(post.blood.neededOn)}
                          </span>
                        ) : null}
                        <p className="truncate text-sm font-semibold text-primary sm:text-base">
                          {post.blood.place}
                        </p>
                        <p className="text-xs text-muted-foreground sm:text-sm">
                          {dayLabel(post.blood.neededOn)},{" "}
                          {toBengaliNumber(post.blood.bags)} ব্যাগ রক্ত লাগবে
                        </p>
                        {post.blood.contactPhone ? (
                          <p className="inline-flex items-center gap-1 text-xs font-semibold text-primary sm:text-sm">
                            <Phone
                              className="size-3.5 text-action"
                              aria-hidden="true"
                            />
                            {post.blood.contactPhone}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ) : null}

                  {post.body ? (
                    <p className="line-clamp-3 text-sm leading-relaxed text-foreground [overflow-wrap:anywhere] sm:text-base">
                      {post.body}
                    </p>
                  ) : null}

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 pt-3 text-xs text-muted-foreground sm:text-sm">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1">
                        <ThumbsUp
                          className="size-4 text-action"
                          aria-hidden="true"
                        />
                        {toBengaliNumber(post.helpfulCount)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageCircle
                          className="size-4 text-action"
                          aria-hidden="true"
                        />
                        {toBengaliNumber(post.commentCount)}
                      </span>
                    </div>
                    <Link
                      href={href}
                      className="inline-flex items-center gap-1 font-semibold text-primary outline-none after:absolute after:inset-0 group-hover:text-action"
                    >
                      বিস্তারিত দেখুন
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
