import { createContributeAction } from "@/lib/contribute-action"
import {
  ambulanceContributeSchema,
  doctorContributeSchema,
  facilityContributeSchema,
  pharmacyContributeSchema,
} from "@/validators/contribute.validator"

export const submitDoctorAction = createContributeAction(
  doctorContributeSchema,
  "ডাক্তার",
)

export const submitClinicAction = createContributeAction(
  facilityContributeSchema,
  "ক্লিনিক / ডায়াগনস্টিক",
)

export const submitBloodBankAction = createContributeAction(
  facilityContributeSchema,
  "ব্লাড ব্যাংক",
)

export const submitPharmacyAction = createContributeAction(
  pharmacyContributeSchema,
  "ফার্মেসি",
)

export const submitAmbulanceAction = createContributeAction(
  ambulanceContributeSchema,
  "অ্যাম্বুলেন্স সেবা",
)

