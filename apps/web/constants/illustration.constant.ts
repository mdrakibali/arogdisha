/**
 * Drawn scenes in `public/illustrations`. They are general drawings: never use
 * one as if it were a photo of a real place or person.
 */
export const ILLUSTRATIONS = {
  "home-hero": { width: 720, height: 520 },
  login: { width: 640, height: 620 },
  "community-cta": { width: 520, height: 250 },
  "banner-blood": { width: 640, height: 280 },
  "banner-broker": { width: 640, height: 280 },
  "banner-community": { width: 640, height: 280 },
  "banner-contribute": { width: 640, height: 280 },
  "banner-corrections": { width: 640, height: 280 },
  "banner-directory": { width: 640, height: 280 },
  "banner-doctors": { width: 640, height: 280 },
  "banner-emergency": { width: 640, height: 280 },
  "banner-guide": { width: 640, height: 280 },
  "banner-help": { width: 640, height: 280 },
  "banner-nearby": { width: 640, height: 280 },
  "banner-pharmacy": { width: 640, height: 280 },
  "banner-tests": { width: 640, height: 280 },
  "broker-ambulance": { width: 400, height: 300 },
  "broker-bed": { width: 400, height: 300 },
  "broker-medicine": { width: 400, height: 300 },
  "broker-test": { width: 400, height: 300 },
  "place-blood": { width: 640, height: 376 },
  "place-clinic": { width: 640, height: 376 },
  "place-hospital": { width: 640, height: 376 },
  "spot-done": { width: 360, height: 240 },
  "spot-empty": { width: 360, height: 240 },
  "spot-error": { width: 360, height: 240 },
  "spot-location": { width: 360, height: 240 },
  "spot-locked": { width: 360, height: 240 },
  "spot-lost": { width: 360, height: 240 },
  "spot-search": { width: 360, height: 240 },
  "step-arrive": { width: 400, height: 260 },
  "step-doctor": { width: 400, height: 260 },
  "step-pharmacy": { width: 400, height: 260 },
  "step-prepare": { width: 400, height: 260 },
  "step-test": { width: 400, height: 260 },
  "step-ticket": { width: 400, height: 260 },
} as const

export type IllustrationName = keyof typeof ILLUSTRATIONS
