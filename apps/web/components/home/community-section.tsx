import Link from "next/link"
import { MessageCircle } from "lucide-react"
import type { CommunityPost } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { LinkButton } from "@/components/shared/link-button"
import {
  bloodGroupLabel,
  dayLabel,
  POST_KIND_LABEL,
  timeAgo,
} from "@/lib/community"

/** The newest questions and blood requests, so there is a reason to come back. */
export function CommunitySection({
  posts,
}: {
  readonly posts: readonly CommunityPost[]
}) {
  return (
    <section
      aria-labelledby="home-community-heading"
      className="bg-background py-7 sm:py-12"
    >
      <div className="container space-y-4 sm:space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-1">
            <h2
              id="home-community-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              এলাকার মানুষ যা জানতে চাইছেন
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              জানা থাকলে উত্তর দিন। রক্ত লাগলে এখানেই জানান।
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <LinkButton href="/community?write=1" variant="action" size="lg">
              প্রশ্ন করুন
            </LinkButton>
            <LinkButton href="/community" variant="outline" size="lg">
              সব পোস্ট
            </LinkButton>
          </div>
        </div>
        {posts.length ? (
          <ul className="grid gap-3 md:grid-cols-3">
            {posts.map((post) => (
              <li
                key={post.id}
                className="group relative flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-action/50 has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring"
              >
                <p
                  className={
                    post.blood
                      ? "text-sm font-semibold text-destructive"
                      : "text-sm font-semibold text-action"
                  }
                >
                  {POST_KIND_LABEL[post.kind]}
                </p>
                <Link
                  href={`/community/${post.id}`}
                  className="line-clamp-3 text-base font-medium text-foreground outline-none after:absolute after:inset-0 group-hover:text-primary"
                >
                  {post.blood
                    ? `${bloodGroupLabel(post.blood.bloodGroup)}, ${toBengaliNumber(post.blood.bags)} ব্যাগ। ${post.blood.place}, ${dayLabel(post.blood.neededOn)}।`
                    : post.body}
                </Link>
                <p
                  className="mt-auto flex items-center gap-3 text-sm text-muted-foreground"
                  suppressHydrationWarning
                >
                  {timeAgo(post.createdAt)}
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="size-4" aria-hidden="true" />
                    {toBengaliNumber(post.commentCount)}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}
