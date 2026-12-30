"use client"

import {
  ApiClientError,
  createMediaClient,
  createSocialClient,
} from "@arogdisha/api-client"

import { API_BASE_URL } from "@/lib/auth-client"

/**
 * The browser talks to the API itself here, so a list can refresh, and a tap
 * can answer, without loading the page again.
 */
export const socialClient = createSocialClient({ baseUrl: API_BASE_URL })
export const mediaClient = createMediaClient({ baseUrl: API_BASE_URL })

export function socialErrorMessage(error: unknown) {
  return error instanceof ApiClientError
    ? error.message
    : "যোগাযোগ করা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।"
}
