import { execFileSync } from "node:child_process"
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { isAbsolute, join } from "node:path"
import { fileURLToPath } from "node:url"

import { eq, sql } from "drizzle-orm"
import { drizzle } from "drizzle-orm/node-postgres"
import { migrate } from "drizzle-orm/node-postgres/migrator"
import { Client } from "pg"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import type { Database } from "../src/db"
import * as schema from "../src/db/schema"
import { getAdminDashboardSummary } from "../src/modules/admin/dashboard/admin-dashboard.service"
import { archiveAdminCatalogItem } from "../src/modules/admin/directory/admin-catalog.service"
import {
  archiveAdminTestPrice,
  listAdminTestPriceHistory,
  upsertAdminTestPrice,
} from "../src/modules/admin/directory/admin-tests.service"
import { listContributions } from "../src/modules/admin/moderation/moderation-queue.service"
import {
  getAdminTestPrice,
  listAdminTestPrices,
} from "../src/modules/admin/directory/admin-test-prices.repository"
import { consumeCommunityWrite } from "../src/middleware/community-write-limit"
import { saveBloodBankServices } from "../src/modules/admin/directory/admin-blood-bank-services.service"
import {
  archiveAdminEmergencyContact,
  createAdminEmergencyContact,
  updateAdminEmergencyContact,
} from "../src/modules/admin/directory/admin-emergency.service"
import { executeVerificationDecision } from "../src/modules/admin/verification/admin-verification.service"
import { listBloodBankFees } from "../src/modules/blood-banks/blood-banks.service"
import { listAdminUsers } from "../src/modules/admin/users/admin-users.service"
import { listClinicChambers } from "../src/modules/clinics/clinics.service"
import {
  listPublishedDoctorChambers,
  listPublishedDoctors,
} from "../src/modules/doctors/doctors.service"
import { listEmergencyContacts } from "../src/modules/emergency/emergency.service"
import { listPublishedFacilities } from "../src/modules/facilities/facilities.service"
import { listMedicalTests } from "../src/modules/tests/tests.service"
import { listHospitalFees } from "../src/modules/hospital/hospital.service"
import {
  getHospitalSections,
  updateHospitalSections,
} from "../src/modules/admin/directory/admin-hospital-sections.service"
import {
  moderateContribution,
  moderateReview,
} from "../src/modules/admin/moderation/moderation-decisions.service"
import {
  listVerificationHistory,
  listVerificationQueue,
} from "../src/modules/admin/verification/verification-queue.service"
import { createContribution } from "../src/modules/contributions/contribution-submission.service"
import { getMyContributionById } from "../src/modules/contributions/contributions.service"
import { createReview } from "../src/modules/reviews/review-submission.service"
import {
  getPublishedReviewById,
  getTargetRatingSummary,
  listMyReviews,
  updateMyReview,
} from "../src/modules/reviews/reviews.service"
import { moderator } from "./fixtures/community"
import { createAuth } from "../src/lib/auth/auth"
import { resolveJwtSession } from "../src/lib/auth/authenticated-session"
import {
  completeMobileFlow,
  consumeMobileCode,
  issueMobileToken,
  rotateMobileToken,
  sha256Base64Url,
  startMobileFlow,
} from "../src/modules/mobile-auth/mobile-auth.service"

const pgBin = process.env.AROGDISHA_TEST_PG_BIN
const migrationsFolder = fileURLToPath(new URL("../drizzle", import.meta.url))
const authorId = "postgres-test-user"
const reviewInput = {
  targetType: "doctor",
  rating: 4,
  comment: "Synthetic public review.",
} as const

describe.skipIf(!pgBin)("isolated PostgreSQL migrations and integrity", () => {
  let directory: string | undefined
  let started = false
  const clients: Client[] = []
  let db: Database
  let concurrentDb: Database

  function pgControl(command: string, args: string[]) {
    return execFileSync(join(pgBin!, command), args, { encoding: "utf8" })
  }

  async function connect(host: string, database = "postgres") {
    const client = new Client({
      host,
      port: 5432,
      user: "phase02",
      database,
      connectionTimeoutMillis: 5000,
    })
    clients.push(client)
    await client.connect()
    return drizzle(client, { schema })
  }

  beforeAll(async () => {
    if (!pgBin || !isAbsolute(pgBin))
      throw new Error("AROGDISHA_TEST_PG_BIN must be an absolute path")
    directory = mkdtempSync(join(tmpdir(), "arog-pg-"))
    const data = join(directory, "data")
    pgControl("initdb", [
      "-D",
      data,
      "--no-locale",
      "--encoding=UTF8",
      "--username=phase02",
      "--auth=trust",
    ])
    pgControl("pg_ctl", [
      "-D",
      data,
      "-l",
      join(directory, "postgres.log"),
      "-o",
      `-k "${directory}" -c listen_addresses=''`,
      "-w",
      "start",
    ])
    started = true

    db = await connect(directory)
    concurrentDb = await connect(directory)
    await migrate(db, {
      migrationsFolder,
    })
    await db.insert(schema.users).values([
      {
        id: authorId,
        name: "Private account name",
        email: "author@example.test",
      },
      {
        id: moderator.id,
        name: "Test moderator",
        email: "moderator@example.test",
        role: "MODERATOR",
      },
    ])
  }, 30_000)

  afterAll(async () => {
    await Promise.allSettled(clients.map((client) => client.end()))
    if (directory && started) {
      pgControl("pg_ctl", [
        "-D",
        join(directory, "data"),
        "-m",
        "fast",
        "-w",
        "stop",
      ])
    }
    if (directory) rmSync(directory, { recursive: true, force: true })
  }, 15_000)

  it("preserves legacy fixture rows and keeps them private after dropping the sample columns", async () => {
    await db.execute(sql`create database legacy_fixtures`)
    const legacy = await connect(directory!, "legacy_fixtures")
    const baseline = join(directory!, "legacy-migrations")
    const journal = JSON.parse(
      readFileSync(join(migrationsFolder, "meta/_journal.json"), "utf8"),
    ) as { entries: { tag: string }[] }
    const index = journal.entries.findIndex(
      ({ tag }) => tag === "0010_remove_sample_flags",
    )
    expect(index).toBeGreaterThan(0)
    const entries = journal.entries.slice(0, index)
    mkdirSync(join(baseline, "meta"), { recursive: true })
    writeFileSync(
      join(baseline, "meta/_journal.json"),
      JSON.stringify({ ...journal, entries }),
    )
    for (const { tag } of entries)
      copyFileSync(
        join(migrationsFolder, `${tag}.sql`),
        join(baseline, `${tag}.sql`),
      )
    await migrate(legacy, { migrationsFolder: baseline })

    const [area] = await legacy
      .insert(schema.upazilas)
      .values({ slug: "legacy-fixture", name: "Legacy fixture area" })
      .returning()
    await legacy.execute(
      sql`
      insert into doctors (slug, full_name, degrees, publication_status, is_sample)
      values ('legacy-fixture', 'Fixture', 'Test', 'PUBLISHED', true),
             ('unflagged-control', 'Control', 'Test', 'PUBLISHED', false);
      insert into healthcare_facilities (slug, name, facility_type, upazila_id, publication_status, is_sample)
      values ('legacy-fixture', 'Fixture', 'clinic_diagnostic', ${area!.id}, 'PUBLISHED', true);
      insert into ambulance_services (slug, name, upazila_id, publication_status, is_sample)
      values ('legacy-fixture', 'Fixture', ${area!.id}, 'PUBLISHED', true);
      insert into emergency_contacts (title, category, phone, is_sample)
      values ('Fixture', 'migration-check', '00000', true),
             ('Control', 'migration-check', '00001', false)
    `.inlineParams(),
    )
    await legacy.execute(sql`
      insert into doctor_chambers (doctor_id, facility_id, upazila_id, chamber_name)
      select doctors.id, healthcare_facilities.id, healthcare_facilities.upazila_id, 'Fixture chamber'
      from doctors cross join healthcare_facilities where doctors.slug = 'legacy-fixture'
    `)

    await migrate(legacy, { migrationsFolder })
    for (const table of [
      schema.doctors,
      schema.healthcareFacilities,
      schema.ambulanceServices,
    ]) {
      const [fixture] = await legacy
        .select({
          publicationStatus: table.publicationStatus,
          deletedAt: table.deletedAt,
        })
        .from(table)
        .where(eq(table.slug, "legacy-fixture"))
      expect(fixture).toMatchObject({
        publicationStatus: "ARCHIVED",
        deletedAt: expect.any(Date),
      })
    }
    await expect(
      legacy.select().from(schema.doctorChambers),
    ).resolves.toHaveLength(1)
    await expect(listPublishedDoctors(legacy, {})).resolves.toMatchObject({
      items: [{ slug: "unflagged-control" }],
    })
    await expect(
      listEmergencyContacts(legacy, { category: "migration-check" }),
    ).resolves.toMatchObject([{ title: "Control" }])
    const removed = await legacy.execute(sql`
      select column_name from information_schema.columns
      where table_schema = 'public' and column_name = 'is_sample'
    `)
    expect(removed.rows).toEqual([])
  }, 15_000)

  it("seeds the sourced directory once, and sample fixtures only on request", async () => {
    await db.execute(sql`create database seed_directory`)
    await db.execute(sql`create database seed_fixtures`)
    const runSeed = (
      database: string,
      host = directory!,
      samples = "false",
    ) => {
      const url = new URL(`postgresql://phase02@localhost/${database}`)
      url.searchParams.set("host", host)
      return execFileSync(
        process.execPath,
        ["--import", "tsx", "src/db/seed.ts"],
        {
          cwd: fileURLToPath(new URL("..", import.meta.url)),
          encoding: "utf8",
          stdio: "pipe",
          env: {
            ...process.env,
            APP_ENV: "test",
            DATABASE_URL: url.href,
            SEED_SAMPLE_FIXTURES: samples,
          },
        },
      )
    }

    const seedDb = await connect(directory!, "seed_directory")
    await migrate(seedDb, { migrationsFolder })
    const countRows = async () => {
      const result = await seedDb.execute(sql`
        select
          (select count(*)::int from healthcare_facilities) as facilities,
          (select count(*)::int from doctors) as doctors,
          (select count(*)::int from doctor_chamber_slots) as slots,
          (select count(*)::int from hospital_fees) as fees,
          (select count(*)::int from hospital_departments) as departments,
          (select count(*)::int from emergency_contacts) as contacts,
          (select count(*)::int from ambulance_services) as ambulances,
          (select count(*)::int from test_prices) as prices,
          (select count(*)::int from information_sources) as sources
      `)
      return result.rows[0]
    }
    expect(runSeed("seed_directory")).toContain(
      "Development reference seed completed",
    )
    const first = await countRows()
    expect(first).toMatchObject({
      facilities: 42,
      doctors: 47,
      contacts: 16,
      ambulances: 5,
    })

    // An admin's edit and deletion survive a second run.
    await seedDb.execute(
      sql`update doctors set full_name = 'Edited' where slug = 'dr-iris-rahman'`,
    )
    await seedDb.execute(
      sql`delete from hospital_fees where service_name = 'টেলিমেডিসিন'`,
    )
    runSeed("seed_directory")
    expect(await countRows()).toEqual({
      ...first,
      fees: Number(first!.fees) - 1,
    })
    const edited = await seedDb.execute(
      sql`select full_name from doctors where slug = 'dr-iris-rahman'`,
    )
    expect(edited.rows).toEqual([{ full_name: "Edited" }])

    const unsourced = await seedDb.execute(sql`
      select slug from healthcare_facilities where source_id is null
      union all select slug from doctors where source_id is null
      union all select slug from ambulance_services where source_id is null
    `)
    expect(unsourced.rows).toEqual([])
    const rates = await seedDb.execute(sql`
      select count(*)::int as tests,
        count(government_rate_bdt)::int as rated,
        count(government_rate_source_id)::int as sourced
      from medical_tests
    `)
    expect(rates.rows).toEqual([{ tests: 64, rated: 60, sourced: 60 }])
    const { items: xrays } = await listMedicalTests(seedDb, {
      q: "এক্স-রে",
      limit: 50,
    })
    expect(xrays).toHaveLength(13)
    expect(xrays[0]).toMatchObject({
      governmentRateSourceUrl: expect.stringContaining("hospitaldghs.gov.bd"),
    })
    const { items: hospitals } = await listPublishedFacilities(seedDb, {
      facilityType: "hospital",
    })
    expect(hospitals[0]).toMatchObject({
      latitude: "26.030593",
      longitude: "88.475842",
    })

    const published = await seedDb.execute(sql`
      select 1 from test_prices where verification_status <> 'PENDING'
    `)
    expect(published.rows).toEqual([])

    const fixtureDb = await connect(directory!, "seed_fixtures")
    await migrate(fixtureDb, { migrationsFolder })
    runSeed("seed_fixtures", directory!, "true")
    await expect(listPublishedDoctors(fixtureDb, {})).resolves.toMatchObject({
      items: expect.arrayContaining([
        expect.objectContaining({ slug: "dr-mahbubur-rahman" }),
      ]),
    })

    expect(() => runSeed("seed_directory", "database.example.invalid")).toThrow(
      "Refusing to run development seed against host",
    )
    expect(() =>
      runSeed("seed_fixtures", "ep-test.ap-southeast-1.aws.neon.tech", "true"),
    ).toThrow("Refusing to insert sample fixtures")
  }, 40_000)

  it("binds a mobile authorization code to PKCE, consumes it once and revokes its JWT", async () => {
    const env = {
      APP_ENV: "test",
      BETTER_AUTH_URL: "https://api.example.test",
      MOBILE_AUTH_APP_LINK: "https://app.example.test/mobile-callback",
    }
    const verifier = "a".repeat(64)
    const state = "app-state-with-entropy-123"
    const flow = await startMobileFlow(db, {
      callbackURL: env.MOBILE_AUTH_APP_LINK,
      challenge: await sha256Base64Url(verifier),
      state,
    })
    const userId = "mobile-pg-fixture"
    const sessionId = "mobile-pg-session"
    await db.insert(schema.users).values({
      id: userId,
      name: "Mobile Fixture",
      email: "mobile@example.test",
      emailVerified: true,
    })
    await db.insert(schema.sessions).values({
      id: sessionId,
      userId,
      token: "fixture-only",
      expiresAt: new Date(Date.now() + 60_000),
    })
    const callback = await completeMobileFlow(db, env, flow, sessionId)
    expect(callback.searchParams.get("state")).toBe(state)
    expect([...callback.searchParams.keys()]).toEqual(["code", "state"])
    const input = {
      callbackURL: env.MOBILE_AUTH_APP_LINK,
      verifier,
      code: callback.searchParams.get("code")!,
    }
    await expect(
      consumeMobileCode(db, { ...input, verifier: "b".repeat(64) }),
    ).rejects.toMatchObject({ statusCode: 401 })
    await expect(
      consumeMobileCode(db, {
        ...input,
        callbackURL: "https://another.example.test/callback",
      }),
    ).rejects.toMatchObject({ statusCode: 401 })
    const attempts = await Promise.allSettled([
      consumeMobileCode(db, input),
      consumeMobileCode(concurrentDb, input),
    ])
    expect(attempts.filter((result) => result.status === "fulfilled")).toEqual([
      { status: "fulfilled", value: sessionId },
    ])

    const token = await issueMobileToken(db, env, sessionId)
    expect(token.expiresIn).toBeLessThanOrEqual(60)
    const auth = createAuth(env, db)
    await expect(
      resolveJwtSession(auth, db, token.accessToken),
    ).resolves.toMatchObject({ session: { id: sessionId } })
    const renewed = await rotateMobileToken(db, env, token.refreshToken)
    expect(renewed.refreshToken).not.toBe(token.refreshToken)
    await expect(
      rotateMobileToken(db, env, token.refreshToken),
    ).rejects.toMatchObject({ statusCode: 401 })
    await db.delete(schema.sessions).where(eq(schema.sessions.id, sessionId))
    await expect(
      rotateMobileToken(db, env, renewed.refreshToken),
    ).rejects.toMatchObject({ statusCode: 401 })
    await expect(
      resolveJwtSession(auth, db, token.accessToken),
    ).resolves.toBeNull()
  })

  it("creates a new directory record once across concurrent approvals and stores owner-visible history", async () => {
    const contribution = await createContribution(db, authorId, {
      category: "doctor",
      proposedPayload: {
        fullName: "Synthetic PostgreSQL Doctor",
        degrees: "MBBS",
      },
    })
    const approval = {
      id: contribution.id,
      expectedVersion: contribution.version,
      decision: "APPROVED",
      reason: "Source checked in test",
    } as const
    const results = await Promise.allSettled([
      moderateContribution(db, moderator, approval),
      moderateContribution(concurrentDb, moderator, approval),
    ])
    expect(
      results.filter((result) => result.status === "fulfilled"),
    ).toHaveLength(1)
    expect(results).toContainEqual(
      expect.objectContaining({
        status: "rejected",
        reason: expect.objectContaining({ statusCode: 409 }),
      }),
    )
    const published = await db
      .select()
      .from(schema.doctors)
      .where(eq(schema.doctors.fullName, "Synthetic PostgreSQL Doctor"))
    expect(published).toHaveLength(1)
    expect(published[0]?.publicationStatus).toBe("PUBLISHED")
    const detail = await getMyContributionById(
      db,
      contribution.id,
      authorId,
      "USER",
    )
    expect(detail.appliedAt).toBeTruthy()
    expect(detail.moderationHistory).toEqual([
      {
        decision: "APPROVED",
        reason: approval.reason,
        createdAt: expect.any(String),
      },
    ])
  })

  it("rolls back new-record publication when moderation audit fails", async () => {
    const name = "Synthetic Rollback Doctor"
    const proposal = await createContribution(db, authorId, {
      category: "doctor",
      proposedPayload: { fullName: name, degrees: "MBBS" },
    })
    await db.execute(sql`alter table audit_events add constraint test_reject_approval
      check (action <> 'CONTRIBUTION_APPROVED') not valid`)
    try {
      await expect(
        moderateContribution(db, moderator, {
          id: proposal.id,
          expectedVersion: proposal.version,
          decision: "APPROVED",
          reason: "Test rollback",
        }),
      ).rejects.toMatchObject({ cause: { code: "23514" } })
      await expect(
        db
          .select()
          .from(schema.doctors)
          .where(eq(schema.doctors.fullName, name)),
      ).resolves.toEqual([])
      await expect(
        getMyContributionById(db, proposal.id, authorId, "USER"),
      ).resolves.toMatchObject({
        status: "PENDING",
        appliedAt: null,
        moderationHistory: [],
      })
    } finally {
      await db.execute(
        sql`alter table audit_events drop constraint test_reject_approval`,
      )
    }
  })

  it("filters verification records by delegation before counting and pagination", async () => {
    const [allowed, outside] = await db
      .insert(schema.upazilas)
      .values([
        { slug: "sadar", name: "Synthetic Area A" },
        { slug: "pirganj", name: "Synthetic Area B" },
      ])
      .returning()
    const [visible] = await db
      .insert(schema.healthcareFacilities)
      .values([
        {
          upazilaId: allowed!.id,
          facilityType: "clinic_diagnostic",
          name: "Synthetic Clinic A",
          slug: "verification-clinic-a",
        },
        {
          upazilaId: outside!.id,
          facilityType: "clinic_diagnostic",
          name: "Synthetic Clinic B",
          slug: "verification-clinic-b",
        },
      ])
      .returning()
    const verifier = { id: "postgres-test-verifier", role: "VERIFIER" } as const
    await db.insert(schema.users).values({
      ...verifier,
      name: "Synthetic Verifier",
      email: "verifier@example.test",
    })
    await db.insert(schema.roleDelegations).values({
      userId: verifier.id,
      delegatedRole: verifier.role,
      grantedByUserId: moderator.id,
      upazilaId: allowed!.id,
      categoryScope: "clinic",
    })
    const queue = await listVerificationQueue(db, verifier, {
      page: 1,
      limit: 10,
      entityType: "facility",
    })
    expect(queue.meta.total).toBe(1)
    expect(queue.items).toEqual([
      expect.objectContaining({ entityId: visible!.id }),
    ])
  })

  it("updates hospital sections atomically at the expected facility version", async () => {
    const [area] = await db
      .insert(schema.upazilas)
      .values({
        slug: "haripur",
        name: "Synthetic Hospital Area",
      })
      .returning()
    const [hospital] = await db
      .insert(schema.healthcareFacilities)
      .values({
        upazilaId: area!.id,
        facilityType: "hospital",
        name: "Synthetic Hospital",
        slug: "synthetic-hospital",
      })
      .returning()
    const facilityId = hospital!.id
    const input = {
      expectedVersion: 1,
      departments: [
        {
          name: "Synthetic Department",
          floorOrBuilding: null,
          opdHours: null,
          sortOrder: 0,
        },
      ],
      services: [{ serviceKey: "outpatient", label: "Synthetic Service" }],
      fees: [
        {
          serviceName: "Synthetic fee",
          feeBdt: null,
          counterLocation: null,
          sourceId: null,
        },
      ],
      visitorSteps: [
        {
          stepNumber: 1,
          title: "Synthetic Step",
          description: "Synthetic Instructions",
          photoFileId: null,
          imageAlt: null,
          sortOrder: 0,
        },
      ],
    }
    const saved = await updateHospitalSections(
      db,
      facilityId,
      moderator.id,
      input,
    )
    expect(saved.version).toBe(2)
    expect(saved.departments[0]?.name).toBe(input.departments[0]?.name)
    expect(saved.fees[0]?.feeBdt).toBeNull()
    await expect(
      updateHospitalSections(db, facilityId, moderator.id, {
        expectedVersion: 1,
        departments: [],
      }),
    ).rejects.toMatchObject({ statusCode: 409 })
    await expect(getHospitalSections(db, facilityId)).resolves.toEqual(saved)
  })

  it("verifies chamber, fee and blood-bank service provenance and stages child corrections", async () => {
    const [area] = await db
      .insert(schema.upazilas)
      .values({
        slug: "ranisankail",
        name: "Synthetic Child Verification Area",
      })
      .returning()
    const [doctor] = await db
      .insert(schema.doctors)
      .values({
        slug: "child-verify-doctor",
        fullName: "Synthetic Child Doctor",
        degrees: "MBBS",
        publicationStatus: "PUBLISHED",
      })
      .returning()
    const [chamber] = await db
      .insert(schema.doctorChambers)
      .values({
        doctorId: doctor!.id,
        chamberName: "Synthetic Chamber",
        upazilaId: area!.id,
        visitFeeBdt: "100",
      })
      .returning()
    const [hospital, bank, clinic] = await db
      .insert(schema.healthcareFacilities)
      .values([
        {
          upazilaId: area!.id,
          facilityType: "hospital",
          name: "Synthetic Verification Hospital",
          slug: "verify-hospital",
          publicationStatus: "PUBLISHED",
        },
        {
          upazilaId: area!.id,
          facilityType: "blood_bank",
          name: "Synthetic Verification Bank",
          slug: "verify-bank",
          publicationStatus: "PUBLISHED",
        },
        {
          upazilaId: area!.id,
          facilityType: "clinic_diagnostic",
          name: "Synthetic Chamber Clinic",
          slug: "verify-chamber-clinic",
          publicationStatus: "PUBLISHED",
        },
      ])
      .returning()
    await db
      .update(schema.doctorChambers)
      .set({ facilityId: clinic!.id })
      .where(eq(schema.doctorChambers.id, chamber!.id))
    const [fee] = await db
      .insert(schema.hospitalFees)
      .values({
        facilityId: hospital!.id,
        serviceName: "Synthetic fee",
        feeBdt: "10",
      })
      .returning()
    const [source] = await db
      .insert(schema.informationSources)
      .values({
        name: "Synthetic Record Source",
        sourceType: "FIELD_VERIFICATION",
      })
      .returning()
    const services = await saveBloodBankServices(db, bank!.id, moderator.id, {
      expectedVersion: 1,
      services: [
        {
          serviceName: "Synthetic Transfusion Service",
          serviceFeeBdt: "20",
          sourceId: source!.id,
        },
      ],
    })
    const publicFees = async () => [
      await listPublishedDoctorChambers(db, doctor!.id),
      await listClinicChambers(db, clinic!.id),
      await listHospitalFees(db),
      await listBloodBankFees(db, bank!.id),
    ]
    const unavailable = { lastVerifiedAt: null, isStale: true }
    expect(await publicFees()).toMatchObject([
      [{ ...unavailable, visitFeeBdt: null }],
      [{ ...unavailable, visitFeeBdt: null }],
      [{ ...unavailable, feeBdt: null }],
      [{ ...unavailable, serviceFeeBdt: null }],
    ])
    const verifier = { id: "child-scoped-verifier", role: "VERIFIER" } as const
    await db.insert(schema.users).values({
      ...verifier,
      name: "Scoped Verifier",
      email: "child-verifier@example.test",
    })
    await db.insert(schema.roleDelegations).values({
      userId: verifier.id,
      delegatedRole: "VERIFIER",
      grantedByUserId: moderator.id,
      upazilaId: area!.id,
      categoryScope: "doctor",
    })
    const targets = [
      { entityType: "doctor_chamber", entityId: chamber!.id },
      { entityType: "hospital_fee", entityId: fee!.id },
      { entityType: "blood_bank_service", entityId: services.services[0]!.id },
    ] as const
    for (const target of targets) {
      const decision = {
        ...target,
        expectedVersion: 1,
        verificationStatus: "VERIFIED",
        sourceId: source!.id,
        reason: "Checked synthetic source",
      } as const
      if (target.entityType !== "doctor_chamber")
        await expect(
          executeVerificationDecision(db, verifier, decision),
        ).rejects.toMatchObject({ statusCode: 403 })
      const actor =
        target.entityType === "doctor_chamber" ? verifier : moderator
      await expect(
        executeVerificationDecision(db, actor, decision),
      ).resolves.toMatchObject({ verificationStatus: "VERIFIED" })
      await expect(
        executeVerificationDecision(db, actor, decision),
      ).rejects.toMatchObject({ statusCode: 409 })
      const page = await listVerificationQueue(db, actor, {
        page: 1,
        limit: 10,
        entityType: target.entityType,
        verificationStatus: "VERIFIED",
      })
      expect(page.items).toContainEqual(
        expect.objectContaining({
          ...target,
          version: 2,
          sourceId: source!.id,
          lastVerifiedAt: expect.any(String),
        }),
      )
    }
    const fresh = { isStale: false, sourceName: source!.name }
    expect(await publicFees()).toMatchObject([
      [{ ...fresh, visitFeeBdt: "100.00" }],
      [{ ...fresh, visitFeeBdt: "100.00" }],
      [{ ...fresh, feeBdt: "10.00" }],
      [{ ...fresh, serviceFeeBdt: "20.00" }],
    ])
    await db.execute(sql`alter table audit_events add constraint test_reject_verification
      check (action <> 'VERIFY_PENDING') not valid`)
    try {
      await expect(
        executeVerificationDecision(db, moderator, {
          entityType: "hospital_fee",
          entityId: fee!.id,
          expectedVersion: 2,
          verificationStatus: "PENDING",
          reason: "Test verification rollback",
        }),
      ).rejects.toMatchObject({ cause: { code: "23514" } })
      await expect(listHospitalFees(db)).resolves.toMatchObject([
        { ...fresh, feeBdt: "10.00" },
      ])
      await expect(
        listVerificationHistory(db, moderator, "hospital_fee", fee!.id),
      ).resolves.toMatchObject([{ verificationStatus: "VERIFIED" }])
    } finally {
      await db.execute(
        sql`alter table audit_events drop constraint test_reject_verification`,
      )
    }

    await expect(
      listVerificationHistory(db, verifier, "doctor_chamber", chamber!.id),
    ).resolves.toContainEqual(
      expect.objectContaining({
        verificationStatus: "VERIFIED",
        reason: "Checked synthetic source",
      }),
    )
    await expect(
      listVerificationHistory(db, verifier, "hospital_fee", fee!.id),
    ).rejects.toMatchObject({ statusCode: 404 })

    const proposal = await createContribution(db, authorId, {
      category: "correction",
      targetEntityType: "blood_bank_service",
      targetEntityId: services.services[0]!.id,
      proposedPayload: { serviceFeeBdt: 25 },
    })
    await moderateContribution(db, moderator, {
      id: proposal.id,
      expectedVersion: proposal.version,
      decision: "APPROVED",
      reason: "Checked fee correction",
    })
    const [corrected] = await db
      .select()
      .from(schema.bloodBankServices)
      .where(eq(schema.bloodBankServices.id, services.services[0]!.id))
    expect(corrected).toMatchObject({
      serviceFeeBdt: "25.00",
      verificationStatus: "NEEDS_REVERIFICATION",
      lastVerifiedAt: null,
      version: 3,
    })
    await expect(listBloodBankFees(db, bank!.id)).resolves.toMatchObject([
      { ...unavailable, serviceFeeBdt: null },
    ])
    await expect(
      saveBloodBankServices(db, bank!.id, moderator.id, {
        expectedVersion: services.version,
        services: [],
      }),
    ).rejects.toMatchObject({ statusCode: 409 })
  })

  it("moderates a staged chamber schedule and lists corrections in the delegated area", async () => {
    const [area] = await db
      .insert(schema.upazilas)
      .values({
        slug: "baliadangi",
        name: "Synthetic Moderation Area",
      })
      .returning()
    const [doctor] = await db
      .insert(schema.doctors)
      .values({
        slug: "schedule-correction-doctor",
        fullName: "Schedule Doctor",
        degrees: "MBBS",
        publicationStatus: "PUBLISHED",
      })
      .returning()
    const [chamber] = await db
      .insert(schema.doctorChambers)
      .values({
        doctorId: doctor!.id,
        chamberName: "Synthetic Schedule Chamber",
        upazilaId: area!.id,
      })
      .returning()
    const slots = [
      {
        weekday: "MON",
        startTimeDhaka: "09:00",
        endTimeDhaka: "10:00",
        isActive: true,
      },
    ] as const
    const input = {
      category: "correction",
      targetEntityType: "doctor_chamber",
      targetEntityId: chamber!.id,
    } as const
    await expect(
      createContribution(db, authorId, {
        ...input,
        proposedPayload: {
          slots: [slots[0], { ...slots[0], startTimeDhaka: "09:30" }],
        },
      }),
    ).rejects.toMatchObject({ statusCode: 400 })
    const proposed = await createContribution(db, authorId, {
      ...input,
      proposedPayload: { slots: [slots[0]] },
    })
    const actor = {
      ...moderator,
      id: "scoped-directory-moderator",
      role: "USER",
    } as const
    await db.insert(schema.users).values({
      id: actor.id,
      name: "Scoped Moderator",
      email: "scoped-moderator@example.test",
    })
    await db.insert(schema.roleDelegations).values({
      userId: actor.id,
      delegatedRole: "MODERATOR",
      grantedByUserId: moderator.id,
      upazilaId: chamber!.upazilaId,
      categoryScope: "correction",
    })
    const queue = await listContributions(db, actor, {
      page: 1,
      limit: 10,
      q: "Synthetic Schedule Chamber",
      upazila: "baliadangi",
    })
    expect(queue.items).toContainEqual(
      expect.objectContaining({
        id: proposed.id,
        targetName: "Synthetic Schedule Chamber",
      }),
    )
    await expect(getAdminDashboardSummary(db, actor)).resolves.toMatchObject({
      scope: "MODERATION",
      counts: { pendingContributions: 1 },
      recentAuditEvents: [],
    })
    await moderateContribution(db, actor, {
      id: proposed.id,
      expectedVersion: proposed.version,
      reason: "Schedule confirmed",
      decision: "APPROVED",
    })
    const [slot] = await db
      .select()
      .from(schema.doctorChamberSlots)
      .where(eq(schema.doctorChamberSlots.chamberId, chamber!.id))
    expect(slot).toMatchObject({
      weekday: "MON",
      startTimeDhaka: "09:00:00",
    })
    const [updated] = await db
      .select()
      .from(schema.doctorChambers)
      .where(eq(schema.doctorChambers.id, chamber!.id))
    expect(updated).toMatchObject({
      verificationStatus: "NEEDS_REVERIFICATION",
      lastVerifiedAt: null,
    })
  })

  it("archives test prices without deleting price history and permits a scoped reactivation", async () => {
    const [area] = await db
      .insert(schema.upazilas)
      .values({
        slug: "temporary-archive-area",
        name: "Synthetic Archive Area",
      })
      .returning()
    const [facility] = await db
      .insert(schema.healthcareFacilities)
      .values({
        facilityType: "hospital",
        name: "Synthetic Archive Hospital",
        slug: "archive-hospital",
        upazilaId: area!.id,
      })
      .returning()
    const [source] = await db
      .insert(schema.informationSources)
      .values({
        name: "Synthetic Archive Source",
        sourceType: "FIELD_VERIFICATION",
      })
      .returning()
    const [test] = await db
      .insert(schema.medicalTests)
      .values({
        name: "Synthetic Archivable Test",
        slug: "archive-test",
        category: "other",
      })
      .returning()
    const input = {
      facilityId: facility!.id,
      testId: test!.id,
      sourceId: source!.id,
      priceBdt: "50",
    }
    const created = await upsertAdminTestPrice(db, moderator, input)
    await expect(
      archiveAdminCatalogItem(db, moderator, "medical_test", test!.id),
    ).rejects.toMatchObject({ statusCode: 409 })
    await archiveAdminTestPrice(db, moderator, created.id)
    await expect(
      getAdminTestPrice(db, moderator, created.id),
    ).resolves.toMatchObject({
      id: created.id,
      archivedAt: expect.any(String),
      version: 2,
    })
    const archived = await listAdminTestPrices(db, moderator, {
      page: 1,
      limit: 10,
      testId: test!.id,
    })
    expect(archived.meta.total).toBe(0)
    const restored = await upsertAdminTestPrice(db, moderator, {
      ...input,
      priceBdt: "60",
    })
    expect(restored).toMatchObject({
      id: created.id,
      archivedAt: null,
      priceBdt: "60.00",
      version: 3,
    })
    const history = await db
      .select()
      .from(schema.testPriceHistory)
      .where(eq(schema.testPriceHistory.testPriceId, created.id))
    expect(history).toContainEqual(
      expect.objectContaining({
        previousPriceBdt: "50.00",
        newPriceBdt: "60.00",
      }),
    )
    await archiveAdminTestPrice(db, moderator, created.id)
    await expect(
      archiveAdminCatalogItem(db, moderator, "medical_test", test!.id),
    ).resolves.toMatchObject({ archived: true })
    await expect(
      listAdminTestPriceHistory(db, created.id, moderator),
    ).resolves.toHaveLength(1)
    await db
      .update(schema.healthcareFacilities)
      .set({ deletedAt: new Date() })
      .where(eq(schema.healthcareFacilities.id, facility!.id))
    await expect(
      listAdminTestPriceHistory(db, created.id, moderator),
    ).rejects.toMatchObject({
      statusCode: 404,
    })
  })

  it("archives emergency contacts without exposing them in public reads or accepting stale edits", async () => {
    const contact = await createAdminEmergencyContact(db, moderator.id, {
      title: "Synthetic emergency contact",
      phone: "00000000",
      category: "synthetic",
      is247: true,
    })
    await expect(
      updateAdminEmergencyContact(db, contact.id, moderator.id, {
        expectedVersion: 1,
        title: "Updated synthetic emergency contact",
      }),
    ).resolves.toMatchObject({ version: 2, is247: true })
    await expect(
      updateAdminEmergencyContact(db, contact.id, moderator.id, {
        expectedVersion: 1,
        title: "Stale title",
      }),
    ).rejects.toMatchObject({ statusCode: 409 })
    await archiveAdminEmergencyContact(db, contact.id, moderator.id)
    await expect(
      listEmergencyContacts(db, { category: "synthetic" }),
    ).resolves.toEqual([])
  })

  it("enforces the community write budget across independent PostgreSQL connections", async () => {
    for (let index = 0; index < 29; index++)
      await expect(consumeCommunityWrite(db, authorId)).resolves.toBe(true)
    const grants = await Promise.all([
      consumeCommunityWrite(db, authorId),
      consumeCommunityWrite(concurrentDb, authorId),
    ])
    expect(grants.filter(Boolean)).toHaveLength(1)
    await expect(consumeCommunityWrite(db, authorId)).resolves.toBe(false)
    await db.execute(
      sql`update community_write_limits set window_started_at = now() - interval '2 minutes'`,
    )
    await expect(consumeCommunityWrite(db, authorId)).resolves.toBe(true)
  })

  it("enforces review uniqueness in PostgreSQL and shows feedback only to the owner", async () => {
    const [doctor] = await db
      .insert(schema.doctors)
      .values({
        slug: "review-test-doctor",
        fullName: "Synthetic Review Doctor",
        degrees: "MBBS",
        publicationStatus: "PUBLISHED",
      })
      .returning()
    const input = { ...reviewInput, targetId: doctor!.id }
    const results = await Promise.allSettled([
      createReview(db, authorId, input),
      createReview(concurrentDb, authorId, input),
    ])
    expect(
      results.filter((result) => result.status === "fulfilled"),
    ).toHaveLength(1)
    expect(results).toContainEqual(
      expect.objectContaining({
        status: "rejected",
        reason: expect.objectContaining({ statusCode: 409 }),
      }),
    )
    const [review] = await db
      .select()
      .from(schema.reviews)
      .where(eq(schema.reviews.targetId, input.targetId))
    await expect(
      db.insert(schema.reviews).values({
        ...input,
        authorUserId: authorId,
      }),
    ).rejects.toMatchObject({ cause: { code: "23505" } })
    await expect(
      db.insert(schema.reviews).values({
        ...input,
        authorUserId: moderator.id,
        rating: 6,
      }),
    ).rejects.toMatchObject({ cause: { code: "23514" } })
    await expect(
      getTargetRatingSummary(db, "doctor", input.targetId),
    ).resolves.toMatchObject({ totalReviews: 0 })

    const approved = await moderateReview(db, moderator, {
      id: review!.id,
      decision: "APPROVED",
      expectedUpdatedAt: review!.createdAt.toISOString(),
      reason: "Reviewed",
    })
    const publicReview = await getPublishedReviewById(db, review!.id)
    expect(publicReview.authorName).toBe("পরিচয় গোপন")
    expect(publicReview).not.toHaveProperty("authorUserId")
    await expect(
      getTargetRatingSummary(db, "doctor", input.targetId),
    ).resolves.toMatchObject({ totalReviews: 1, averageRating: 4 })

    await moderateReview(db, moderator, {
      id: review!.id,
      decision: "REJECTED",
      expectedUpdatedAt: approved.updatedAt,
      reason: "Please revise the visit details",
    })
    await expect(getPublishedReviewById(db, review!.id)).rejects.toMatchObject({
      statusCode: 404,
    })
    const owner = await listMyReviews(db, authorId, { page: 1, limit: 10 })
    expect(owner.items[0]?.rejectionFeedback?.reason).toBe(
      "Please revise the visit details",
    )
    await expect(
      updateMyReview(db, review!.id, authorId, "USER", {
        comment: "Revised synthetic review.",
      }),
    ).resolves.toMatchObject({
      status: "PENDING",
      publishedAt: null,
      rejectionFeedback: null,
    })
  })
  it("stages nested V1 contributions and publishes all five categories only on approval", async () => {
    const [area] = await db
      .insert(schema.upazilas)
      .values({ slug: "haripur", name: "Synthetic Parity Area" })
      .onConflictDoNothing()
      .returning()
    const region =
      area ??
      (
        await db
          .select()
          .from(schema.upazilas)
          .where(eq(schema.upazilas.slug, "haripur"))
      )[0]!
    const facilities = await db
      .insert(schema.healthcareFacilities)
      .values(
        ["first", "second"].map((part) => ({
          upazilaId: region.id,
          facilityType: "clinic_diagnostic" as const,
          name: `Synthetic Chamber Facility ${part}`,
          slug: `parity-chamber-facility-${part}`,
          publicationStatus: "PUBLISHED" as const,
        })),
      )
      .returning()
    const [test] = await db
      .insert(schema.medicalTests)
      .values({
        name: "Synthetic Parity Test",
        slug: "synthetic-parity-test",
        category: "other",
      })
      .returning()
    const [source] = await db
      .insert(schema.informationSources)
      .values({
        name: "Synthetic Parity Source",
        sourceType: "FIELD_VERIFICATION",
      })
      .returning()
    const chambers = facilities.map((facility, index) => ({
      facilityId: facility.id,
      serialPhone: "01700000000",
      visitFeeBdt: index === 0 ? "100" : null,
      slots: [
        {
          weekday: index === 0 ? ("SAT" as const) : ("MON" as const),
          startTimeDhaka: "09:00",
          endTimeDhaka: "11:00",
          isActive: true,
        },
      ],
    }))
    const proposals: Array<Parameters<typeof createContribution>[2]> = [
      {
        category: "doctor",
        proposedPayload: {
          fullName: "Synthetic Parity Doctor",
          degrees: "MBBS",
          chambers,
        },
      },
      {
        category: "clinic",
        proposedPayload: {
          name: "Synthetic Parity Clinic",
          upazilaSlug: "haripur",
          services: [
            { serviceName: "Synthetic General Service", serviceFeeBdt: null },
            {
              serviceName: "Synthetic Parity Test",
              testId: test!.id,
              serviceFeeBdt: "200",
              unit: "per test",
            },
          ],
        },
      },
      {
        category: "blood_bank",
        proposedPayload: {
          name: "Synthetic Parity Blood Bank",
          upazilaSlug: "haripur",
          services: [
            {
              serviceName: "Synthetic Screening",
              serviceFeeBdt: "150",
              evidence: "Fixture evidence",
            },
          ],
        },
      },
      {
        category: "pharmacy",
        proposedPayload: {
          name: "Synthetic Parity Pharmacy",
          upazilaSlug: "haripur",
          licenseNo: "DGDA-FIXTURE",
          openingHours: "09:00 to 19:00",
        },
      },
      {
        category: "ambulance",
        proposedPayload: {
          name: "Synthetic Parity Ambulance",
          upazilaSlug: "haripur",
          coverageArea: "Haripur",
          publishedFareBdt: "500",
        },
      },
    ]
    for (const proposal of proposals) {
      const staged = await createContribution(db, authorId, proposal)
      const detail = await getMyContributionById(
        db,
        staged.id,
        authorId,
        "USER",
      )
      expect(detail.proposedPayload).toEqual(proposal.proposedPayload)
      expect(detail.appliedAt).toBeNull()
      const name = String(
        "fullName" in proposal.proposedPayload
          ? proposal.proposedPayload.fullName
          : proposal.proposedPayload.name,
      )
      const liveBefore =
        proposal.category === "doctor"
          ? await db
              .select()
              .from(schema.doctors)
              .where(eq(schema.doctors.fullName, name))
          : proposal.category === "ambulance"
            ? await db
                .select()
                .from(schema.ambulanceServices)
                .where(eq(schema.ambulanceServices.name, name))
            : await db
                .select()
                .from(schema.healthcareFacilities)
                .where(eq(schema.healthcareFacilities.name, name))
      expect(liveBefore).toHaveLength(0)
      await moderateContribution(db, moderator, {
        id: staged.id,
        expectedVersion: staged.version,
        decision: "APPROVED",
        reason: "Verified synthetic source",
        sourceId: source!.id,
      })
    }
    const [doctor] = await db
      .select()
      .from(schema.doctors)
      .where(eq(schema.doctors.fullName, "Synthetic Parity Doctor"))
    expect(doctor?.publicationStatus).toBe("PUBLISHED")
    const publishedChambers = await db
      .select()
      .from(schema.doctorChambers)
      .where(eq(schema.doctorChambers.doctorId, doctor!.id))
    expect(publishedChambers).toHaveLength(2)
    for (const chamber of publishedChambers) {
      const expected = chambers.find(
        (item) => item.facilityId === chamber.facilityId,
      )!
      expect(Number(chamber.visitFeeBdt)).toBe(Number(expected.visitFeeBdt))
      expect(chamber.serialPhone).toBe(expected.serialPhone)
      const slots = await db
        .select()
        .from(schema.doctorChamberSlots)
        .where(eq(schema.doctorChamberSlots.chamberId, chamber.id))
      expect(slots).toMatchObject([{ weekday: expected.slots[0]?.weekday }])
    }
    const [clinic] = await db
      .select()
      .from(schema.healthcareFacilities)
      .where(eq(schema.healthcareFacilities.name, "Synthetic Parity Clinic"))
    expect(clinic?.publicationStatus).toBe("PUBLISHED")
    expect(
      await db
        .select()
        .from(schema.facilityServices)
        .where(eq(schema.facilityServices.facilityId, clinic!.id)),
    ).toHaveLength(2)
    expect(
      await db
        .select()
        .from(schema.testPrices)
        .where(eq(schema.testPrices.facilityId, clinic!.id)),
    ).toMatchObject([
      { testId: test!.id, priceBdt: "200.00", verificationStatus: "PENDING" },
    ])
    const [bank] = await db
      .select()
      .from(schema.healthcareFacilities)
      .where(
        eq(schema.healthcareFacilities.name, "Synthetic Parity Blood Bank"),
      )
    expect(bank?.publicationStatus).toBe("PUBLISHED")
    expect(
      await db
        .select()
        .from(schema.bloodBankServices)
        .where(eq(schema.bloodBankServices.facilityId, bank!.id)),
    ).toMatchObject([
      { serviceFeeBdt: "150.00", verificationStatus: "PENDING" },
    ])
    expect(
      await db
        .select()
        .from(schema.healthcareFacilities)
        .where(
          eq(schema.healthcareFacilities.name, "Synthetic Parity Pharmacy"),
        ),
    ).toMatchObject([
      {
        licenseNo: "DGDA-FIXTURE",
        openingHours: "09:00 to 19:00",
        publicationStatus: "PUBLISHED",
      },
    ])
    expect(
      await db
        .select()
        .from(schema.ambulanceServices)
        .where(eq(schema.ambulanceServices.name, "Synthetic Parity Ambulance")),
    ).toMatchObject([
      {
        coverageArea: "Haripur",
        publishedFareBdt: "500.00",
        publicationStatus: "PUBLISHED",
      },
    ])
  })

  it("paginates Admin users with a per-user contribution count", async () => {
    const result = await listAdminUsers(db, {
      q: "Private account name",
      page: 1,
      limit: 10,
    })
    expect(result.meta.total).toBe(1)
    expect(result.items[0]).toMatchObject({
      id: authorId,
      role: "USER",
      contributionsCount: expect.any(Number),
    })
  })
})
