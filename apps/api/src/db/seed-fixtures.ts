import { and, eq, inArray, isNull } from "drizzle-orm"
import type { NodePgQueryResultHKT } from "drizzle-orm/node-postgres"
import type { PgTransaction } from "drizzle-orm/pg-core"

import {
  doctorChamberSlots,
  doctorChambers,
  doctorSpecialties,
  doctors,
  facilityServices,
  healthcareFacilities,
  hospitalDepartments,
  hospitalFees,
  informationSources,
  locations,
  medicalTests,
  specialties,
  testPriceHistory,
  testPrices,
  upazilas,
} from "./schema"

type SeedTx = PgTransaction<
  NodePgQueryResultHKT,
  Record<string, never>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any
>

interface FacilitySeedInput {
  slug: string
  facilityType: "hospital" | "clinic_diagnostic"
  name: string
  upazilaSlug: string
  address: string
  phonePrimary: string
  overview: string
  openingHours: string
}

interface DoctorSeedInput {
  slug: string
  fullName: string
  degrees: string
  workplace: string
  specialtySlugs: string[]
  chambers: Array<{
    facilitySlug: string | null
    chamberName: string
    upazilaSlug: string
    serialPhone: string | null
    visitFeeBdt: string | null
    isPrimary: boolean
    slots: Array<{
      weekday: "SAT" | "SUN" | "MON" | "TUE" | "WED" | "THU" | "FRI"
      startTimeDhaka: string
      endTimeDhaka: string
    }>
  }>
}

const FACILITIES: FacilitySeedInput[] = [
  {
    slug: "thakurgaon-250-bed-general-hospital",
    facilityType: "hospital",
    name: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল",
    upazilaSlug: "sadar",
    address: "হাসপাতাল মোড়, ঠাকুরগাঁও সদর",
    phonePrimary: "01730-324777",
    overview:
      "ঠাকুরগাঁও জেলার প্রধান সরকারি জেনারেল হাসপাতাল; ২৪ ঘণ্টা জরুরি সেবা ও বহির্বিভাগ চালু থাকে।",
    openingHours: "২৪ ঘণ্টা জরুরি বিভাগ খোলা",
  },
  {
    slug: "pirganj-upazila-health-complex",
    facilityType: "hospital",
    name: "পীরগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স",
    upazilaSlug: "pirganj",
    address: "হাসপাতাল রোড, পীরগঞ্জ, ঠাকুরগাঁও",
    phonePrimary: "01730-324778",
    overview:
      "পীরগঞ্জ উপজেলার সরকারি স্বাস্থ্য কমপ্লেক্স; বহির্বিভাগ, জরুরি সেবা ও মাতৃস্বাস্থ্য সেবা প্রদান করে।",
    openingHours: "২৪ ঘণ্টা জরুরি বিভাগ খোলা",
  },
  {
    slug: "popular-diagnostic-thakurgaon",
    facilityType: "clinic_diagnostic",
    name: "পপুলার ডায়াগনস্টিক সেন্টার, ঠাকুরগাঁও",
    upazilaSlug: "sadar",
    address: "বঙ্গবন্ধু সড়ক, চৌরাস্তা, ঠাকুরগাঁও সদর",
    phonePrimary: "01712-450110",
    overview: "ঠাকুরগাঁও সদরে অবস্থিত ডায়াগনস্টিক ও বিশেষজ্ঞ চিকিৎসক চেম্বার কেন্দ্র।",
    openingHours: "সকাল ৮:০০ – রাত ১০:০০",
  },
  {
    slug: "sadar-modern-diagnostic-center",
    facilityType: "clinic_diagnostic",
    name: "সদর মডার্ন ডায়াগনস্টিক সেন্টার",
    upazilaSlug: "sadar",
    address: "কালীবাড়ি রোড, ঠাকুরগাঁও সদর",
    phonePrimary: "01715-610220",
    overview:
      "রক্ত, এক্স-রে, ইসিজি ও আল্ট্রাসনোগ্রাম পরীক্ষা এবং সন্ধ্যাকালীন চিকিৎসক চেম্বার।",
    openingHours: "সকাল ৮:০০ – রাত ৯:৩০",
  },
  {
    slug: "pirganj-square-diagnostic",
    facilityType: "clinic_diagnostic",
    name: "পীরগঞ্জ স্কয়ার ডায়াগনস্টিক সেন্টার",
    upazilaSlug: "pirganj",
    address: "পীরগঞ্জ বাজার রোড, পীরগঞ্জ, ঠাকুরগাঁও",
    phonePrimary: "01718-720330",
    overview:
      "পীরগঞ্জ উপজেলায় প্যাথলজি ও ইমেজিং পরীক্ষা এবং বিশেষজ্ঞ ডাক্তারের চেম্বার।",
    openingHours: "সকাল ৮:৩০ – রাত ৯:০০",
  },
]

const DOCTORS: DoctorSeedInput[] = [
  {
    slug: "dr-mahbubur-rahman",
    fullName: "ডা. মাহবুবুর রহমান",
    degrees: "এমবিবিএস, এফসিপিএস (মেডিসিন)",
    workplace: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল",
    specialtySlugs: ["medicine", "cardiology"],
    chambers: [
      {
        facilitySlug: "popular-diagnostic-thakurgaon",
        chamberName: "পপুলার ডায়াগনস্টিক চেম্বার, সদর",
        upazilaSlug: "sadar",
        serialPhone: "01712-450111",
        visitFeeBdt: "500.00",
        isPrimary: true,
        slots: [
          {
            weekday: "SAT",
            startTimeDhaka: "16:00:00",
            endTimeDhaka: "20:00:00",
          },
          {
            weekday: "MON",
            startTimeDhaka: "16:00:00",
            endTimeDhaka: "20:00:00",
          },
          {
            weekday: "WED",
            startTimeDhaka: "16:00:00",
            endTimeDhaka: "20:00:00",
          },
        ],
      },
      {
        facilitySlug: "pirganj-square-diagnostic",
        chamberName: "পীরগঞ্জ স্কয়ার চেম্বার",
        upazilaSlug: "pirganj",
        serialPhone: "01718-720331",
        visitFeeBdt: "500.00",
        isPrimary: false,
        slots: [
          {
            weekday: "FRI",
            startTimeDhaka: "10:00:00",
            endTimeDhaka: "14:00:00",
          },
        ],
      },
    ],
  },
  {
    slug: "dr-farhana-akter",
    fullName: "ডা. ফারহানা আক্তার",
    degrees: "এমবিবিএস, ডিজিও, এমএস (গাইনি ও প্রসূতি)",
    workplace: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল",
    specialtySlugs: ["gynecology"],
    chambers: [
      {
        facilitySlug: "sadar-modern-diagnostic-center",
        chamberName: "সদর মডার্ন ডায়াগনস্টিক চেম্বার",
        upazilaSlug: "sadar",
        serialPhone: "01715-610221",
        visitFeeBdt: "500.00",
        isPrimary: true,
        slots: [
          {
            weekday: "SUN",
            startTimeDhaka: "16:30:00",
            endTimeDhaka: "20:30:00",
          },
          {
            weekday: "TUE",
            startTimeDhaka: "16:30:00",
            endTimeDhaka: "20:30:00",
          },
          {
            weekday: "THU",
            startTimeDhaka: "16:30:00",
            endTimeDhaka: "20:30:00",
          },
        ],
      },
    ],
  },
  {
    slug: "dr-tariqul-islam",
    fullName: "ডা. তারিকুল ইসলাম",
    degrees: "এমবিবিএস, ডিসিএইচ (শিশু রোগ)",
    workplace: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল",
    specialtySlugs: ["pediatrics"],
    chambers: [
      {
        facilitySlug: "popular-diagnostic-thakurgaon",
        chamberName: "পপুলার শিশু স্বাস্থ্য চেম্বার",
        upazilaSlug: "sadar",
        serialPhone: "01712-450112",
        visitFeeBdt: "400.00",
        isPrimary: true,
        slots: [
          {
            weekday: "SAT",
            startTimeDhaka: "17:00:00",
            endTimeDhaka: "21:00:00",
          },
          {
            weekday: "TUE",
            startTimeDhaka: "17:00:00",
            endTimeDhaka: "21:00:00",
          },
        ],
      },
    ],
  },
  {
    slug: "dr-naznin-sultana",
    fullName: "ডা. নাজনীন সুলতানা",
    degrees: "এমবিবিএস, এমডি (কার্ডিওলজি)",
    workplace: "পীরগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স",
    specialtySlugs: ["cardiology", "medicine"],
    chambers: [
      {
        facilitySlug: "pirganj-square-diagnostic",
        chamberName: "পীরগঞ্জ হৃদরোগ ও মেডিসিন চেম্বার",
        upazilaSlug: "pirganj",
        serialPhone: "01718-720332",
        visitFeeBdt: "450.00",
        isPrimary: true,
        slots: [
          {
            weekday: "SUN",
            startTimeDhaka: "15:30:00",
            endTimeDhaka: "19:30:00",
          },
          {
            weekday: "WED",
            startTimeDhaka: "15:30:00",
            endTimeDhaka: "19:30:00",
          },
        ],
      },
    ],
  },
]

export async function seedPhase06SampleFixtures(tx: SeedTx): Promise<void> {
  const upazilaRows = await tx
    .select({ id: upazilas.id, slug: upazilas.slug })
    .from(upazilas)
  const upazilaBySlug = new Map(upazilaRows.map((u) => [u.slug, u.id]))
  if (upazilaBySlug.size === 0) return

  const [source] = await tx
    .insert(informationSources)
    .values({
      sourceType: "PROVIDER_RATE_CARD",
      name: "প্রতিষ্ঠান প্রকাশিত তালিকা ও স্থানীয় তথ্য সংগ্রহ",
      sourceUrl: null,
    })
    .onConflictDoNothing()
    .returning({ id: informationSources.id })

  const facilityIdBySlug = new Map<string, string>()

  for (const item of FACILITIES) {
    const upazilaId = upazilaBySlug.get(item.upazilaSlug)
    if (!upazilaId) continue

    const [existing] = await tx
      .select({ id: healthcareFacilities.id })
      .from(healthcareFacilities)
      .where(
        and(
          eq(healthcareFacilities.slug, item.slug),
          isNull(healthcareFacilities.deletedAt),
        ),
      )
      .limit(1)

    let facilityId = existing?.id
    if (!facilityId) {
      const [loc] = await tx
        .insert(locations)
        .values({ upazilaId, address: item.address })
        .returning({ id: locations.id })

      const [created] = await tx
        .insert(healthcareFacilities)
        .values({
          slug: item.slug,
          facilityType: item.facilityType,
          name: item.name,
          upazilaId,
          locationId: loc?.id ?? null,
          phonePrimary: item.phonePrimary,
          overview: item.overview,
          openingHours: item.openingHours,
          publicationStatus: "PUBLISHED",
          verificationStatus: "PENDING",
          sourceId: source?.id ?? null,
        })
        .returning({ id: healthcareFacilities.id })

      facilityId = created?.id
    }

    if (facilityId) {
      facilityIdBySlug.set(item.slug, facilityId)
    }
  }

  const sadarHospitalId = facilityIdBySlug.get(
    "thakurgaon-250-bed-general-hospital",
  )
  if (sadarHospitalId) {
    await tx
      .insert(hospitalDepartments)
      .values([
        {
          facilityId: sadarHospitalId,
          name: "মেডিসিন বহির্বিভাগ",
          floorOrBuilding: "দ্বিতীয় তলা, বহির্বিভাগ ভবন",
          opdHours: "শনি–বৃহস্পতি সকাল ৮:০০ – দুপুর ২:৩০",
        },
        {
          facilityId: sadarHospitalId,
          name: "গাইনি ও প্রসূতি বিভাগ",
          floorOrBuilding: "তৃতীয় তলা, নতুন ভবন",
          opdHours: "শনি–বৃহস্পতি সকাল ৮:০০ – দুপুর ২:৩০",
        },
        {
          facilityId: sadarHospitalId,
          name: "শিশু ও নবজাতক বিভাগ",
          floorOrBuilding: "দ্বিতীয় তলা, নতুন ভবন",
          opdHours: "শনি–বৃহস্পতি সকাল ৮:০০ – দুপুর ২:৩০",
        },
      ])
      .onConflictDoNothing()

    await tx
      .insert(hospitalFees)
      .values([
        {
          facilityId: sadarHospitalId,
          serviceName: "বহির্বিভাগ টিকিট",
          feeBdt: "10.00",
          counterLocation: "বহির্বিভাগ টিকিট কাউন্টার",
        },
        {
          facilityId: sadarHospitalId,
          serviceName: "জরুরি বিভাগ টিকিট",
          feeBdt: "10.00",
          counterLocation: "জরুরি বিভাগ কাউন্টার",
        },
      ])
      .onConflictDoNothing()

    await tx
      .insert(facilityServices)
      .values([
        {
          facilityId: sadarHospitalId,
          serviceKey: "emergency",
          label: "২৪ ঘণ্টা জরুরি বিভাগ",
        },
        {
          facilityId: sadarHospitalId,
          serviceKey: "pathology",
          label: "সরকারি প্যাথলজি ল্যাব",
        },
      ])
      .onConflictDoNothing()
  }

  const specialtyRows = await tx
    .select({ id: specialties.id, slug: specialties.slug })
    .from(specialties)
  const specialtyBySlug = new Map(specialtyRows.map((s) => [s.slug, s.id]))

  for (const docInput of DOCTORS) {
    const [existingDoc] = await tx
      .select({ id: doctors.id })
      .from(doctors)
      .where(and(eq(doctors.slug, docInput.slug), isNull(doctors.deletedAt)))
      .limit(1)

    if (existingDoc) continue

    const [doc] = await tx
      .insert(doctors)
      .values({
        slug: docInput.slug,
        fullName: docInput.fullName,
        degrees: docInput.degrees,
        workplace: docInput.workplace,
        publicationStatus: "PUBLISHED",
        verificationStatus: "PENDING",
      })
      .returning({ id: doctors.id })

    if (!doc) continue

    for (const specSlug of docInput.specialtySlugs) {
      const specId = specialtyBySlug.get(specSlug)
      if (!specId) continue
      await tx
        .insert(doctorSpecialties)
        .values({ doctorId: doc.id, specialtyId: specId })
        .onConflictDoNothing()
    }

    for (const chInput of docInput.chambers) {
      const upazilaId = upazilaBySlug.get(chInput.upazilaSlug)
      if (!upazilaId) continue

      const [ch] = await tx
        .insert(doctorChambers)
        .values({
          doctorId: doc.id,
          facilityId: chInput.facilitySlug
            ? (facilityIdBySlug.get(chInput.facilitySlug) ?? null)
            : null,
          chamberName: chInput.chamberName,
          upazilaId,
          serialPhone: chInput.serialPhone,
          visitFeeBdt: chInput.visitFeeBdt,
          isPrimary: chInput.isPrimary,
          isActive: true,
        })
        .returning({ id: doctorChambers.id })

      if (ch && chInput.slots.length > 0) {
        await tx.insert(doctorChamberSlots).values(
          chInput.slots.map((slot) => ({
            chamberId: ch.id,
            weekday: slot.weekday,
            startTimeDhaka: slot.startTimeDhaka,
            endTimeDhaka: slot.endTimeDhaka,
            isActive: true,
          })),
        )
      }
    }
  }

  const popularId = facilityIdBySlug.get("popular-diagnostic-thakurgaon")
  const modernId = facilityIdBySlug.get("sadar-modern-diagnostic-center")
  const testRows = await tx
    .select({ id: medicalTests.id, slug: medicalTests.slug })
    .from(medicalTests)
    .where(
      inArray(medicalTests.slug, [
        "cbc",
        "ecg",
        "rbs",
        "chest-xray",
        "usg-whole-abdomen",
      ]),
    )
  const testBySlug = new Map(testRows.map((t) => [t.slug, t.id]))

  const priceSeeds: Array<{
    facilityId: string | undefined
    testSlug: string
    priceBdt: string
    previousPriceBdt?: string
  }> = [
    {
      facilityId: popularId,
      testSlug: "cbc",
      priceBdt: "450.00",
      previousPriceBdt: "400.00",
    },
    { facilityId: popularId, testSlug: "ecg", priceBdt: "300.00" },
    { facilityId: popularId, testSlug: "rbs", priceBdt: "150.00" },
    { facilityId: popularId, testSlug: "chest-xray", priceBdt: "500.00" },
    {
      facilityId: popularId,
      testSlug: "usg-whole-abdomen",
      priceBdt: "1000.00",
    },
    { facilityId: modernId, testSlug: "cbc", priceBdt: "400.00" },
    { facilityId: modernId, testSlug: "ecg", priceBdt: "250.00" },
    { facilityId: modernId, testSlug: "rbs", priceBdt: "120.00" },
  ]

  for (const ps of priceSeeds) {
    const testId = testBySlug.get(ps.testSlug)
    if (!ps.facilityId || !testId) continue

    const [tp] = await tx
      .insert(testPrices)
      .values({
        facilityId: ps.facilityId,
        facilityType: "clinic_diagnostic",
        testId,
        priceBdt: ps.priceBdt,
        unit: "প্রতি টেস্ট",
        verificationStatus: "PENDING",
        sourceId: source?.id ?? null,
      })
      .onConflictDoNothing()
      .returning({ id: testPrices.id })

    if (tp && ps.previousPriceBdt) {
      await tx.insert(testPriceHistory).values({
        testPriceId: tp.id,
        previousPriceBdt: ps.previousPriceBdt,
        newPriceBdt: ps.priceBdt,
        sourceId: source?.id ?? null,
      })
    }
  }
}
