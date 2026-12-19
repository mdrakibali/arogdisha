import {
  MobileAuthorizationSchema,
  MobileCodeExchangeSchema,
  MobileRefreshSchema,
  MobileTokenResponseSchema,
} from "@arogdisha/contracts"
import { z } from "zod"

import { createApiClient, type ApiClientConfig } from "./client"

const path = "/api/v1/mobile-auth"

export function createMobileAuthClient(config: ApiClientConfig) {
  const anonymous = createApiClient({
    baseUrl: config.baseUrl,
    fetcher: config.fetcher,
    credentials: "omit",
  })
  const authenticated = createApiClient({ ...config, credentials: "omit" })

  return {
    authorizationUrl(input: z.input<typeof MobileAuthorizationSchema>) {
      const url = new URL(`${path}/authorize`, config.baseUrl)
      url.search = new URLSearchParams(
        MobileAuthorizationSchema.parse(input),
      ).toString()
      return url.href
    },
    exchange(input: z.input<typeof MobileCodeExchangeSchema>) {
      return anonymous.request(`${path}/exchange`, MobileTokenResponseSchema, {
        method: "POST",
        body: MobileCodeExchangeSchema.parse(input),
        redirect: "error",
      })
    },
    renew(input: z.input<typeof MobileRefreshSchema>) {
      return anonymous.request(`${path}/renew`, MobileTokenResponseSchema, {
        method: "POST",
        body: MobileRefreshSchema.parse(input),
        redirect: "error",
      })
    },
    revoke() {
      return authenticated.request(`${path}/session`, z.null(), {
        method: "DELETE",
        redirect: "error",
      })
    },
  }
}
