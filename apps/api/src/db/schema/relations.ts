import { relations } from "drizzle-orm"

import { accounts, roleDelegations, sessions, users } from "./auth.schema"
import { contributions, reviews, stagedRevisions } from "./contributions.schema"
import {
  medicalTests,
  testPriceHistory,
  testPrices,
} from "./diagnostics.schema"
import {
  doctorChamberExceptions,
  doctorChamberSlots,
  doctorChambers,
  doctors,
  doctorSpecialties,
  specialties,
} from "./doctors.schema"
import { facilityServices, healthcareFacilities } from "./facilities.schema"
import { informationSources, locations, upazilas } from "./geography.schema"
import { hospitalDepartments, hospitalFees } from "./hospital.schema"
import { bloodBankServices } from "./blood-bank.schema"

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  roleDelegations: many(roleDelegations),
  contributions: many(contributions),
  reviews: many(reviews),
}))

export const healthcareFacilitiesRelations = relations(
  healthcareFacilities,
  ({ one, many }) => ({
    upazila: one(upazilas, {
      fields: [healthcareFacilities.upazilaId],
      references: [upazilas.id],
    }),
    location: one(locations, {
      fields: [healthcareFacilities.locationId],
      references: [locations.id],
    }),
    source: one(informationSources, {
      fields: [healthcareFacilities.sourceId],
      references: [informationSources.id],
    }),
    services: many(facilityServices),
    hospitalDepartments: many(hospitalDepartments),
    hospitalFees: many(hospitalFees),
    bloodBankServices: many(bloodBankServices),
    testPrices: many(testPrices),
    doctorChambers: many(doctorChambers),
  }),
)

export const doctorsRelations = relations(doctors, ({ many }) => ({
  specialties: many(doctorSpecialties),
  chambers: many(doctorChambers),
}))

export const doctorSpecialtiesRelations = relations(
  doctorSpecialties,
  ({ one }) => ({
    doctor: one(doctors, {
      fields: [doctorSpecialties.doctorId],
      references: [doctors.id],
    }),
    specialty: one(specialties, {
      fields: [doctorSpecialties.specialtyId],
      references: [specialties.id],
    }),
  }),
)

export const doctorChambersRelations = relations(
  doctorChambers,
  ({ one, many }) => ({
    doctor: one(doctors, {
      fields: [doctorChambers.doctorId],
      references: [doctors.id],
    }),
    facility: one(healthcareFacilities, {
      fields: [doctorChambers.facilityId],
      references: [healthcareFacilities.id],
    }),
    upazila: one(upazilas, {
      fields: [doctorChambers.upazilaId],
      references: [upazilas.id],
    }),
    slots: many(doctorChamberSlots),
    exceptions: many(doctorChamberExceptions),
  }),
)

export const testPricesRelations = relations(testPrices, ({ one, many }) => ({
  facility: one(healthcareFacilities, {
    fields: [testPrices.facilityId],
    references: [healthcareFacilities.id],
  }),
  test: one(medicalTests, {
    fields: [testPrices.testId],
    references: [medicalTests.id],
  }),
  history: many(testPriceHistory),
}))

export const contributionsRelations = relations(contributions, ({ one }) => ({
  author: one(users, {
    fields: [contributions.submittedByUserId],
    references: [users.id],
  }),
  stagedRevision: one(stagedRevisions, {
    fields: [contributions.id],
    references: [stagedRevisions.contributionId],
  }),
}))
