import {
  ThakurgaonUpazilaSlugSchema,
  type AssistantGuide,
  type AssistantQuestion,
  type DoctorListQuery,
  type DoctorSummary,
  type SpecialtyItem,
} from "@arogdisha/contracts"

import type { Database } from "../../db"
import { getBangladeshWeekday } from "../../utils/date"
import { listPublishedDoctors } from "../doctors/doctors.service"
import { listBloodDonors } from "../blood-donors/blood-donors.service"
import { listThakurgaonUpazilas } from "../geography/geography.service"
import { listSpecialties } from "../specialties/specialties.service"
import { askModel, type ModelAnswer } from "./assistant-model"
import { findMatches, searchTerms } from "./assistant-matches"
import {
  asksAboutToday,
  asksForBestDoctor,
  asksForLowFee,
  bloodGroupFromWords,
  isDental,
  namesArea,
  topicFromWords,
} from "./topic-rules"
import {
  EMERGENCY_STEPS,
  GENERAL_STEPS,
  hasEmergencySign,
  specialtiesFromWords,
} from "./triage-rules"

const DOCTORS_PER_SPECIALTY = 3
const MAX_DOCTORS = 6
const RANKING_POOL = 24

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"]
const bn = (value: number | string) =>
  String(value).replace(
    /\d/g,
    (digit) => BENGALI_DIGITS[Number(digit)] ?? digit,
  )

/** Sort strictly by real APPROVED review stats, then verification. */
function rankByApprovedReviews(doctors: DoctorSummary[]) {
  return [...doctors].sort((a, b) => {
    const aCount = a.reviewStats?.count ?? 0
    const bCount = b.reviewStats?.count ?? 0
    const aAvg = aCount > 0 ? (a.reviewStats?.average ?? 0) : -1
    const bAvg = bCount > 0 ? (b.reviewStats?.average ?? 0) : -1
    if (bAvg !== aAvg) return bAvg - aAvg
    if (bCount !== aCount) return bCount - aCount
    const aVerified = a.verificationStatus === "VERIFIED" ? 1 : 0
    const bVerified = b.verificationStatus === "VERIFIED" ? 1 : 0
    return bVerified - aVerified
  })
}

/** Sort strictly by lowest published chamber fee (unknown fees last). */
function rankByLowestFee(doctors: DoctorSummary[]) {
  const feeOf = (doc: DoctorSummary) => {
    const raw = doc.mainChamber?.visitFeeBdt
    if (!raw) return Number.POSITIVE_INFINITY
    const parsed = Number(raw)
    return Number.isFinite(parsed) && parsed > 0
      ? parsed
      : Number.POSITIVE_INFINITY
  }
  return [...doctors].sort((a, b) => feeOf(a) - feeOf(b))
}

function buildLowFeeAnswer(
  doctors: DoctorSummary[],
  specialtyNames: string,
  areaName: string | undefined,
) {
  const place = areaName ? `${areaName} উপজেলায়` : "ঠাকুরগাঁওয়ে"
  const withFee = doctors.filter((doc) => {
    const n = Number(doc.mainChamber?.visitFeeBdt)
    return Number.isFinite(n) && n > 0
  })
  const first = withFee[0]
  if (first && first.mainChamber?.visitFeeBdt) {
    return `${place} ${specialtyNames} বিভাগের ডাক্তারদের মধ্যে প্রকাশিত কম ভিজিট থেকে সাজিয়ে দেখানো হলো। সবচেয়ে কম প্রকাশিত ভিজিট ${first.fullName}-এর (${bn(Math.round(Number(first.mainChamber.visitFeeBdt)))} টাকা)। যাওয়ার আগে ফোন করে নিশ্চিত হয়ে নিন।`
  }
  return `${place} ${specialtyNames} বিভাগের ডাক্তারদের ভিজিট ফি এখনো সব চেম্বারে প্রকাশিত হয়নি। নিচে তালিকাভুক্ত ডাক্তারদের দেখুন ও যাওয়ার আগে ফোন করে ভিজিট জেনে নিন।`
}

function buildBestDoctorAnswer(
  doctors: DoctorSummary[],
  specialtyNames: string,
  areaName: string | undefined,
) {
  const place = areaName ? `${areaName} উপজেলায়` : "ঠাকুরগাঁওয়ে"
  const reviewed = doctors.filter((doc) => (doc.reviewStats?.count ?? 0) > 0)
  const top = reviewed[0]
  if (top && top.reviewStats?.average != null) {
    return `${place} ${specialtyNames} বিভাগের ডাক্তারদের মধ্যে অনুমোদিত রিভিউয়ের ভিত্তিতে শীর্ষে আছেন ${top.fullName} (গড় রেটিং ${bn(top.reviewStats.average.toFixed(1))}/৫, ${bn(top.reviewStats.count)}টি অনুমোদিত রিভিউ)। নিচে শুধু এই বিভাগের ডাক্তারদের তালিকা দেওয়া হলো—যাওয়ার আগে চেম্বারের সময় ও ভিজিট মিলিয়ে নিন।`
  }
  return `${place} ${specialtyNames} বিভাগের ডাক্তারদের তালিকা নিচে দেওয়া হলো। এই বিভাগের ডাক্তারদের জন্য এখনো অনুমোদিত রিভিউ জমা পড়েনি, তাই রিভিউয়ের ভিত্তিতে কাউকে সেরা বলা যাচ্ছে না। যাওয়ার আগে প্রত্যেকের ডিগ্রি, চেম্বার, সময় ও ভিজিট দেখে বেছে নিন।`
}

const GENERAL_QUESTIONS = [
  "সমস্যাটি কেন হচ্ছে বলে মনে করছেন?",
  "কোন কোন টেস্ট সত্যিই দরকার?",
  "কী দেখলে দেরি না করে আবার আসব?",
]

/** Everything that is not about a doctor is written here, never by a model. */
const SUMMARIES = {
  test: "টেস্টের নামে চাপলে সরকারি রেট আর ক্লিনিকের দাম দেখতে পাবেন।",
  blood:
    "গ্রুপ বেছে রক্তদাতাকে সরাসরি কল করুন। না পেলে রক্ত চেয়ে পোস্ট দিন। রক্তের জন্য কাউকে টাকা দেবেন না।",
  ambulance:
    "ফোন করে ভাড়া আর কতক্ষণে আসবে, জেনে নিন। খুব জরুরি হলে ৯৯৯ নম্বরে কল করুন।",
  pharmacy: "ফোন করে জেনে নিন ওষুধটি আছে কি না।",
  place: "ঠিকানা, ফোন নম্বর আর যাওয়ার পথ দেখে নিন।",
  other:
    "আপনার লেখাটি বুঝতে পারিনি, অথবা এই তথ্য আমাদের কাছে নেই। এখানে শুধু ঠাকুরগাঁওয়ের স্বাস্থ্যসেবার তথ্য আছে। শরীরের সমস্যা হলে কোথায় কী কষ্ট হচ্ছে, লিখুন। অবস্থা খারাপ হলে ৯৯৯ নম্বরে কল করুন।",
} as const

const EMPTY = {
  isEmergency: false,
  specialties: [],
  steps: [],
  questionsForDoctor: [],
  doctors: [],
  matches: [],
  donors: [],
  bloodGroup: null,
} satisfies Partial<AssistantGuide>

/** Those who sit today, or in the named upazila, when there are any. */
async function doctorsFor(
  db: Database,
  specialties: SpecialtyItem[],
  narrow: Pick<Partial<DoctorListQuery>, "day" | "upazila">,
  rankMode: "default" | "best" | "low-fee" = "default",
) {
  const read = async (query: Partial<DoctorListQuery>) => {
    const closer =
      narrow.day || narrow.upazila
        ? (await listPublishedDoctors(db, { ...query, ...narrow })).items
        : []
    return closer.length
      ? closer
      : (await listPublishedDoctors(db, query)).items
  }
  const perSpecialty =
    rankMode === "default" ? DOCTORS_PER_SPECIALTY : RANKING_POOL
  const lists = await Promise.all(
    specialties.length
      ? specialties.map(({ slug }) =>
          read({ specialty: slug, limit: perSpecialty }),
        )
      : [read({ limit: rankMode === "default" ? MAX_DOCTORS : RANKING_POOL })],
  )
  const unique = new Map<string, DoctorSummary>()
  for (const doctor of lists.flat()) unique.set(doctor.id, doctor)
  const merged = [...unique.values()]
  const ordered =
    rankMode === "low-fee"
      ? rankByLowestFee(merged)
      : rankMode === "best"
        ? rankByApprovedReviews(merged)
        : merged
  return ordered.slice(0, MAX_DOCTORS)
}

/** A model that finds no problem, name or department has not understood it. */
function topicOf(answer: ModelAnswer | null, problem: string) {
  if (answer?.isEmergency) return "doctor"
  const isEmptyAnswer =
    answer?.topic === "doctor" &&
    !answer.names.length &&
    !answer.specialties.length
  return answer && !isEmptyAnswer ? answer.topic : topicFromWords(problem)
}

/** The text is used for this answer only. It is never stored or logged. */
export async function guidePatient(
  db: Database,
  ai: Ai | undefined,
  { problem }: AssistantQuestion,
): Promise<AssistantGuide> {
  const [specialties, areas] = await Promise.all([
    listSpecialties(db),
    listThakurgaonUpazilas(db),
  ])
  const named = areas.find(({ name }) => namesArea(problem, name))
  const area = ThakurgaonUpazilaSlugSchema.safeParse(named?.slug).data
  const known = new Map(specialties.map((item) => [item.slug, item]))
  const pick = (slugs: string[]) =>
    [...new Set(slugs)].flatMap((slug) => known.get(slug) ?? []).slice(0, 3)
  const byWords = pick(specialtiesFromWords(problem))

  // Danger signs are decided by fixed rules, before any model is asked.
  if (hasEmergencySign(problem))
    return {
      ...EMPTY,
      topic: "doctor",
      isEmergency: true,
      summary:
        "আপনার লেখায় জরুরি লক্ষণ আছে। ডাক্তার খোঁজার আগে এখনই জরুরি চিকিৎসা নিন।",
      specialties: byWords.length ? byWords : pick(["medicine"]),
      steps: EMERGENCY_STEPS,
      source: "rules",
    }

  if (isDental(problem) && !known.has("dentistry"))
    return {
      ...EMPTY,
      topic: "doctor",
      summary:
        "দাঁত বা মাড়ির সমস্যায় দাঁতের ডাক্তার (ডেন্টিস্ট) দেখান। আমাদের তালিকায় এখনো কোনো দাঁতের ডাক্তার নেই। সদর হাসপাতালে ফোন করে জেনে নিন, সেখানে দাঁতের ডাক্তার বসেন কি না।",
      steps: GENERAL_STEPS,
      matches: await findMatches(db, "place", ["২৫০ শয্যা"], undefined),
      source: "rules",
    }

  const answer = await askModel(ai, specialties, problem)
  const source = answer ? "ai" : "rules"
  const topic = topicOf(answer, problem)

  const terms = searchTerms(answer?.names ?? [], problem)
  if (topic !== "doctor") {
    const bloodGroup = topic === "blood" ? bloodGroupFromWords(problem) : null
    const [matches, donors] = await Promise.all([
      findMatches(db, topic, terms, area),
      topic === "blood"
        ? listBloodDonors(db, {
            bloodGroup: bloodGroup ?? undefined,
            upazila: area,
            page: 1,
            limit: 6,
          }).then((list) => list.items)
        : [],
    ])
    const elsewhere =
      named &&
      topic !== "test" &&
      matches.length > 0 &&
      matches.every((item) => item.upazila !== named.name)
    return {
      ...EMPTY,
      topic,
      summary: elsewhere
        ? `${named?.name} উপজেলার কিছু আমাদের তালিকায় নেই, তাই জেলার অন্যগুলো দেখুন। ${SUMMARIES[topic]}`
        : SUMMARIES[topic],
      bloodGroup,
      matches,
      donors,
      source,
    }
  }

  const day = asksAboutToday(problem) ? getBangladeshWeekday() : undefined
  const wantsBest = asksForBestDoctor(problem)
  const wantsLowFee = asksForLowFee(problem)
  const rankMode = wantsLowFee ? "low-fee" : wantsBest ? "best" : "default"
  // Prefer explicit specialty words from the query (e.g. "gaine") so we never
  // leak unrelated departments when a specific specialty was asked for.
  const suggested = byWords.length
    ? byWords
    : answer
      ? pick(answer.specialties)
      : []
  // A name leads to that doctor. A problem or explicit specialty leads to its department.
  if (
    !answer?.isEmergency &&
    !byWords.length &&
    (answer?.names.length || !suggested.length)
  )
    // Latin words of a sentence sound like too many names to be tried here.
    for (const q of day || !/[ঀ-৿]/.test(problem)
      ? (answer?.names ?? [])
      : terms) {
      const { items } = await listPublishedDoctors(db, {
        q,
        limit: MAX_DOCTORS,
      })
      if (items.length)
        return {
          ...EMPTY,
          topic,
          summary: "আপনার লেখার সঙ্গে মেলে এমন ডাক্তার:",
          doctors: items,
          source,
        }
    }

  if (answer?.isEmergency)
    return {
      ...EMPTY,
      topic,
      isEmergency: true,
      summary:
        answer.summary ||
        "দেরি না করে এখনই জরুরি বিভাগে যান বা ৯৯৯ নম্বরে কল করুন।",
      specialties: suggested,
      steps: EMERGENCY_STEPS,
      questionsForDoctor: answer.questionsForDoctor.slice(0, 4),
      doctors: await doctorsFor(db, suggested, { day, upazila: area }),
      source,
    }

  // "Who sits today?" names no problem, so no department is suggested.
  if (suggested.length === 0)
    return {
      ...EMPTY,
      topic,
      summary: day
        ? "আজ যাঁরা বসেন, তাঁদের কয়েকজন। যাওয়ার আগে ফোন করে সময় জেনে নিন।"
        : "শরীরের সমস্যাটি বা বিভাগের নাম লিখুন (যেমন: গাইনি, শিশু, হৃদরোগ, চোখ)। তাহলে শুধু সেই বিভাগের ডাক্তারদের তালিকা দেখাতে পারব।",
      doctors: await doctorsFor(db, [], { day, upazila: area }, rankMode),
      source,
    }

  const doctors = await doctorsFor(
    db,
    suggested,
    { day, upazila: area },
    rankMode,
  )
  const specialtyNames = suggested.map((item) => item.name).join(" বা ")
  const place = named ? `${named.name} উপজেলায়` : "ঠাকুরগাঁওয়ে"
  const byRules = wantsLowFee
    ? buildLowFeeAnswer(doctors, specialtyNames, named?.name)
    : wantsBest
      ? buildBestDoctorAnswer(doctors, specialtyNames, named?.name)
      : `${place} আপনার প্রশ্ন অনুযায়ী ${specialtyNames} বিভাগের ডাক্তারদের তালিকা নিচে দেওয়া হলো।`
  return {
    ...EMPTY,
    topic,
    summary: wantsBest || wantsLowFee ? byRules : answer?.summary || byRules,
    specialties: suggested,
    steps: answer?.steps.length ? answer.steps.slice(0, 5) : GENERAL_STEPS,
    questionsForDoctor: answer
      ? answer.questionsForDoctor.slice(0, 4)
      : GENERAL_QUESTIONS,
    doctors,
    source,
  }
}
