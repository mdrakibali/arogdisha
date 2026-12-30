import { bindings, defineConfig, defineWorker } from "cf/config"

export default defineConfig({
  worker: defineWorker({
    name: "arogdisha-admin",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-18",
    // The API answers on this same host, so server requests must use its route.
    compatibilityFlags: ["global_fetch_strictly_public"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
    },
  }),
})
