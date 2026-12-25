/**
 * Coordinates read on 25 December 2026. `dghs` points come from the DGHS
 * facility registry profile of the same place, `osm` points from OpenStreetMap
 * (© OpenStreetMap contributors, ODbL). A place is absent when neither lists a
 * believable point: the registry puts Pirganj's complex in another district,
 * gives Haripur's as a whole number, and gives two Ranisankail clinics the same
 * point.
 */
const MAP_POINTS: Readonly<
  Record<string, { latitude: string; longitude: string; from: "dghs" | "osm" }>
> = {
  "thakurgaon-250-bed-general-hospital": {
    latitude: "26.030593",
    longitude: "88.475842",
    from: "osm",
  },
  "safe-blood-transfusion-250-bed-hospital": {
    latitude: "26.030593",
    longitude: "88.475842",
    from: "osm",
  },
  "ranisankail-upazila-health-complex": {
    latitude: "25.901054",
    longitude: "88.253975",
    from: "osm",
  },
  "baliadangi-upazila-health-complex": {
    latitude: "26.096495",
    longitude: "88.276745",
    from: "osm",
  },
  "thakurgaon-blood-bank-and-transfusion-center": {
    latitude: "26.031154",
    longitude: "88.473691",
    from: "dghs",
  },
  "bandhan-blood-bank-o-sanchalan-kendro": {
    latitude: "26.028690",
    longitude: "88.476670",
    from: "dghs",
  },
  "sondhani-blood-bank-and-transfusion-center-thakurgaon": {
    latitude: "26.028960",
    longitude: "88.476010",
    from: "dghs",
  },
  "grameen-eye-hospital-thakurgaon": {
    latitude: "26.041098",
    longitude: "88.492938",
    from: "osm",
  },
  "pirganj-diabetes-and-general-hospital-thakurgaon": {
    latitude: "25.856971",
    longitude: "88.359196",
    from: "dghs",
  },
  "mobarak-ali-eye-hospital-thakurgaon": {
    latitude: "25.859982",
    longitude: "88.358474",
    from: "dghs",
  },
  "momi-hospital-and-diagnostic-center-thakurgaon": {
    latitude: "26.096322",
    longitude: "88.276860",
    from: "dghs",
  },
  "rozina-diagnostic-centre-thakurgaon": {
    latitude: "25.834215",
    longitude: "88.124258",
    from: "dghs",
  },
}

/**
 * A point opens the exact place in Google Maps. Without one the link searches
 * by the English name, which is what each slug spells out.
 */
export function seedMapPoint(slug: string) {
  const point = MAP_POINTS[slug]
  const name = slug.replaceAll("-", " ")
  const query = point
    ? `${point.latitude},${point.longitude}`
    : name.includes("thakurgaon")
      ? name
      : `${name} thakurgaon`
  return {
    latitude: point?.latitude ?? null,
    longitude: point?.longitude ?? null,
    googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
  }
}
