import type { AdminVerificationInputSchema } from "@arogdisha/contracts"
import type { z } from "zod"

type EntityType = z.output<typeof AdminVerificationInputSchema>["entityType"]

const source = { id: "source", label: "তথ্যসূত্র নিজে খুলে মিলিয়ে দেখেছি" }
const phone = { id: "contact", label: "ফোন নম্বরে কল করে নিশ্চিত হয়েছি" }
const amount = [
  { id: "identity", label: "প্রতিষ্ঠান ও সেবার নাম ঠিক আছে" },
  { id: "amount", label: "টাকার অঙ্ক উৎসের সঙ্গে মিলেছে" },
  source,
]

const checks: Record<EntityType, readonly { id: string; label: string }[]> = {
  doctor: [
    { id: "identity", label: "নাম, ডিগ্রি ও বিশেষজ্ঞতা মিলেছে" },
    { id: "registration", label: "বিএমডিসি নিবন্ধন দেওয়া থাকলে তা মিলেছে" },
    source,
  ],
  doctor_chamber: [
    { id: "place", label: "চেম্বারের ঠিকানা ঠিক আছে" },
    { id: "schedule", label: "বসার দিন, সময় ও ফি মিলেছে" },
    phone,
    source,
  ],
  facility: [
    { id: "identity", label: "প্রতিষ্ঠানের নাম ও ঠিকানা মিলেছে" },
    phone,
    { id: "license", label: "নিবন্ধন বা লাইসেন্স নম্বর থাকলে তা মিলেছে" },
    source,
  ],
  ambulance: [
    { id: "identity", label: "সেবার নাম ও এলাকা মিলেছে" },
    phone,
    source,
  ],
  emergency_contact: [
    { id: "identity", label: "দপ্তরের নাম ও এলাকা মিলেছে" },
    phone,
    source,
  ],
  test_price: amount,
  hospital_fee: amount,
  blood_bank_service: amount,
}

export const verificationChecks = (entityType: EntityType) => checks[entityType]
