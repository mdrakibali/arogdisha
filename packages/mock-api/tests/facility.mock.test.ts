import { describe, expect, it } from "vitest"

import { FacilityDirectoryResponseSchema } from "@arogdisha/contracts"

import { getFacilityDirectory } from "../src/index"

describe("mock facility API", () => {
  it("validates mock output with the production contract schema", () => {
    expect(
      FacilityDirectoryResponseSchema.safeParse(getFacilityDirectory()).success,
    ).toBe(true)
  })
})
