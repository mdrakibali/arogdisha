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
  registryEmail: string,
): ClinicDemoDetails {
  return {
    contact: {
      address: area,
      phoneDisplay: "01XXX-XXXXXX (ডেমো)",
      email: registryEmail,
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
        comment: "উদাহরণ: রিসেপশনে পরীক্ষার ধাপগুলো বুঝিয়ে দেওয়া।",
        createdAtLabel: "ডেমো রিভিউ",
      },
      {
        id: `${id}-demo-2`,
        kind: "demo",
        authorName: "ডেমো ব্যবহারকারী ২",
        rating: 4,
        visitContext: "রিপোর্ট সংগ্রহ",
        comment: "উদাহরণ: সহজে রিপোর্ট সংগ্রহের অভিজ্ঞতা।",
        createdAtLabel: "ডেমো রিভিউ",
      },
      {
        id: `${id}-demo-3`,
        kind: "demo",
        authorName: "ডেমো ব্যবহারকারী ৩",
        rating: index === 1 ? 3 : 4,
        visitContext: "যোগাযোগ",
        comment: "উদাহরণ: অপেক্ষার সময় সম্পর্কে তথ্য দেওয়া।",
        createdAtLabel: "ডেমো রিভিউ",
      },
      {
        id: `${id}-demo-4`,
        kind: "demo",
        authorName: "ডেমো ব্যবহারকারী ৪",
        rating: 5,
        visitContext: "পরীক্ষার তথ্য",
        comment: "উদাহরণ: পরীক্ষার প্রস্তুতির তথ্য পাওয়া।",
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
