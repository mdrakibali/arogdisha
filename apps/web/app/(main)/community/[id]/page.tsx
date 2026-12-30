import type { Metadata } from "next"
import Link from "next/link"

import { CommunitySide } from "@/components/community/community-side"
import { PostThread } from "@/components/community/post-thread"
import { bloodGroupLabel, POST_KIND_LABEL } from "@/lib/community"
import {
  getCommunityComments,
  getCommunityPost,
  getOpenBloodNeeds,
} from "@/services/community.service"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"

type PostPageProps = { params: Promise<{ id: string }> }

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const post = await getCommunityPost((await params).id)
  const title = post.blood
    ? `${bloodGroupLabel(post.blood.bloodGroup)} রক্ত লাগবে: ${post.blood.place}`
    : post.body.slice(0, 70)
  return {
    title: `${title} | আরোগদিশা`,
    // People's own words and numbers stay out of search engines.
    robots: { index: false },
  }
}

export default async function PostPage({ params }: PostPageProps) {
  const { id } = await params
  const [post, comments, bloodNeeds] = await Promise.all([
    getCommunityPost(id),
    getCommunityComments(id),
    getOpenBloodNeeds(),
  ])
  return (
    <section aria-labelledby="post-heading" className="py-5 sm:py-8">
      <div className="container grid gap-x-8 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 space-y-4">
          <PageBreadcrumb
            LinkComponent={Link}
            items={[
              { label: "হোম", href: "/" },
              { label: "কমিউনিটি", href: "/community" },
              { label: POST_KIND_LABEL[post.kind] },
            ]}
          />
          <h1 id="post-heading" className="sr-only">
            {POST_KIND_LABEL[post.kind]}
          </h1>
          <PostThread initialPost={post} initialComments={comments} />
        </div>
        <CommunitySide bloodNeeds={bloodNeeds} />
      </div>
    </section>
  )
}
