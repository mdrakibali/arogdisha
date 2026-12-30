# ADR-0009: Cut the Donor Out of the Photo with Cloudflare Images

- **ADR Identifier:** ADR-0009
- **Title:** Cut the Donor Out of the Photo with Cloudflare Images
- **Status:** ACCEPTED (implemented locally)
- **Date:** 2026-12-30

---

## Context

The new donor card designs place the donor in front of the lettering. That needs a photo without its background. The card page works without a login and stored nothing on a server until now.

## Decision

- `POST /api/v1/donor-card/cutout` takes one JPEG of at most 1 MB and returns the person as WebP on a transparent ground. It uses the `IMAGES` binding with `segment: "foreground"`.
- The browser shrinks the cropped photo to 1200 px before sending it. Nothing is stored, logged or cached.
- `LIMIT_CUTOUT` allows six requests a minute for each visitor.
- When the service fails or its allowance is used up, the API answers 503 and the card shows the uncut photo in an arch. The donor can also choose to keep the background.
- The page says that the photo goes to our server once and is not kept. The privacy page says the same.
- The designs show three sample people until a blood group is chosen. A finished card without a photo carries the blood group instead of a face that is not the donor's own.

## Alternatives Considered

1. **A model in the browser:** 5 to 40 MB to download, and slow on the phones our visitors use.
2. **A paid cut-out service:** sends faces to another company and costs money for each photo.
3. **No cut-out:** the designs with the donor in front would not work.

## Consequences

- The free plan of Cloudflare Images allows about 5,000 transformations a month. After that the cards still work, without the cut-out.
- The API accepts `image/jpeg` for this one path only.

## Fonts and pictures

- Card lettering: Baloo Da 2, the font of the site, at the owner's request.
- Sample people (`public/images/donor-card/demo-*.webp`) are computer-made and are not real donors.

## Validation Requirements

- API tests for the size, type and rate limits and for a failing service.
- A browser run with a cut photo, an uncut photo and no photo. Done locally on 2026-12-30.
