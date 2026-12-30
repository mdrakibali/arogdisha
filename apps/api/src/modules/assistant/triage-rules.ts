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

const SPECIALTY_WORDS: Record<string, RegExp> = {
  cardiology: /হৃদ|হার্ট|বুক ধড়ফড়|বুক ধড়|প্রেসার|উচ্চ রক্তচাপ|heart/i,
  "chest-diseases": /কাশি|হাঁপানি|শ্বাস|যক্ষ্মা|ফুসফুস|asthma|kashi/i,
  dermatology: /চুলকানি|চর্ম|ত্বক|র‍্যাশ|দাদ|ব্রণ|চুল পড়|অ্যালার্জি|chulkani/i,
  diabetology: /ডায়াবেটিস|সুগার|diabet|sugar/i,
  ent: /কান|নাক|গলা|টনসিল|সাইনাস|শুনতে/,
  gynecology:
    /মাসিক|গর্ভ|প্রেগন্যা|প্রসব|জরায়ু|সাদা স্রাব|বাচ্চা হচ্ছে না|pregnan|masik/i,
  nephrology: /কিডনি|প্রস্রাব কম|পা ফোলা|kidney/i,
  neurology: /মাথা ঘোর|মাইগ্রেন|ঝিনঝিন|অবশ|মাথা ?ব্যথা|স্নায়ু|matha/i,
  oncology: /ক্যান্সার|টিউমার|চাকা|cancer/i,
  ophthalmology: /চোখ|ঝাপসা|ছানি|chokh/i,
  orthopedics: /হাড়|ভাঙ|হাঁটু|কোমর|মচক|জয়েন্ট|haru|komor/i,
  "physical-medicine": /ঘাড়|বাত|কাঁধ|পিঠ ব্যথা|পিঠে ব্যথা|ফিজিওথেরাপি/,
  pediatrics: /শিশু|বাচ্চা|নবজাতক|baccha/i,
  psychiatry: /মন খারাপ|দুশ্চিন্তা|ঘুম আসে না|ঘুম হয় না|বিষণ্ন|ভয় লাগে|মানসিক|নেশা/,
  surgery: /পাইলস|হার্নিয়া|অ্যাপেনডি|পিত্ত|ফোড়া|মলদ্বার/,
  urology: /প্রস্রাব|মূত্র|প্রোস্টেট|prostate/i,
}

export function hasEmergencySign(text: string) {
  return EMERGENCY_SIGNS.some((pattern) => pattern.test(text))
}

export function specialtiesFromWords(text: string) {
  const slugs = Object.entries(SPECIALTY_WORDS)
    .filter(([, pattern]) => pattern.test(text))
    .map(([slug]) => slug)
  return slugs.length > 0 ? slugs.slice(0, 3) : ["medicine"]
}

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
