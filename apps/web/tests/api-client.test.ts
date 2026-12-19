import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const requestContext = vi.hoisted(() => ({
  cookieRows: [] as { name: string; value: string }[],
  origin: "http://127.0.0.1:3000",
}))

vi.mock("server-only", () => ({}))
vi.mock("next/headers", () => ({
  cookies: async () => ({ getAll: () => requestContext.cookieRows }),
  headers: async () => new Headers({ Origin: requestContext.origin }),
}))
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND")
  },
}))
vi.mock("next/cache", () => ({ refresh: vi.fn(), revalidatePath: vi.fn() }))

import { refresh, revalidatePath } from "next/cache"

import { updateProfileAction } from "@/actions/account.action"
import {
  authenticatedClients,
  getPublicData,
  publicDirectoryClient,
} from "@/lib/api-client"
import { parseApiOrigin, sessionCookieHeader } from "@/lib/api-configuration"
import { contributionInput } from "@/lib/contribution-input"
import { directoryQuery } from "@/lib/route-query"
import { getCurrentProfile } from "@/services/account.service"
import {
  getUpazilas,
  getSpecialties,
} from "@/services/directory-lookups.service"
import { getDoctors } from "@/services/doctor.service"
import { searchResultHref } from "@/lib/search-result-href"

const profile = {
  id: "local-user",
  name: "Local test",
  email: "local@example.invalid",
  role: "USER",
  status: "ACTIVE",
  permissions: [],
  createdAt: "2026-12-19T00:00:00.000Z",
}

function envelope<T>(data: T) {
  return {
    success: true,
    message: "ok",
    data,
    timestamp: "2026-12-19T00:00:00.000Z",
  }
}

function respond(data: unknown, status = 200) {
  return Response.json(data, { status })
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_API_URL", "http://127.0.0.1:8787")
  vi.stubEnv("NEXT_PUBLIC_WEB_URL", "http://127.0.0.1:3000")
  requestContext.cookieRows = []
  requestContext.origin = "http://127.0.0.1:3000"
  vi.mocked(refresh).mockClear()
  vi.mocked(revalidatePath).mockClear()
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe("Web API boundary", () => {
  it("opts only stable geography into the tagged native fetch cache", async () => {
    const fetcher = vi.fn<typeof fetch>(async () => respond(envelope([])))
    vi.stubGlobal("fetch", fetcher)
    await getUpazilas()
    await getSpecialties()
    const geography = fetcher.mock.calls[0][1]
    expect(geography).toMatchObject({
      next: { revalidate: 60, tags: ["arogdisha:upazilas"] },
    })
    expect(geography?.cache).toBeUndefined()
    expect(new Headers(geography?.headers).has("cookie")).toBe(false)
    expect(fetcher.mock.calls[1][1]?.cache).toBe("no-store")
  })

  it("validates configured origins and only accepts insecure HTTP on loopback", () => {
    expect(parseApiOrigin("https://api.example.test/").origin).toBe(
      "https://api.example.test",
    )
    expect(() => parseApiOrigin("http://api.example.test")).toThrow()
    expect(() => parseApiOrigin("https://name@api.example.test/")).toThrow()
    expect(() => parseApiOrigin("https://api.example.test/api")).toThrow()
  })

  it("keeps public requests anonymous and preserves filter and pagination metadata", async () => {
    const meta = {
      page: 2,
      limit: 20,
      total: 23,
      totalPages: 2,
      hasMore: false,
    }
    const fetcher = vi.fn<typeof fetch>(async () =>
      respond({ ...envelope([]), meta }),
    )
    vi.stubGlobal("fetch", fetcher)
    const result = await getDoctors({
      ...directoryQuery({ q: " test ", upazila: "sadar", page: "2" }),
      day: "SAT",
    })
    const [url, options] = fetcher.mock.calls[0]
    expect(new URL(String(url)).searchParams.get("q")).toBe("test")
    expect(new URL(String(url)).searchParams.get("day")).toBe("SAT")
    expect(options).toMatchObject({
      cache: "no-store",
      redirect: "manual",
      credentials: "omit",
    })
    expect(options?.signal).toBeInstanceOf(AbortSignal)
    expect(new Headers(options?.headers).has("Cookie")).toBe(false)
    expect(result.meta).toEqual(meta)
  })

  it("surfaces backend errors, malformed DTOs and redirect failures independently of empty data", async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        respond({ error: { code: "NOT_FOUND", message: "missing" } }, 404),
      )
      .mockResolvedValueOnce(respond(envelope([{ bad: true }])))
      .mockResolvedValueOnce(new Response(null, { status: 302 }))
      .mockResolvedValueOnce(respond(envelope([])))
    vi.stubGlobal("fetch", fetcher)
    const directory = publicDirectoryClient()
    await expect(getPublicData(directory.getHospital())).rejects.toThrow(
      "NOT_FOUND",
    )
    await expect(getPublicData(directory.getUpazilas())).rejects.toThrow(
      "invalid response",
    )
    await expect(directory.getUpazilas()).rejects.toMatchObject({
      code: "API_UNAVAILABLE",
    })
    await expect(directory.getUpazilas()).resolves.toMatchObject({ data: [] })
    expect(fetcher).toHaveBeenCalledTimes(4)
  })

  it("forwards one request cookie and rejects writes from an untrusted origin", async () => {
    const cookie = {
      name: "better-auth.session_token",
      value: "local-fixture+/=",
    }
    requestContext.cookieRows = [
      cookie,
      { name: "private", value: "keep-local" },
    ]
    expect(
      sessionCookieHeader([
        cookie,
        { ...cookie, name: "__Secure-better-auth.session_token" },
      ]),
    ).toBeUndefined()
    const fetcher = vi.fn<typeof fetch>(async () => respond(envelope(profile)))
    vi.stubGlobal("fetch", fetcher)
    const { account } = await authenticatedClients()
    await account.updateProfile({ name: profile.name })
    const forwarded = new Headers(fetcher.mock.calls[0][1]?.headers)
    expect(forwarded.get("Cookie")).toBe(
      "better-auth.session_token=local-fixture%2B%2F%3D",
    )
    expect(forwarded.get("Authorization")).toBeNull()
    expect(forwarded.get("Origin")).toBe(requestContext.origin)
    requestContext.origin = "https://other.example.test"
    await expect(
      (await authenticatedClients()).account.updateProfile({
        name: profile.name,
      }),
    ).rejects.toMatchObject({ statusCode: 403 })
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it("distinguishes expired and suspended sessions and gates a split-host configuration", async () => {
    requestContext.cookieRows = [
      { name: "better-auth.session_token", value: "local-fixture" },
    ]
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        respond({ error: { code: "UNAUTHORIZED", message: "expired" } }, 401),
      )
      .mockResolvedValueOnce(
        respond({ error: { code: "FORBIDDEN", message: "suspended" } }, 403),
      )
    vi.stubGlobal("fetch", fetcher)
    expect(await getCurrentProfile()).toEqual({ status: "signed-out" })
    expect(await getCurrentProfile()).toEqual({ status: "forbidden" })
    vi.stubEnv("NEXT_PUBLIC_WEB_URL", "https://web.example.test")
    expect(await getCurrentProfile()).toEqual({ status: "unavailable" })
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it("validates profile input and refreshes only after confirmed writes", async () => {
    requestContext.cookieRows = [
      { name: "better-auth.session_token", value: "local-fixture" },
    ]
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(respond(envelope(profile)))
      .mockResolvedValueOnce(respond(envelope(profile)))
      .mockResolvedValueOnce(
        respond({ error: { code: "FORBIDDEN", message: "forbidden" } }, 403),
      )
      .mockResolvedValueOnce(respond(envelope(profile)))
      .mockResolvedValueOnce(respond(envelope({ ...profile, name: "Updated" })))
    vi.stubGlobal("fetch", fetcher)
    const form = new FormData()
    form.set("displayName", "a")
    expect(await updateProfileAction({ success: false }, form)).toMatchObject({
      success: false,
      errors: { displayName: expect.any(Array) },
    })
    expect(refresh).not.toHaveBeenCalled()
    form.set("displayName", " Updated ")
    expect(await updateProfileAction({ success: false }, form)).toMatchObject({
      success: false,
      message: "forbidden",
    })
    expect(refresh).not.toHaveBeenCalled()
    expect(await updateProfileAction({ success: false }, form)).toMatchObject({
      success: true,
      inputs: { displayName: "Updated" },
    })
    expect(fetcher.mock.calls.at(-1)?.[1]?.body).toBe('{"name":"Updated"}')
    expect(refresh).toHaveBeenCalledOnce()
    expect(revalidatePath).toHaveBeenCalledExactlyOnceWith("/account")
  })

  it("forwards the challenge only on the intended write and sends JSON on a bodyless command", async () => {
    requestContext.cookieRows = [
      { name: "better-auth.session_token", value: "local-fixture" },
    ]
    const limiter = { error: { code: "TOO_MANY_REQUESTS", message: "retry" } }
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(respond(limiter, 429))
      .mockResolvedValueOnce(respond(envelope({ id: "review", deleted: true })))
    vi.stubGlobal("fetch", fetcher)
    const { community } = await authenticatedClients()
    await expect(
      community.submitReview(
        {
          targetType: "doctor",
          targetId: "3fab5d68-fd2d-42d9-8019-9e361c94b059",
          rating: 4,
          comment: "Local integration review",
        },
        "local-challenge",
      ),
    ).rejects.toMatchObject({ statusCode: 429, digest: "WEB_API_RATE_LIMIT" })
    expect(
      new Headers(fetcher.mock.calls[0][1]?.headers).get("X-Turnstile-Token"),
    ).toBe("local-challenge")
    await community.deleteMyReview("review")
    const options = fetcher.mock.calls[1][1]
    expect(options?.body).toBe("{}")
    expect(new Headers(options?.headers).get("Content-Type")).toBe(
      "application/json",
    )
    expect(new Headers(options?.headers).get("X-Turnstile-Token")).toBeNull()
  })

  it("maps API slugs and keeps unsupported staged inputs out of the payload", () => {
    const result = contributionInput("ambulance", {
      name: " Local fixture ",
      upazilaSlug: "haripur",
      sourceText: "local",
      publishedFareBdt: "",
      arbitrary: "must not appear",
    })
    expect(result).toMatchObject({
      success: true,
      data: {
        proposedPayload: { name: "Local fixture", upazilaSlug: "haripur" },
      },
    })
    if (result.success)
      expect(Object.keys(result.data.proposedPayload)).toEqual([
        "name",
        "upazilaSlug",
      ])
    expect(
      searchResultHref({
        id: "local",
        entityType: "blood_bank",
        title: "Local",
        subtitle: null,
        slug: "example-slug",
        upazila: null,
      }),
    ).toBe("/blood-banks/example-slug")
  })
})
