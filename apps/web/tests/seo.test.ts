import { describe, expect, it } from "vitest"

import { serializeJsonLd } from "@/lib/seo"

describe("serializeJsonLd", () => {
  it("escapes < so untrusted text cannot close the script tag", () => {
    const out = serializeJsonLd({
      "@type": "Physician",
      name: "Dr. A </script><script>alert(1)</script>",
    })
    expect(out).not.toContain("</script>")
    expect(out).toContain("\\u003c/script>")
  })
})
