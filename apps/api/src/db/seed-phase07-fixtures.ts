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

  const existingBb = await tx
    .select({ id: healthcareFacilities.id })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.slug, "sample-blood-bank-sadar"),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)

  if (existingBb.length === 0) {
    const [loc] = await tx
      .insert(locations)
      .values({
        upazilaId: sadar.id,
        address: "স্টেশন রোড, ঠাকুরগাঁও সদর (নমুনা)",
      })
      .returning({ id: locations.id })

    const [bb] = await tx
      .insert(healthcareFacilities)
      .values({
        slug: "sample-blood-bank-sadar",
        facilityType: "blood_bank",
        name: "নমুনা ব্লাড ব্যাংক, সদর",
        upazilaId: sadar.id,
        locationId: loc?.id ?? null,
        phonePrimary: "01700-000010",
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
          label: "ক্রসম্যাচিং ও স্ক্রিনিং (নমুনা)",
        })
        .onConflictDoNothing()

      await tx.insert(bloodBankServices).values([
        {
          facilityId: bb.id,
          facilityType: "blood_bank",
          serviceName: "ব্লাড স্ক্রিনিং ও গ্রুপিং (নমুনা)",
          serviceFeeBdt: "600.00",
        },
        {
          facilityId: bb.id,
          facilityType: "blood_bank",
          serviceName: "ক্রসম্যাচিং প্রসেসিং ফি (নমুনা)",
          serviceFeeBdt: null,
        },
      ])
    }
  }

  const existingPharmacy = await tx
    .select({ id: healthcareFacilities.id })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.slug, "sample-pharmacy-sadar"),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)

  if (existingPharmacy.length === 0) {
    const [ph] = await tx
      .insert(healthcareFacilities)
      .values({
        slug: "sample-pharmacy-sadar",
        facilityType: "pharmacy",
        name: "নমুনা ফার্মেসি, সদর",
        upazilaId: sadar.id,
        phonePrimary: "01700-000011",
        openingHours: null,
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
          label: "ওষুধ সংক্রান্ত প্রাথমিক তথ্য (নমুনা)",
        })
        .onConflictDoNothing()
    }
  }

  const existingArchivedPh = await tx
    .select({ id: healthcareFacilities.id })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.slug, "sample-archived-pharmacy"),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)

  if (existingArchivedPh.length === 0) {
    await tx.insert(healthcareFacilities).values({
      slug: "sample-archived-pharmacy",
      facilityType: "pharmacy",
      name: "আর্কাইভকৃত নমুনা ফার্মেসি",
      upazilaId: pirganj.id,
      publicationStatus: "ARCHIVED",
      verificationStatus: "PENDING",
    })
  }

  const existingAmb = await tx
    .select({ id: ambulanceServices.id })
    .from(ambulanceServices)
    .where(
      and(
        eq(ambulanceServices.slug, "sample-ambulance-sadar"),
        isNull(ambulanceServices.deletedAt),
      ),
    )
    .limit(1)

  if (existingAmb.length === 0) {
    await tx.insert(ambulanceServices).values([
      {
        slug: "sample-ambulance-sadar",
        name: "নমুনা অ্যাম্বুলেন্স সেবা, সদর",
        upazilaId: sadar.id,
        phonePrimary: "01700-000012",
        vehicleType: "নন-এসি অ্যাম্বুলেন্স",
        coverageArea: "ঠাকুরগাঁও জেলা ও দিনাজপুর",
        publishedFareBdt: "1500.00",
        publicationStatus: "PUBLISHED",
        verificationStatus: "PENDING",
      },
      {
        slug: "sample-ambulance-pirganj",
        name: "পীরগঞ্জ নমুনা অ্যাম্বুলেন্স",
        upazilaId: pirganj.id,
        phonePrimary: "01700-000013",
        vehicleType: "এসি অ্যাম্বুলেন্স",
        coverageArea: "পীরগঞ্জ ও ঠাকুরগাঁও সদর",
        publishedFareBdt: null,
        publicationStatus: "PUBLISHED",
        verificationStatus: "PENDING",
      },
      {
        slug: "sample-draft-ambulance",
        name: "খসড়া অ্যাম্বুলেন্স (অপ্রকাশিত)",
        upazilaId: sadar.id,
        publicationStatus: "DRAFT",
        verificationStatus: "PENDING",
      },
    ])
  }

  await tx
    .insert(emergencyContacts)
    .values({
      upazilaId: sadar.id,
      title: "নমুনা সদর ফায়ার সার্ভিস",
      phone: "01700-000014",
      category: "fire_service",
      is247: true,
    })
    .onConflictDoNothing()
}
