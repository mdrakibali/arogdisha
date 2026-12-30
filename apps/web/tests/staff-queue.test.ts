import { describe, expect, it } from "vitest"

import { staffQueueUrl } from "../lib/staff-queue"

describe("staff links in notifications", () => {
  it("leads to the queue in Admin", () => {
    expect(staffQueueUrl("https://example.org", "reviews")).toBe(
      "https://admin.example.org/reviews",
    )
    expect(staffQueueUrl(undefined, "submissions")).toBe(
      "http://127.0.0.1:3001/submissions",
    )
  })

  it("knows no other page", () => {
    expect(staffQueueUrl("https://example.org", "contributors")).toBeNull()
    expect(staffQueueUrl("https://example.org", "//evil.test")).toBeNull()
  })
})
