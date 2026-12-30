import { CARD_TEMPLATES } from "@/constants/donor-card.constant"
import type {
  CardPhoto,
  CardTemplateId,
  DonorCardDetails,
} from "@/types/donor-card.type"
import { trimPerson } from "./person"

/** Computer-made faces, never a real donor. The same ones as on the home page. */
const FACES = ["a", "b", "c"] as const

let people: Promise<readonly CardPhoto[]> | undefined

async function load(face: string): Promise<CardPhoto> {
  const image = new Image()
  image.src = `/images/donor-card/demo-${face}.webp`
  await image.decode()
  const source = await createImageBitmap(image)
  const area = { x: 0, y: 0, width: source.width, height: source.height }
  return {
    source,
    area,
    person: await trimPerson(source, source, area),
    demo: true,
  }
}

/** The people that show what a design looks like with a photo in it. */
export function loadDemoPeople() {
  people ??= Promise.all(FACES.map(load))
  // A failed download is asked for again the next time.
  people.catch(() => {
    people = undefined
  })
  return people
}

/** The same person for one design everywhere; the donor's own photo wins. */
export function withDemo(
  details: DonorCardDetails,
  template: CardTemplateId,
  people: readonly CardPhoto[],
): DonorCardDetails {
  if (details.photo || !people.length) return details
  const at = CARD_TEMPLATES.findIndex(({ id }) => id === template)
  return { ...details, photo: people[at % people.length] ?? null }
}
