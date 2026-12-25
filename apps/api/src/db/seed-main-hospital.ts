import {
  facilityServices,
  hospitalDepartments,
  hospitalFees,
  hospitalVisitorSteps,
  medicalTests,
  testPrices,
} from "./schema"
import {
  CHARTER_CHECKED_AT,
  GOVERNMENT_TEST_RATES,
  MAIN_HOSPITAL_DEPARTMENTS,
  MAIN_HOSPITAL_FEES,
  MAIN_HOSPITAL_SERVICES,
  MAIN_HOSPITAL_STEPS,
} from "./seed-data/main-hospital.data"
import { requireId, seedId, sourceIdOf, type SeedTx } from "./seed-helpers"

/** Adds the sections of the 250-bed hospital. Runs only when it is new. */
export async function seedMainHospital(
  tx: SeedTx,
  facilityId: string,
): Promise<void> {
  await tx.insert(hospitalDepartments).values(
    MAIN_HOSPITAL_DEPARTMENTS.map((department, index) => ({
      ...department,
      id: seedId("hospital-department", department.name),
      facilityId,
      sortOrder: index + 1,
    })),
  )
  await tx.insert(facilityServices).values(
    MAIN_HOSPITAL_SERVICES.map(({ key, label }) => ({
      facilityId,
      serviceKey: key,
      label,
    })),
  )
  await tx.insert(hospitalFees).values(
    MAIN_HOSPITAL_FEES.map(({ name, fee, counter }) => ({
      id: seedId("hospital-fee", name),
      facilityId,
      serviceName: name,
      feeBdt: fee,
      counterLocation: counter,
      sourceId: sourceIdOf("charter"),
      verificationStatus: "VERIFIED" as const,
      lastVerifiedAt: new Date(CHARTER_CHECKED_AT),
    })),
  )
  await tx.insert(hospitalVisitorSteps).values(
    MAIN_HOSPITAL_STEPS.map((step, index) => ({
      ...step,
      id: seedId("hospital-step", step.title),
      facilityId,
      stepNumber: index + 1,
      sortOrder: index + 1,
    })),
  )

  const tests = await tx
    .select({ id: medicalTests.id, slug: medicalTests.slug })
    .from(medicalTests)
  const testIds = new Map(tests.map(({ id, slug }) => [slug, id]))
  await tx.insert(testPrices).values(
    GOVERNMENT_TEST_RATES.map(({ testSlug, price }) => ({
      id: seedId("government-test-rate", testSlug),
      facilityId,
      facilityType: "hospital" as const,
      testId: requireId(testIds, testSlug),
      priceBdt: price,
      sourceId: sourceIdOf("national-user-fees"),
    })),
  )
}
