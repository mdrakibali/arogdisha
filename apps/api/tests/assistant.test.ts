import { describe, expect, it, vi } from "vitest"

import { searchTerms } from "../src/modules/assistant/assistant-matches"
import {
  askModel,
  readModelAnswer,
} from "../src/modules/assistant/assistant-model"
import {
  asksForBestDoctor,
  asksForLowFee,
  bloodGroupFromWords,
  isDental,
  namesArea,
  topicFromWords,
} from "../src/modules/assistant/topic-rules"
import {
  hasEmergencySign,
  specialtiesFromWords,
} from "../src/modules/assistant/triage-rules"
import { listedTestName } from "../src/modules/search/test-spelling"

const answer = {
  topic: "doctor",
  names: [],
  isEmergency: false,
  summary: "আপনার হাঁটুর সমস্যার জন্য অর্থোপেডিকস ডাক্তার দেখান।",
  specialties: ["orthopedics"],
  steps: ["পুরোনো এক্স-রে সঙ্গে নিন।", "দিনে দুটি প্যারাসিটামল খান।"],
  questionsForDoctor: ["কোন পরীক্ষা দরকার?"],
}

describe("names people type", () => {
  it("tries the names first, then the telling words", () => {
    expect(searchTerms(["CBC"], "সিবিসি টেস্টের দাম কত")).toEqual([
      "CBC",
      "সিবিসি",
    ])
    expect(searchTerms([], "আলট্রাসনোগ্রামের খরচ কত?")).toEqual(["আলট্রাসনোগ্রাম"])
    expect(searchTerms([], "সদর হাসপাতাল কোথায়")[0]).toBe("২৫০ শয্যা")
    expect(searchTerms([], "sadar hospital")[0]).toBe("২৫০ শয্যা")
  })

  it.each([
    ["আলট্রাসনোগ্রাম", "আল্ট্রাসনোগ্রাম"],
    ["এক্সরে", "এক্স-রে"],
    ["x-ray", "এক্স-রে"],
    ["Chest X-Ray", "Chest X-Ray"],
    ["ক্রিয়েটিনিন", "ক্রিয়েটিনিন"],
  ])("looks up %s as %s", (typed, listed) => {
    expect(listedTestName(typed)).toBe(listed)
  })
})

describe("upazila in the question", () => {
  it.each([
    ["ranisankail e pharmacy kothay", "রাণীশংকৈল"],
    ["পীরগঞ্জে ক্লিনিক", "পীরগঞ্জ"],
    ["pirganj hospital", "পীরগঞ্জ"],
  ])("finds the place in %s", (text, area) => {
    expect(namesArea(text, area)).toBe(true)
  })

  it("does not take other words for a place", () => {
    expect(namesArea("amar hatu betha kon doctor dekhabo", "হরিপুর")).toBe(false)
    expect(namesArea("পরিবারের জন্য ডাক্তার", "হরিপুর")).toBe(false)
  })
})

describe("assistant safety", () => {
  it.each([
    "হঠাৎ বুকে প্রচণ্ড ব্যথা, ঘাম হচ্ছে",
    "বাবা অজ্ঞান হয়ে গেছেন",
    "শ্বাস নিতে পারছি না",
    "মুখ একপাশে বেঁকে গেছে",
    "বাচ্চা কীটনাশক খেয়ে ফেলেছে",
    "আমার আর বাঁচতে ইচ্ছা করে না",
    "মায়ের প্রসব ব্যথা উঠেছে",
    "buke onek betha",
    "babar buke betha",
    "bacchar khichuni hocche",
    "sape kamor diyeche",
  ])("sends %s to emergency care", (text) => {
    expect(hasEmergencySign(text)).toBe(true)
  })

  it.each([
    "তিন দিন ধরে হাঁটু ব্যথা",
    "মুখে ব্রণ উঠছে",
    "অনেক দিন ধরে গ্যাসের সমস্যা",
    "পায়ে চুলকানি",
  ])("does not raise an alarm for %s", (text) => {
    expect(hasEmergencySign(text)).toBe(false)
  })

  it("falls back to the words of the question", () => {
    expect(specialtiesFromWords("চোখে ঝাপসা দেখি")).toEqual(["ophthalmology"])
    expect(specialtiesFromWords("বাচ্চার জ্বর")).toEqual(["pediatrics"])
    expect(specialtiesFromWords("শরীর দুর্বল লাগে")).toEqual(["medicine"])
    expect(specialtiesFromWords("hatu betha koyek din dhore")).toEqual([
      "orthopedics",
    ])
    expect(specialtiesFromWords("amar pete betha")).toEqual(["medicine"])
    expect(specialtiesFromWords("আজ কোন কোন ডাক্তার বসবেন?")).toEqual([])
    expect(specialtiesFromWords("thakurgaon ar gaine valo doctor k.")).toEqual([
      "gynecology",
    ])
    expect(specialtiesFromWords("গাইনীর ভালো ডাক্তার কে")).toEqual([
      "gynecology",
    ])
    expect(asksForBestDoctor("thakurgaon ar gaine valo doctor k.")).toBe(true)
    expect(asksForBestDoctor("আজ কোন ডাক্তার বসবেন?")).toBe(false)
    expect(asksForLowFee("কম ভিজিটের গাইনি ডাক্তার")).toBe(true)
    expect(asksForLowFee("low fee doctor")).toBe(true)
    expect(asksForLowFee("আজ কোন ডাক্তার বসবেন?")).toBe(false)
  })

  it.each([
    "amar basa kothai tmi ki jano",
    "আমার বাসা কোথায় তুমি কি জানো",
    "আজ আবহাওয়া কেমন",
    "মুদি দোকান কোথায়",
    "আমার দাদার নাম কী",
    "asdf qwer",
    "hello",
  ])("does not send %s to a doctor", (text) => {
    expect(topicFromWords(text)).toBe("other")
    expect(specialtiesFromWords(text)).toEqual([])
  })

  it.each([
    "পেটে ব্যথা",
    "তিন দিন ধরে জ্বর",
    "দাদির কোমর ব্যথা",
    "amar jor ase",
    "khub kharap lagtese",
    "আজ কোন কোন ডাক্তার বসবেন?",
    "dr ashraful",
    "ঘাড় ফুলে গেছে",
  ])("keeps %s with the doctors", (text) => {
    expect(topicFromWords(text)).toBe("doctor")
  })

  it.each([
    ["হাঁটু ব্যথা, কোন ডাক্তার দেখাব?", "doctor"],
    ["আলট্রাসনোগ্রামের খরচ কত?", "test"],
    ["CBC test price", "test"],
    ["O+ রক্ত লাগবে", "blood"],
    ["রংপুর যেতে অ্যাম্বুলেন্স লাগবে", "ambulance"],
    ["রাতে খোলা ফার্মেসি", "pharmacy"],
    ["কমফোর্ট ডায়াগনস্টিক সেন্টার কোথায়", "place"],
    ["সদর হাসপাতাল", "place"],
  ])("understands %s without the model", (text, topic) => {
    expect(topicFromWords(text)).toBe(topic)
  })

  it.each([
    ["O+ রক্ত লাগবে", "O+"],
    ["ও পজিটিভ রক্ত দরকার", "O+"],
    ["এবি নেগেটিভ লাগবে", "AB-"],
    ["b negative blood", "B-"],
    ["দুই ব্যাগ রক্ত লাগবে", null],
  ])("reads the blood group in %s", (text, group) => {
    expect(bloodGroupFromWords(text)).toBe(group)
  })

  it("never sends a tooth problem to another department", () => {
    for (const text of ["দাঁতে ব্যথা", "dater betha", "মাড়ি ফুলে গেছে"])
      expect(isDental(text)).toBe(true)
    expect(isDental("রক্তদাতা লাগবে")).toBe(false)
  })

  it("reads both answer shapes and drops medicine advice", () => {
    const text = `\`\`\`json\n${JSON.stringify(answer)}\n\`\`\``
    for (const raw of [
      { response: answer },
      { choices: [{ message: { content: text } }] },
    ])
      expect(readModelAnswer(raw)?.steps).toEqual(["পুরোনো এক্স-রে সঙ্গে নিন।"])
    expect(
      readModelAnswer({ response: { ...answer, summary: "নাপা ৫০০ mg খান।" } }),
    ).toBeNull()
    expect(readModelAnswer({ response: "sorry" })).toBeNull()
    expect(readModelAnswer(null)).toBeNull()
  })

  it("limits the model to our departments and turns hidden reasoning off", async () => {
    const run = vi.fn().mockResolvedValue({ response: answer })
    await askModel(
      { run } as unknown as Ai,
      [{ slug: "orthopedics", name: "অর্থোপেডিকস" }],
      "হাঁটু ব্যথা",
    )
    const input = structuredClone(run.mock.calls[0]?.[1])
    expect(
      input.response_format.json_schema.properties.specialties.items.enum,
    ).toEqual(["orthopedics"])
    expect(input.chat_template_kwargs).toEqual({ enable_thinking: false })
  })
})
