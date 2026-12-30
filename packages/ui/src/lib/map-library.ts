import "maplibre-gl/dist/maplibre-gl.css"
import { Map as MapLibreMap, setWorkerUrl, type MapOptions } from "maplibre-gl"
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url"

/** Free OpenStreetMap tiles without a key or a visitor limit. */
const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty"
/** The view a map opens with: Thakurgaon town. */
export const TOWN = { center: [88.474, 26.033] as [number, number], zoom: 13 }

setWorkerUrl(workerUrl)

/** A map of the town. The library is large: import this file lazily. */
export const createTownMap = (
  container: HTMLElement,
  options?: Partial<MapOptions>,
) =>
  new MapLibreMap({
    container,
    style: STYLE_URL,
    ...TOWN,
    attributionControl: false,
    ...options,
  })

/** Bengali names first. Returns the lowest label layer, for lines below it. */
export function showBengaliNames(map: MapLibreMap) {
  let firstLabel: string | undefined
  for (const layer of map.getStyle().layers) {
    if (layer.type !== "symbol") continue
    firstLabel ??= layer.id
    if (layer.layout?.["text-field"] && !layer.id.includes("shield"))
      map.setLayoutProperty(layer.id, "text-field", [
        "coalesce",
        ["get", "name:bn"],
        ["get", "name"],
      ])
  }
  return firstLabel
}
