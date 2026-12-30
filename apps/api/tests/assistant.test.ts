import { describe, expect, it, vi } from "vitest"

import {
  askModel,
  readModelAnswer,
} from "../src/modules/assistant/assistant-model"
import {
  hasEmergencySign,
  specialtiesFromWords,
} from "../src/modules/assistant/triage-rules"

const answer = {
  isEmergency: false,
  summary: "আপনার হাঁটুর সমস্যার জন্য অর্থোপেডিকস ডাক্তার দেখান।",
  specialties: ["orthopedics"],
  steps: ["পুরোনো এক্স-রে সঙ্গে নিন।", "দিনে দুটি প্যারাসিটামল খান।"],
  questionsForDoctor: ["কোন পরীক্ষা দরকার?"],
}

describe("assistant safety", () => {
  it.each([
    "হঠাৎ বুকে প্রচণ্ড ব্যথা, ঘাম হচ্ছে",
    "বাবা অজ্ঞান হয়ে গেছেন",
    "শ্বাস নিতে পারছি না",
    "মুখ একপাশে বেঁকে গেছে",
    "বাচ্চা কীটনাশক খেয়ে ফেলেছে",
    "আমার আর বাঁচতে ইচ্ছা করে না",
    "মায়ের প্রসব ব্যথা উঠেছে",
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
    expect(specialtiesFromWords("চোখে ঝাপসা দেখি", false)).toEqual([
      "ophthalmology",
    ])
    expect(specialtiesFromWords("অনেক চুলকানি", true)[0]).toBe("pediatrics")
    expect(specialtiesFromWords("শরীর দুর্বল লাগে", false)).toEqual(["medicine"])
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
