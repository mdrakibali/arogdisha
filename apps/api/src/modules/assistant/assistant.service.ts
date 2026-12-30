import type {
  AssistantGuide,
  AssistantQuestion,
  DoctorSummary,
} from "@arogdisha/contracts"

import type { Database } from "../../db"
import { listPublishedDoctors } from "../doctors/doctors.service"
import { listSpecialties } from "../specialties/specialties.service"
import { askModel } from "./assistant-model"
import {
  EMERGENCY_STEPS,
  GENERAL_STEPS,
  hasEmergencySign,
  specialtiesFromWords,
} from "./triage-rules"

const PATIENTS = {
  adult: "",
  child: "রোগী একটি শিশু। ",
  pregnant: "রোগী গর্ভবতী। ",
  elderly: "রোগী একজন বয়স্ক মানুষ। ",
}
const DOCTORS_PER_SPECIALTY = 3

const GENERAL_QUESTIONS = [
  "সমস্যাটি কেন হচ্ছে বলে মনে করছেন?",
  "কোন কোন পরীক্ষা সত্যিই দরকার?",
  "কী দেখলে দেরি না করে আবার আসব?",
]

async function doctorsFor(db: Database, slugs: string[]) {
  const lists = await Promise.all(
    slugs.map((specialty) =>
      listPublishedDoctors(db, { specialty, limit: DOCTORS_PER_SPECIALTY }),
    ),
  )
  const unique = new Map<string, DoctorSummary>()
  for (const doctor of lists.flatMap((list) => list.items))
    unique.set(doctor.id, doctor)
  return [...unique.values()].slice(0, 6)
}

/** The question is used for this answer only. It is never stored or logged. */
export async function guidePatient(
  db: Database,
  ai: Ai | undefined,
  { problem, patient = "adult" }: AssistantQuestion,
): Promise<AssistantGuide> {
  const specialties = await listSpecialties(db)
  const known = new Map(specialties.map((item) => [item.slug, item]))
  const pick = (slugs: string[]) =>
    slugs.flatMap((slug) => known.get(slug) ?? []).slice(0, 3)
  const byWords = pick(specialtiesFromWords(problem, patient === "child"))

  // Danger signs are decided by fixed rules, before any model is asked.
  if (hasEmergencySign(problem))
    return {
      isEmergency: true,
      summary:
        "আপনার লেখায় জরুরি লক্ষণ আছে। ডাক্তার খোঁজার আগে এখনই জরুরি চিকিৎসা নিন।",
      specialties: byWords,
      steps: EMERGENCY_STEPS,
      questionsForDoctor: [],
      doctors: [],
      source: "rules",
    }

  const answer = await askModel(ai, specialties, PATIENTS[patient] + problem)
  const suggested = pick([...new Set(answer?.specialties ?? [])])
  if (!answer || suggested.length === 0)
    return {
      isEmergency: false,
      summary: `আপনার বর্ণনা অনুযায়ী প্রথমে ${byWords.map((item) => item.name).join(" বা ")} বিভাগের ডাক্তার দেখানো ভালো।`,
      specialties: byWords,
      steps: GENERAL_STEPS,
      questionsForDoctor: GENERAL_QUESTIONS,
      doctors: await doctorsFor(
        db,
        byWords.map((item) => item.slug),
      ),
      source: "rules",
    }

  const steps = answer.isEmergency ? EMERGENCY_STEPS : answer.steps.slice(0, 5)
  return {
    isEmergency: answer.isEmergency,
    summary: answer.summary,
    specialties: suggested,
    steps: steps.length > 0 ? steps : GENERAL_STEPS,
    questionsForDoctor: answer.questionsForDoctor.slice(0, 4),
    doctors: await doctorsFor(
      db,
      suggested.map((item) => item.slug),
    ),
    source: "ai",
  }
}
