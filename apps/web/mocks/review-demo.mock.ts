import type { DemoReviewItem } from "@/types/review.type"

export function createDemoReviews(id: string): readonly DemoReviewItem[] {
  return [
    {
      id: `${id}-preview-1`,
      kind: "demo",
      authorName: "নুসরাত জাহান (ডেমো)",
      rating: 5,
      visitContext: "পরামর্শ",
      comment: "উদাহরণ: পরামর্শের বিষয়গুলো সহজভাবে বুঝিয়ে দেওয়া।",
      createdAtLabel: "ডেমো রিভিউ",
    },
    {
      id: `${id}-preview-2`,
      kind: "demo",
      authorName: "আরিফ হাসান (ডেমো)",
      rating: 4,
      visitContext: "চেম্বার",
      comment: "উদাহরণ: সিরিয়াল ও অপেক্ষার সময় সম্পর্কে তথ্য পাওয়া।",
      createdAtLabel: "ডেমো রিভিউ",
    },
    {
      id: `${id}-preview-3`,
      kind: "demo",
      authorName: "সাবিহা রহমান (ডেমো)",
      rating: 5,
      visitContext: "পরামর্শ",
      comment: "উদাহরণ: পরবর্তী সাক্ষাতের নির্দেশনা বুঝতে পারা।",
      createdAtLabel: "ডেমো রিভিউ",
    },
  ]
}
