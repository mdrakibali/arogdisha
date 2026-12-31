import type { Bindings } from "../../types/env"
import { ApiError } from "../../utils/apiError"
import { logger } from "../../utils/logger"

const LARGEST = { width: 1200, height: 1500, fit: "scale-down" } as const

/** The person without the background. Nothing is written anywhere. */
export async function cutOutPerson(env: Bindings, photo: ArrayBuffer) {
  const failed = () =>
    ApiError.serviceUnavailable("ছবির পেছনের অংশ এখন কাটা যাচ্ছে না।")
  if (!env.IMAGES) throw failed()
  try {
    const result = await env.IMAGES.input(new Blob([photo]).stream())
      .transform({ ...LARGEST, segment: "foreground" })
      .output({ format: "image/webp", quality: 96 })
    return await result.response().arrayBuffer()
  } catch (error) {
    // The monthly allowance of the account can also run out.
    logger.warn("Photo cut-out failed", {
      reason: error instanceof Error ? error.message : "unknown",
    })
    throw failed()
  }
}
