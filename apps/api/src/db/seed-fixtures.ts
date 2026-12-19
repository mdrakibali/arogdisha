import { and, eq, isNull } from "drizzle-orm"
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

export async function seedPhase06SampleFixtures(tx: SeedTx): Promise<void> {
  const [sadar] = await tx
    .select({ id: upazilas.id })
    .from(upazilas)
    .where(eq(upazilas.slug, "sadar"))
    .limit(1)
  const [pirganj] = await tx
    .select({ id: upazilas.id })
    .from(upazilas)
    .where(eq(upazilas.slug, "pirganj"))
    .limit(1)
  if (!sadar || !pirganj) return

  const [source] = await tx
    .insert(informationSources)
    .values({
      sourceType: "PROVIDER_RATE_CARD",
      name: "নমুনা উন্নয়ন ফিক্সচার উৎস",
      sourceUrl: null,
    })
    .onConflictDoNothing()
    .returning({ id: informationSources.id })

  const existingHospital = await tx
    .select({ id: healthcareFacilities.id })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.slug, "sample-hospital-sadar"),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)

  let hospitalId = existingHospital[0]?.id
  if (!hospitalId) {
    const [loc] = await tx
      .insert(locations)
      .values({
        upazilaId: sadar.id,
        address: "হাসপাতাল মোড়, ঠাকুরগাঁও সদর (নমুনা)",
      })
      .returning({ id: locations.id })

    const [created] = await tx
      .insert(healthcareFacilities)
      .values({
        slug: "sample-hospital-sadar",
        facilityType: "hospital",
        name: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল (নমুনা)",
        upazilaId: sadar.id,
        locationId: loc?.id ?? null,
        phonePrimary: "01700-000000",
        overview: "উন্নয়ন পরীক্ষার জন্য নমুনা হাসপাতাল প্রোফাইল।",
        openingHours: "২৪ ঘণ্টা জরুরি বিভাগ খোলা",
        publicationStatus: "PUBLISHED",
        verificationStatus: "PENDING",
        sourceId: source?.id ?? null,
      })
      .returning({ id: healthcareFacilities.id })

    hospitalId = created?.id
  }

  if (hospitalId) {
    await tx
      .insert(hospitalDepartments)
      .values({
        facilityId: hospitalId,
        name: "মেডিসিন বিভাগ (নমুনা)",
        floorOrBuilding: "দ্বিতীয় তলা",
        opdHours: "শনি–বৃহস্পতি সকাল ৮:০০ – দুপুর ২:৩০",
      })
      .onConflictDoNothing()

    await tx
      .insert(hospitalFees)
      .values({
        facilityId: hospitalId,
        serviceName: "বহির্বিভাগ টিকিট (নমুনা)",
        feeBdt: "10.00",
        counterLocation: "বহির্বিভাগ কাউন্টার",
      })
      .onConflictDoNothing()

    await tx
      .insert(facilityServices)
      .values({
        facilityId: hospitalId,
        serviceKey: "emergency",
        label: "জরুরি বিভাগ (নমুনা)",
      })
      .onConflictDoNothing()
  }

  const existingClinic = await tx
    .select({ id: healthcareFacilities.id })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.slug, "sample-diagnostic-sadar"),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)

  let clinicId = existingClinic[0]?.id
  if (!clinicId) {
    const [loc] = await tx
      .insert(locations)
      .values({
        upazilaId: sadar.id,
        address: "বঙ্গবন্ধু সড়ক, ঠাকুরগাঁও সদর (নমুনা)",
      })
      .returning({ id: locations.id })

    const [created] = await tx
      .insert(healthcareFacilities)
      .values({
        slug: "sample-diagnostic-sadar",
        facilityType: "clinic_diagnostic",
        name: "নমুনা ডায়াগনস্টিক সেন্টার, সদর",
        upazilaId: sadar.id,
        locationId: loc?.id ?? null,
        phonePrimary: "01700-000001",
        openingHours: "সকাল ৮:০০ – রাত ১০:০০",
        publicationStatus: "PUBLISHED",
        verificationStatus: "PENDING",
        sourceId: source?.id ?? null,
      })
      .returning({ id: healthcareFacilities.id })

    clinicId = created?.id
  }

  const existingDraft = await tx
    .select({ id: healthcareFacilities.id })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.slug, "sample-draft-clinic"),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)

  if (existingDraft.length === 0) {
    await tx.insert(healthcareFacilities).values({
      slug: "sample-draft-clinic",
      facilityType: "clinic_diagnostic",
      name: "খসড়া ডায়াগনস্টিক (অপ্রকাশিত নমুনা)",
      upazilaId: pirganj.id,
      publicationStatus: "DRAFT",
      verificationStatus: "PENDING",
    })
  }

  const existingDoc = await tx
    .select({ id: doctors.id })
    .from(doctors)
    .where(and(eq(doctors.slug, "sample-doctor-1"), isNull(doctors.deletedAt)))
    .limit(1)

  if (existingDoc.length === 0) {
    const [doc] = await tx
      .insert(doctors)
      .values({
        slug: "sample-doctor-1",
        fullName: "ডা. নমুনা চিকিৎসক (টেস্ট ফিক্সচার)",
        degrees: "এমবিবিএস, এফসিপিএস (মেডিসিন)",
        workplace: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল (নমুনা)",
        publicationStatus: "PUBLISHED",
        verificationStatus: "PENDING",
      })
      .returning({ id: doctors.id })

    const specRows = await tx
      .select({ id: specialties.id })
      .from(specialties)
      .limit(2)
    if (doc) {
      for (const spec of specRows) {
        await tx
          .insert(doctorSpecialties)
          .values({ doctorId: doc.id, specialtyId: spec.id })
          .onConflictDoNothing()
      }

      const [ch1] = await tx
        .insert(doctorChambers)
        .values({
          doctorId: doc.id,
          facilityId: clinicId ?? null,
          chamberName: "নমুনা ডায়াগনস্টিক চেম্বার",
          upazilaId: sadar.id,
          serialPhone: "01700-000002",
          visitFeeBdt: "500.00",
          isPrimary: true,
          isActive: true,
        })
        .returning({ id: doctorChambers.id })

      await tx.insert(doctorChambers).values({
        doctorId: doc.id,
        facilityId: null,
        chamberName: "পীরগঞ্জ নমুনা চেম্বার",
        upazilaId: pirganj.id,
        visitFeeBdt: null,
        isPrimary: false,
        isActive: true,
      })

      if (ch1) {
        await tx.insert(doctorChamberSlots).values([
          {
            chamberId: ch1.id,
            weekday: "SAT",
            startTimeDhaka: "16:00:00",
            endTimeDhaka: "20:00:00",
            isActive: true,
          },
          {
            chamberId: ch1.id,
            weekday: "TUE",
            startTimeDhaka: "16:00:00",
            endTimeDhaka: "20:00:00",
            isActive: true,
          },
        ])
      }
    }
  }

  if (clinicId) {
    const [cbc] = await tx
      .select({ id: medicalTests.id })
      .from(medicalTests)
      .where(eq(medicalTests.slug, "cbc"))
      .limit(1)
    const [ecg] = await tx
      .select({ id: medicalTests.id })
      .from(medicalTests)
      .where(eq(medicalTests.slug, "ecg"))
      .limit(1)

    if (cbc) {
      const [tp] = await tx
        .insert(testPrices)
        .values({
          facilityId: clinicId,
          facilityType: "clinic_diagnostic",
          testId: cbc.id,
          priceBdt: "450.00",
          unit: "প্রতি টেস্ট",
          verificationStatus: "PENDING",
          sourceId: source?.id ?? null,
        })
        .onConflictDoNothing()
        .returning({ id: testPrices.id })

      if (tp) {
        await tx.insert(testPriceHistory).values({
          testPriceId: tp.id,
          previousPriceBdt: "400.00",
          newPriceBdt: "450.00",
          sourceId: source?.id ?? null,
        })
      }
    }

    if (ecg) {
      await tx
        .insert(testPrices)
        .values({
          facilityId: clinicId,
          facilityType: "clinic_diagnostic",
          testId: ecg.id,
          priceBdt: null,
          unit: "প্রতি টেস্ট",
          verificationStatus: "PENDING",
          sourceId: source?.id ?? null,
        })
        .onConflictDoNothing()
    }
  }
}
