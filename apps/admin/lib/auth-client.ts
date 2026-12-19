import { createArogdishaAuthClient } from "@arogdisha/api-client"

const LOCAL_API_URL = "http://127.0.0.1:8787"

// A production build must be given the API origin explicitly; it never falls
// back to localhost. An empty base URL makes sign-in fail visibly instead of
// silently targeting a developer machine.
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "production" ? "" : LOCAL_API_URL)

export const adminAuthClient = createArogdishaAuthClient(API_BASE_URL)
