import { describe, expect, it } from "vitest"

import { filterBySearch, matchesSearch, soundPatterns } from "../src"

describe("Bangla and Banglish search", () => {
  it.each([
    ["ডাঃ আইরিস রহমান", "iris rahman"],
    ["ডাঃ আইরিস রহমান", "dr. rohman"],
    ["ডাঃ মোঃ জাহাঙ্গীর আলম", "jahangir"],
    ["ডাঃ কৃষ্ণ রায়", "krishna"],
    ["ডাঃ মোঃ তহিদুর রহমান (তৌহিদ)", "touhid"],
    ["ডাঃ মোঃ ফারুকুল হাসান (তুষার)", "faruk"],
    ["হৃদরোগ", "heart doctor"],
    ["অর্থোপেডিকস", "harer daktar"],
    ["অর্থোপেডিকস", "হাড়ের ডাক্তার"],
    ["চক্ষু রোগ", "chokher doctor"],
    ["শিশু রোগ", "shishu"],
    ["শিশু রোগ", "bacchar doctor"],
    ["চর্ম ও যৌন", "skin"],
    ["গাইনি ও প্রসূতি", "gaini"],
    ["নিউরোলজি", "neurology"],
    ["ব্যথা ও ফিজিক্যাল মেডিসিন", "medicine"],
    ["মেসার্স হামজা ফার্মেসী", "hamza pharmacy"],
    ["মেসার্স হামজা ফার্মেসী", "ফার্মেসি"],
    ["গ্রীন ডায়াগনস্টিক সেন্টার", "green diagnostic center"],
    ["নিউ আইডিয়াল হাসপাতাল", "new ideal hospital"],
    ["ঠাকুরগাঁও ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার", "thakurgaon blood bank"],
    ["রাণীশংকৈল মা ও শিশু হাসপাতাল", "ranisankail"],
    ["রাণীশংকৈল মা ও শিশু হাসপাতাল", "ranishongkoil"],
    ["আল্ট্রাসনোগ্রাম: পুরো পেট (Whole Abdomen)", "ultrasonogram"],
    ["ডেঙ্গু এনএস১ অ্যান্টিজেন (Dengue NS1)", "dengu"],
    ["ডিজিটাল এক্স-রে: হাঁটু (Knee Joint)", "hatur xray"],
  ])("finds %s with %s", (name, query) => {
    expect(matchesSearch(name, query)).toBe(true)
  })

  it.each([
    ["ডাঃ এ. এস. এম. ফিদা হাসান", "shishu"],
    ["ডাঃ কমলা কান্ত বর্ম্মন", "kamal hossain"],
    ["ডাঃ মোঃ আব্দুল মতিন", "rahman"],
    ["মেডিসিন", "heart"],
    ["ডাঃ এনামুল হক", "fararaf"],
  ])("does not find %s with %s", (name, query) => {
    expect(matchesSearch(name, query)).toBe(false)
  })

  const DEPARTMENTS = {
    emergency: "জরুরি বিভাগ",
    outdoor: "বহির্বিভাগ (আউটডোর)",
    gaini: "গাইনি ও প্রসূতি বিভাগ",
    indoor: "অন্তঃবিভাগ (ভর্তি রোগী)",
    pathology: "প্যাথলজি শাখা",
    epi: "ইপিআই (টিকা) কেন্দ্র",
    dots: "ডটস কর্নার (যক্ষ্মা ও কুষ্ঠ)",
    child: "শিশু রোগ সেবা (আইএমসিআই)",
    ort: "ওআরটি কর্নার (ডায়রিয়া)",
    nutrition: "পুষ্টি কর্নার",
    ncd: "এনসিডি কর্নার (ডায়াবেটিস ও রক্তচাপ)",
    teen: "কিশোর-কিশোরী কর্নার",
    occ: "ওসিসি (নারী ও শিশু নির্যাতন)",
    tele: "টেলিমেডিসিন",
    welfare: "সমাজসেবা কার্যালয়",
  } as const
  const found = (query: string) =>
    filterBySearch(Object.values(DEPARTMENTS), (name) => name, query)

  it.each([
    ["emergency", ["emergency", "emer", "joruri", "jor"]],
    ["outdoor", ["outdoor", "bohirbibhag", "bohir"]],
    ["gaini", ["gai", "gaini", "delivery", "prosuti"]],
    ["indoor", ["indoor", "vorti", "bhor"]],
    ["pathology", ["pat", "pathology", "lab"]],
    ["epi", ["tika", "vaccine", "epi"]],
    ["dots", ["tb", "jokkha", "dots"]],
    ["child", ["shi", "shishu", "sisu", "bacchar"]],
    ["ort", ["diarrhea", "dairia"]],
    ["nutrition", ["pus", "pushti", "nutrition"]],
    ["ncd", ["ncd", "pressure", "diabetes", "rokto chap"]],
    ["teen", ["kis", "kishor"]],
    ["occ", ["occ", "nirjaton"]],
    ["tele", ["tele", "telemedicine"]],
    ["welfare", ["somaj seba", "somajseba", "karjaloy"]],
  ] as const)("finds the %s department while it is typed", (key, queries) => {
    for (const query of queries)
      expect(found(query), query).toContain(DEPARTMENTS[key])
  })

  it("narrows the list as the word grows", () => {
    expect(found("e")).toEqual(Object.values(DEPARTMENTS))
    expect(found("epi")).toEqual([DEPARTMENTS.epi])
    expect(found("kishori")).toEqual([DEPARTMENTS.teen])
    expect(found("vaccine")).toEqual([DEPARTMENTS.epi])
    expect(found("xray")).toEqual([])
    expect(found("zzzqqq")).toEqual([])
  })

  it("leaves short forms and very short Bangla to the exact search", () => {
    expect(soundPatterns("CBC")).toEqual([])
    expect(soundPatterns("কান")).toEqual([])
    expect(soundPatterns("doctor")).toEqual([])
  })

  it.each(["রহমান[", "রহমান\\\\", "rahman(", "রহমান*+?", "x{2,1}", "[z-a]"])(
    "reads %s without breaking the pattern",
    (query) => {
      for (const pattern of soundPatterns(query))
        expect(() => new RegExp(pattern)).not.toThrow()
      expect(() => matchesSearch("ডাঃ রহমান", query)).not.toThrow()
    },
  )
})
