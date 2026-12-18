import { createArogdishaAuthClient } from "@arogdisha/api-client"

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8787"

export const adminAuthClient = createArogdishaAuthClient(API_BASE_URL)

