import { AdminBloodBankServicesUpdateSchema } from "@arogdisha/contracts"
import { z } from "zod"

import { parseAmount } from "@/lib/form-values"

const service = AdminBloodBankServicesUpdateSchema.shape.services.element.shape

/** One typed row of the services list. An empty fee means "not known". */
export const serviceRowSchema = z.object({
  name: service.serviceName,
  fee: z
    .string()
    .transform(parseAmount)
    .pipe(service.serviceFeeBdt)
    .transform((fee) => fee ?? ""),
})
