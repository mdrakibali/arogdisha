import type { AdminDirectoryEntity } from "@/types/directory.type"

export function directoryDisplay(entity: AdminDirectoryEntity) {
  if ("fullName" in entity) {
    return {
      kind: "doctor" as const,
      name: entity.fullName,
      area: entity.specialties.map(({ name }) => name).join(", ") || "—",
      reference: String(entity.activeChamberCount),
      status: entity.verificationStatus,
    }
  }
  if ("testName" in entity) {
    return {
      kind: "test-price" as const,
      name: `${entity.testName} — ${entity.facilityName}`,
      area: entity.upazila,
      reference:
        entity.priceBdt === null
          ? "তথ্য পাওয়া যায়নি"
          : `${entity.priceBdt} টাকা`,
      status: entity.verificationStatus,
    }
  }
  if ("facilityType" in entity) {
    return {
      kind: "facility" as const,
      name: entity.name,
      area: entity.upazilaName,
      reference: entity.dghsCode ?? entity.licenseNo ?? "—",
      status: entity.verificationStatus,
    }
  }
  if ("vehicleType" in entity) {
    return {
      kind: "ambulance" as const,
      name: entity.name,
      area: entity.upazilaName,
      reference: entity.vehicleType ?? entity.phonePrimary ?? "—",
      status: entity.verificationStatus,
    }
  }
  return {
    kind: "category" in entity ? ("test" as const) : ("specialty" as const),
    name: entity.name,
    area: "category" in entity ? entity.category : "সব উপজেলা",
    reference: entity.slug,
    status: "ACTIVE",
  }
}
