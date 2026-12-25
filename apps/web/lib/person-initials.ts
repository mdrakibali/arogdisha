const TITLES =
  /^(ডা|ডাঃ|ডাক্তার|অধ্যাপক|অধ্যাপিকা|সহকারী|সহযোগী|প্রফেসর|মো|মোঃ|মোহাম্মদ|মোছা|মোছাঃ|মোসাঃ|এমডি|dr|prof|professor|associate|assistant|md|mst|mohammad|(\p{L}\.)+)$/iu

const segmenter = new Intl.Segmenter("bn", { granularity: "grapheme" })

const firstGrapheme = (word: string) =>
  [...segmenter.segment(word)][0]?.segment ?? ""

/** Initials without titles: "ডা. মোঃ আব্দুল করিম" becomes "আক". */
export function personInitials(name: string) {
  const words = name
    .replace(/[()]/g, " ")
    .split(/[\s.]+/)
    .filter(Boolean)
  const named = words.filter((word) => !TITLES.test(word))
  return (named.length ? named : words).slice(0, 2).map(firstGrapheme).join("")
}
