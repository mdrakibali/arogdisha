export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const

export type BloodGroup = (typeof BLOOD_GROUPS)[number]

/** Whose red cells a patient of the group can normally receive. */
export const RED_CELL_DONORS: Record<BloodGroup, readonly BloodGroup[]> = {
  "A+": ["A+", "A-", "O+", "O-"],
  "A-": ["A-", "O-"],
  "B+": ["B+", "B-", "O+", "O-"],
  "B-": ["B-", "O-"],
  "AB+": BLOOD_GROUPS,
  "AB-": ["AB-", "A-", "B-", "O-"],
  "O+": ["O+", "O-"],
  "O-": ["O-"],
}

/** Blood centres in Bangladesh ask for four months between donations. */
export const DONATION_GAP_DAYS = 120
