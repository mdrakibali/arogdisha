import { and, eq, isNull } from "drizzle-orm"
import type { NodePgQueryResultHKT } from "drizzle-orm/node-postgres"
import type { PgTransaction } from "drizzle-orm/pg-core"

import {
  ambulanceServices,
  bloodBankServices,
  emergencyContacts,
  facilityServices,
  healthcareFacilities,
  locations,
  upazilas,
} from "./schema"

type SeedTx = PgTransaction<
  NodePgQueryResultHKT,
  Record<string, never>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any
>

export async function seedPhase07SampleFixtures(tx: SeedTx): Promise<void> {
  const upazilaRows = await tx
    .select({ id: upazilas.id, slug: upazilas.slug })
    .from(upazilas)
  const upazilaBySlug = new Map(upazilaRows.map((u) => [u.slug, u.id]))
  const sadarId = upazilaBySlug.get("sadar")
  const pirganjId = upazilaBySlug.get("pirganj")
  const ranisankailId = upazilaBySlug.get("ranisankail")
  if (!sadarId || !pirganjId) return

  const [existingBb] = await tx
    .select({ id: healthcareFacilities.id })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.slug, "thakurgaon-red-crescent-blood-bank"),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)

  if (!existingBb) {
    const [loc] = await tx
      .insert(locations)
      .values({
        upazilaId: sadarId,
        address: "স্টেশন রোড, ঠাকুরগাঁও সদর",
      })
      .returning({ id: locations.id })

    const [bb] = await tx
      .insert(healthcareFacilities)
      .values({
        slug: "thakurgaon-red-crescent-blood-bank",
        facilityType: "blood_bank",
        name: "ঠাকুরগাঁও রেড ক্রিসেন্ট ব্লাড ব্যাংক",
        upazilaId: sadarId,
        locationId: loc?.id ?? null,
        phonePrimary: "01711-224466",
        openingHours: "সকাল ৮:০০ – রাত ১০:০০",
        publicationStatus: "PUBLISHED",
        verificationStatus: "PENDING",
      })
      .returning({ id: healthcareFacilities.id })

    if (bb) {
      await tx
        .insert(facilityServices)
        .values({
          facilityId: bb.id,
          serviceKey: "crossmatching",
          label: "রক্তের গ্রুপ নির্ণয়, স্ক্রিনিং ও ক্রসম্যাচিং",
        })
        .onConflictDoNothing()

      await tx.insert(bloodBankServices).values([
        {
          facilityId: bb.id,
          facilityType: "blood_bank",
          serviceName: "ব্লাড স্ক্রিনিং ও গ্রুপিং",
          serviceFeeBdt: "600.00",
        },
        {
          facilityId: bb.id,
          facilityType: "blood_bank",
          serviceName: "ক্রসম্যাচিং ও ব্যাগ প্রসেসিং ফি",
          serviceFeeBdt: "400.00",
        },
      ])
    }
  }

  const pharmacySeeds = [
    {
      slug: "sadar-model-pharmacy",
      name: "সদর মডেল ফার্মেসি",
      upazilaId: sadarId,
      address: "হাসপাতাল মোড়, ঠাকুরগাঁও সদর",
      phonePrimary: "01713-334455",
      openingHours: "সকাল ৭:০০ – রাত ১১:৩০",
    },
    {
      slug: "pirganj-janata-pharmacy",
      name: "পীরগঞ্জ জনতা ফার্মেসি",
      upazilaId: pirganjId,
      address: "পীরগঞ্জ বাজার রোড, পীরগঞ্জ",
      phonePrimary: "01714-556677",
      openingHours: "সকাল ৮:০০ – রাত ১০:৩০",
    },
  ]

  for (const phSeed of pharmacySeeds) {
    const [existingPh] = await tx
      .select({ id: healthcareFacilities.id })
      .from(healthcareFacilities)
      .where(
        and(
          eq(healthcareFacilities.slug, phSeed.slug),
          isNull(healthcareFacilities.deletedAt),
        ),
      )
      .limit(1)

    if (existingPh) continue

    const [loc] = await tx
      .insert(locations)
      .values({ upazilaId: phSeed.upazilaId, address: phSeed.address })
      .returning({ id: locations.id })

    const [ph] = await tx
      .insert(healthcareFacilities)
      .values({
        slug: phSeed.slug,
        facilityType: "pharmacy",
        name: phSeed.name,
        upazilaId: phSeed.upazilaId,
        locationId: loc?.id ?? null,
        phonePrimary: phSeed.phonePrimary,
        openingHours: phSeed.openingHours,
        publicationStatus: "PUBLISHED",
        verificationStatus: "PENDING",
      })
      .returning({ id: healthcareFacilities.id })

    if (ph) {
      await tx
        .insert(facilityServices)
        .values({
          facilityId: ph.id,
          serviceKey: "otc_counseling",
          label: "প্রেসক্রিপশন ও ওষুধ সংক্রান্ত তথ্য",
        })
        .onConflictDoNothing()
    }
  }

  const ambulanceSeeds = [
    {
      slug: "thakurgaon-sadar-ambulance-service",
      name: "ঠাকুরগাঁও সদর অ্যাম্বুলেন্স সার্ভিস",
      upazilaId: sadarId,
      phonePrimary: "01716-778899",
      vehicleType: "নন-এসি অ্যাম্বুলেন্স",
      coverageArea: "ঠাকুরগাঁও জেলা, দিনাজপুর ও রংপুর",
      publishedFareBdt: "1500.00",
    },
    {
      slug: "pirganj-emergency-ambulance",
      name: "পীরগঞ্জ জরুরি অ্যাম্বুলেন্স সেবা",
      upazilaId: pirganjId,
      phonePrimary: "01719-889900",
      vehicleType: "এসি অ্যাম্বুলেন্স",
      coverageArea: "পীরগঞ্জ, ঠাকুরগাঁও সদর ও দিনাজপুর",
      publishedFareBdt: "2000.00",
    },
    ...(ranisankailId
      ? [
          {
            slug: "ranisankail-ambulance-service",
            name: "রাণীশংকৈল অ্যাম্বুলেন্স সেবা",
            upazilaId: ranisankailId,
            phonePrimary: "01720-112233",
            vehicleType: "নন-এসি অ্যাম্বুলেন্স",
            coverageArea: "রাণীশংকৈল ও ঠাকুরগাঁও সদর",
            publishedFareBdt: "1600.00",
          },
        ]
      : []),
  ]

  for (const amb of ambulanceSeeds) {
    const [existingAmb] = await tx
      .select({ id: ambulanceServices.id })
      .from(ambulanceServices)
      .where(
        and(
          eq(ambulanceServices.slug, amb.slug),
          isNull(ambulanceServices.deletedAt),
        ),
      )
      .limit(1)

    if (existingAmb) continue

    await tx.insert(ambulanceServices).values({
      ...amb,
      publicationStatus: "PUBLISHED",
      verificationStatus: "PENDING",
    })
  }

  await tx
    .insert(emergencyContacts)
    .values([
      {
        upazilaId: sadarId,
        title: "ঠাকুরগাঁও ফায়ার সার্ভিস ও সিভিল ডিফেন্স",
        phone: "01730-002460",
        category: "fire_service",
        is247: true,
      },
      {
        upazilaId: sadarId,
        title: "ঠাকুরগাঁও সদর থানা",
        phone: "01320-136545",
        category: "police",
        is247: true,
      },
      {
        upazilaId: pirganjId,
        title: "পীরগঞ্জ ফায়ার সার্ভিস স্টেশন",
        phone: "01730-002461",
        category: "fire_service",
        is247: true,
      },
    ])
    .onConflictDoNothing()
}
