/** Signs that must send a person to emergency care before anything else. */
const EMERGENCY_SIGNS = [
  /বুকে?র?\s*(মাঝ|বাম|বাঁ)?[^।]{0,20}(তীব্র|প্রচণ্ড|প্রচন্ড|অসহ্য|চাপ|চেপে)/,
  /(তীব্র|প্রচণ্ড|প্রচন্ড|অসহ্য)[^।]{0,15}বুক/,
  /শ্বাস[^।]{0,20}(নিতে পার|কষ্ট|বন্ধ|আটক)|দম\s*(বন্ধ|আটক)/,
  /অজ্ঞান|জ্ঞান\s*(নেই|হারি|ফির)|অচেতন|সাড়া\s*(দিচ্ছে না|নেই)/,
  /(মুখ|হাত|পা|এক\s*পাশ)[^।]{0,20}(বেঁকে|অবশ|প্যারালাইস)|কথা\s*জড়ি|স্ট্রোক/,
  /খিঁচুনি/,
  /(রক্ত|রক্তক্ষরণ)[^।]{0,20}(বন্ধ হচ্ছে না|থামছে না|অনেক|প্রচুর)|প্রচুর\s*রক্ত|রক্ত\s*বমি/,
  /বিষ\s*(খে|পান)|কীটনাশক|সাপে|সাপের\s*কামড়|বিদ্যুৎস্পৃষ্ট|কারেন্টে?র?\s*শক|পানিতে\s*ডুবে/,
  /আত্মহত্যা|মরে\s*যেতে|নিজেকে\s*(শেষ|মেরে)|বাঁচতে\s*(চাই|ইচ্ছা)/,
  /(সড়ক\s*)?দুর্ঘটনা|এক্সিডেন্ট|আগুনে\s*পু|মাথায়\s*(আঘাত|চোট)/,
  /(গর্ভ|প্রসব|প্রেগন্যা)[^।]{0,40}(রক্ত|তীব্র|খিঁচুনি|পানি ভাঙ)|প্রসব\s*(ব্যথা|বেদনা)/,
  /chest pain|can'?t breathe|unconscious|stroke|seizure|poison|snake\s*bite|suicid/i,
  /khi(c|ch)uni|bish\s*kh|sh?ape?r?\s*(kamor|kat)|accident|rokto?\s*bomi|onek\s*rokto|dom\s*(bondho|atke)|gyan\s*(nai|nei|hara)/i,
  /buk(e|er)?\s*(onek|khub|khoob|prochondo|prochur|tibro)?\s*(betha|batha|bytha|chap)|shash?\s*(koshto|kosto|nite)|oggan|agyan/i,
]

const LETTER = "[\\p{L}\\p{M}]"
/** Finds words at their start, so "দোকান" is not about a কান (ear). */
const startsWith = (words: string) =>
  new RegExp(`(?<!${LETTER})(?:${words})`.normalize("NFC"), "iu")
/** For short words: only an ordinary ending may follow. */
const short = (words: string) =>
  `(?:${words})(?:ে|ের|য়|র|টা|টি|e|er|y|r)?(?!${LETTER})`

const SPECIALTY_WORDS: Record<string, RegExp> = {
  cardiology: startsWith(
    "হৃদ|হার্ট|বুক ধড়|প্রেসার|উচ্চ রক্তচাপ|কার্ডিও|heart|pressure|presar|cardio",
  ),
  "chest-diseases": startsWith(
    "কাশি|হাঁপানি|শ্বাস|যক্ষ্মা|ফুসফুস|বক্ষব্যাধি|বক্ষ|asthma|kashi|hapani|chest|bokkho|fushfush",
  ),
  dermatology: startsWith(
    `চুলকা|চর্ম|ত্বক|র‍্যাশ|ব্রণ|চুল পড়|অ্যালার্জি|এলার্জি|ডার্মা|${short("দাদ")}|chulka|chormo|allerg|elarji|skin|derma`,
  ),
  diabetology: startsWith("ডায়াবেটিস|ডায়াবেটিক|সুগার|হরমোন|diabet|sugar|hormon"),
  ent: startsWith(
    `${short("কান|নাক|গলা|kan|nak|gola")}|টনসিল|সাইনাস|শুনতে|tonsil|sinus|ent\\b`,
  ),
  gynecology: startsWith(
    "গাইনি|গাইনী|গাইনোকোলজি|প্রসূতি|স্ত্রী ?রোগ|মেয়েদের|মহিলাদের|মাসিক|গর্ভ|প্রেগন্যা|প্রসব|জরায়ু|সাদা স্রাব|বাচ্চা হচ্ছে না|gaine?|gaini|gayne?|gayni|gynae?|gyne?|gynoc?|obs\\b|prosuti|stri ?rog|pregnan|masik|gorbho",
  ),
  medicine: startsWith(
    "মেডিসিন|সাধারণ ডাক্তার|ফিজিশিয়ান|medicine|medicin|physician",
  ),
  nephrology: startsWith("কিডনি|প্রস্রাব কম|পা ফোলা|নেফ্রো|kidn|nephro"),
  neurology: startsWith(
    "মাথা ঘোর|মাথা ?ব্যথা|মাথার যন্ত্রণা|মাইগ্রেন|ঝিনঝিন|অবশ|স্নায়ু|নিউরো|matha|migra|neuro",
  ),
  oncology: startsWith(
    `ক্যান্সার|টিউমার|অনকো|${short("চাকা")}|cancer|tumou?r|onco`,
  ),
  ophthalmology: startsWith(
    `চোখ|ঝাপসা|ছানি|চক্ষু|${short("chokh?|cokh")}|eye\\b|ophthal`,
  ),
  orthopedics: startsWith(
    "হাড়|ভাঙ|ভেঙ|হাঁটু|হাটু|কোমর|মচক|জয়েন্ট|অর্থো|hatt?u|haru(?!n)|komor|joint|ortho|bone",
  ),
  "physical-medicine": startsWith(
    `ঘাড়|কাঁধ|পিঠ ব্যথা|পিঠে ব্যথা|ফিজিওথেরাপি|ফিজিক্যাল|${short("বাত")}|physiotherap|physical`,
  ),
  pediatrics: startsWith(
    "শিশু|বাচ্চা|নবজাতক|পেডিয়া|bach?cha|shishu|child|pediat",
  ),
  psychiatry: startsWith(
    "মন খারাপ|দুশ্চিন্তা|ঘুম আসে না|ঘুম হয় না|বিষণ্ন|ভয় লাগে|মানসিক|সাইকি|নেশা|ghum (?:ase|hoy) na|mon kharap|depress|psych|mental",
  ),
  surgery: startsWith(
    "পাইলস|হার্নিয়া|অ্যাপেনডি|পিত্ত|ফোড়া|মলদ্বার|সার্জারি|সার্জন|piles|hernia|appendi|surg",
  ),
  urology: startsWith(
    "প্রস্রাব|প্রসাব|মূত্র|প্রোস্টেট|ইউরো|prostat|prosrab|prosab|urolog",
  ),
}

/** An illness or complaint that names no department. */
const COMPLAINT = startsWith(
  [
    "ব্যথা|ব্যাথা|বেদনা|যন্ত্রণা|জ্বালা|জ্বর|বমি|পায়খানা|ডায়রিয়া|আমাশয়|কোষ্ঠ|গ্যাস|অ্যাসিডিটি|বদহজম",
    "দুর্বল|ক্লান্ত|অসুস্থ|অসুখ|রোগ|শরীর|খারাপ লাগ|ফুলে|ফোলা|সর্দি|ঠান্ডা লা|ঠাণ্ডা লা|টাইফয়েড|ডেঙ্গু|জন্ডিস|লিভার",
    "ঘুম|রুচি|ওজন|ক্ষত|কেটে|পুড়ে|কামড়|আঘাত|মাথা|রক্তশূন্য|রক্তচাপ|চিকিৎস|কষ্ট",
    short("পেট|হাত|পা|বুক|মুখ|জিহ্বা|আঙুল"),
    "b[eay]+tha|bomi|gastri[ck]|diarrh?ea|fever|pain|durbol|dur?bol|o(?:s|sh)ustho|osukh|kharap lag|sordi|typhoid|dengue|jaundice|jondis|liver|chikits|sick|disease",
    short("jor|jbor|jwor|gas|pet|rog|rogi|so?rir|shorir|hat|pa|buk|ill"),
  ].join("|"),
)

const DOCTOR = startsWith(
  `ডাক্তার|ডক্টর|ডাঃ|ডা\\.|ডাঃ|বিশেষজ্ঞ|চেম্বার|সিরিয়াল|do[ck]tor|da[ck]tar|specialist|chamber|serial|${short("dr")}`,
)

export function hasEmergencySign(text: string) {
  return EMERGENCY_SIGNS.some((pattern) => pattern.test(text))
}

/** Empty when the text describes no health problem. */
export function specialtiesFromWords(text: string) {
  const written = text.normalize("NFC")
  const slugs = Object.entries(SPECIALTY_WORDS)
    .filter(([, pattern]) => pattern.test(written))
    .map(([slug]) => slug)
  if (slugs.length > 0) return slugs.slice(0, 3)
  return COMPLAINT.test(written) ? ["medicine"] : []
}

export const isAboutDoctor = (text: string) =>
  DOCTOR.test(text.normalize("NFC")) || specialtiesFromWords(text).length > 0

export const EMERGENCY_STEPS = [
  "এখনই ৯৯৯ নম্বরে ফোন করুন অথবা কাছের হাসপাতালের জরুরি বিভাগে যান।",
  "রোগীকে একা রাখবেন না, একজন সঙ্গে থাকুন।",
  "নিজে গাড়ি চালিয়ে যাবেন না। অ্যাম্বুলেন্স বা অন্য কারও সাহায্য নিন।",
  "আগের প্রেসক্রিপশন ও চলমান ওষুধের তালিকা সঙ্গে নিন।",
]

export const GENERAL_STEPS = [
  "সমস্যা কবে শুরু হয়েছে ও কখন বাড়ে, লিখে রাখুন।",
  "আগের প্রেসক্রিপশন ও টেস্টের রিপোর্ট সঙ্গে নিন।",
  "যাওয়ার আগে চেম্বারে ফোন করে সময় ও সিরিয়াল জেনে নিন।",
  "হঠাৎ অবস্থা খারাপ হলে অপেক্ষা না করে জরুরি বিভাগে যান।",
]
