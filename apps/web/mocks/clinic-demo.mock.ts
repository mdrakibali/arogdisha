import type { ClinicContactDetails, ClinicTestPrice } from "@/types/clinic.type"
import type { DemoReviewItem } from "@/types/review.type"

type ClinicDemoDetails = {
  readonly contact: ClinicContactDetails
  readonly demoReviews: readonly DemoReviewItem[]
  readonly testPrices: readonly ClinicTestPrice[]
}

export function createClinicDemoDetails(
  id: string,
  area: string,
  index: number,
): ClinicDemoDetails {
  return {
    contact: {
      address: `${area}, উদাহরণ সড়ক ${index + 1} (কাল্পনিক ঠিকানা)`,
      phoneDisplay: "01XXX-XXXXXX",
      email: `clinic-${index + 1}@example.com`,
      openingHours:
        index === 1 ? "সকাল ৯টা – রাত ৮টা" : "সকাল ৮টা – রাত ৯টা",
    },
    demoReviews: [
      {
        id: `${id}-demo-1`,
        kind: "demo",
        authorName: "ডেমো ব্যবহারকারী ১",
        rating: 5,
        visitContext: "পরীক্ষার সেবা",
        comment: "রিসেপশনে পরীক্ষার ধাপগুলো পরিষ্কারভাবে বুঝিয়ে দেওয়া হয়েছিল।",
        createdAtLabel: "ডেমো রিভিউ",
      },
      {
        id: `${id}-demo-2`,
        kind: "demo",
        authorName: "ডেমো ব্যবহারকারী ২",
        rating: 4,
        visitContext: "রিপোর্ট সংগ্রহ",
        comment: "রিপোর্ট সংগ্রহের প্রক্রিয়াটি সহজ ছিল।",
        createdAtLabel: "ডেমো রিভিউ",
      },
      {
        id: `${id}-demo-3`,
        kind: "demo",
        authorName: "ডেমো ব্যবহারকারী ৩",
        rating: index === 1 ? 3 : 4,
        visitContext: "যোগাযোগ",
        comment: "অপেক্ষার সময় সম্পর্কে আগে জানালে আরও সুবিধা হতো।",
        createdAtLabel: "ডেমো রিভিউ",
      },
      {
        id: `${id}-demo-4`,
        kind: "demo",
        authorName: "ডেমো ব্যবহারকারী ৪",
        rating: 5,
        visitContext: "পরীক্ষার তথ্য",
        comment: "পরীক্ষার প্রস্তুতি সম্পর্কে প্রয়োজনীয় তথ্য পেয়েছিলাম।",
        createdAtLabel: "ডেমো রিভিউ",
      },
    ],
    testPrices: [
      {
        testName: "CBC",
        method: null,
        priceBdt: 400 + index * 50,
        unit: "পরীক্ষা",
        source: "ডেমো মূল্য",
        lastVerifiedAt: null,
      },
      {
        testName: "Chest X-ray",
        method: "PA",
        priceBdt: 600 + index * 50,
        unit: "পরীক্ষা",
        source: "ডেমো মূল্য",
        lastVerifiedAt: null,
      },
      {
        testName: "আলট্রাসনোগ্রাম",
        method: null,
        priceBdt: 1000 + index * 100,
        unit: "পরীক্ষা",
        source: "ডেমো মূল্য",
        lastVerifiedAt: null,
      },
    ],
  }
}
