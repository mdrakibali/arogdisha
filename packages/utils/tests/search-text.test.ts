import { describe, expect, it } from "vitest"

import { matchesSearch, soundPatterns } from "../src"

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
