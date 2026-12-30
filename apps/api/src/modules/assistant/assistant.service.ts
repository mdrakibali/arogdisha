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
  const lists = await Promise.all(
    specialties.length
      ? specialties.map(({ slug }) =>
          read({ specialty: slug, limit: DOCTORS_PER_SPECIALTY }),
        )
      : [read({ limit: MAX_DOCTORS })],
  )
  const unique = new Map<string, DoctorSummary>()
  for (const doctor of lists.flat()) unique.set(doctor.id, doctor)
  return [...unique.values()].slice(0, MAX_DOCTORS)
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
  const suggested = answer ? pick(answer.specialties) : byWords
  // A name leads to that doctor. A problem leads to a department.
  if (!answer?.isEmergency && (answer?.names.length || !suggested.length))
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
        : "শরীরের সমস্যাটি লিখলে কোন বিভাগের ডাক্তার দেখাবেন, বলতে পারব। আপাতত কয়েকজন ডাক্তার দেখুন।",
      doctors: await doctorsFor(db, [], { day, upazila: area }),
      source,
    }

  const byRules = `আপনার লেখা অনুযায়ী প্রথমে ${suggested.map((item) => item.name).join(" বা ")} বিভাগের ডাক্তার দেখানো ভালো।`
  return {
    ...EMPTY,
    topic,
    summary: answer?.summary || byRules,
    specialties: suggested,
    steps: answer?.steps.length ? answer.steps.slice(0, 5) : GENERAL_STEPS,
    questionsForDoctor: answer
      ? answer.questionsForDoctor.slice(0, 4)
      : GENERAL_QUESTIONS,
    doctors: await doctorsFor(db, suggested, { day, upazila: area }),
    source,
  }
}
