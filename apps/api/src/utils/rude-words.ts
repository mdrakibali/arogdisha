/**
 * Accusations and abuse, in Bengali, Banglish and English. A text with one of
 * these waits for an admin; it is not deleted. An entry is a piece of a regular
 * expression and also covers its endings, so "কুত্তা" finds "কুত্তার বাচ্চা".
 *
 * Words with an everyday meaning here stay out: "কুকুর" is in every question
 * about a dog bite, "chuti" is a day off, "চোদ্দ" is fourteen, and "যৌন রোগ"
 * is a department.
 */
const LISTS = {
  accusation: `
    দালাল, দালালি, চোর, চুরি, বাটপার, বাটপারি, প্রতারক, প্রতারণা, ভুয়া, ঘুষ, ঘুষখোর,
    খুনি, খুন, হত্যা, ধর্ষ[\\p{L}\\p{M}]*, যৌন(?!\\s*(?:রোগ|স্বাস্থ্য|সমস্যা)), হয়রানি, ডাকাত, চাঁদাবাজ, চাঁদাবাজি,
    সন্ত্রাসী, গুন্ডা, গুণ্ডা, গুন্ডামি, জালিয়াত, জালিয়াতি, ধাপ্পাবাজ, ঠকবাজ, ধান্দাবাজ,
    দুর্নীতিবাজ, দুর্নীতি, মিথ্যাবাদী, টাউট, লুটেরা, লুটপাট, পকেটমার, কেলেঙ্কারি, ভণ্ড, ভন্ড,
    অর্থলোভী, রোগীখেকো, কসাই, মাফিয়া, ব্ল্যাকমেইল, জিম্মি, হুমকি, অপরাধী, দুষ্কৃতকারী,
    অপরাধচক্র, সিন্ডিকেট`,
  abuse: `
    কুত্তা, কুকুরের\\s+বাচ্চা, শুয়োর, শুয়ার, শালা, শালি, হারামি, হারামী, হারামজাদা,
    হারামজাদি, হারামজাদী, হারামখোর, বেশ্যা, মাগি, মাগী, খানকি, খানকী,
    চুদ[\\p{L}\\p{M}]*, চোদ(?!্দ)[\\p{L}\\p{M}]*, চুতিয়া, চুতমারানি, চুতমারানী, মাদারচোদ,
    মাদারচুত, মাদারচোত, বাঞ্চোদ, বাইনচোদ, বেহেনচোদ, বোনচোদ, বাপচোদ, মাচোদ, গান্ডু,
    গাণ্ডু, গাঁড়, গু, বাল, বালছাল, বালপাকনা, বেজন্মা, জারজ, কুলাঙ্গার, আবাল, আবালচোদা,
    বলদ, ভোদাই, ভোঁদাই, ভোদা, ভড়ুয়া, ভরুয়া, লুচ্চা, লম্পট, ইতর, জানোয়ার, নরপশু,
    অমানুষ, অপদার্থ, কাপুরুষ, নষ্টা, বদমাশ, বেয়াদব, অসভ্য, নিকৃষ্ট, ফকিন্নি, ফকিরনি, গাধা,
    ছাগল, বেকুব, বেয়াক্কেল, বুদ্ধিহীন, নির্লজ্জ, বেহায়া, ছ্যাঁচড়া, ছ্যাচড়া, নালায়েক,
    আজাইরা, ফাজিল, নিমকহারাম, অকৃতজ্ঞ, শয়তান, জঘন্য, কুলটা`,
  banglishAccusation: `
    dalali?, chor, churi?, batpaari?, batpari?, protarok, protarona, vuya, vua, vhua,
    bhuya, ghush, ghushkhor, khuni?, hotta, dakat, chandabaji?, chadabaji?, shontrashi,
    sontrashi, gunda, goonda, gundami, jali(?:y|)ati?, dhappabaj, thokbaj, dhandabaj,
    durniti, durnitibaj, mitthabadi, mitthebadi, vondo, bhondo, kosai, kasai, syndicate`,
  banglishAbuse: `
    kutta, kuttar?\\s*(?:bach?cha|pola), kukurer\\s*bach?cha, shuyor, shuar, shuor, suyor,
    shala, sala, shali, haram[iy]r?, haram[jz]ad[ai], haramkhor, mag(?:i|ee)r?,
    khan[kc][iy]r?, chud\\p{L}*, chut(?:i?ya|ia|mar)\\p{L}*, chod(?!d)\\p{L}*, chotiya,
    (?:madar|mader|bain|ban|behen|bhen|bon|bap)\\s*ch[ou]d, gandu, gaandu?, baal, baler,
    balchal, abal, bolod, balod, vodai, bhodai, vhoda, bejonm[ao], jaroj, jaraz, bodmash,
    badmash, beyad[oa]b, fokinni, fokirni, janowar, janoar, gadha, gada, chagol, beku[bf],
    fazil, fazlami, faijlami, luchcha, lucca, itor, behaia, behaya, nimokharam`,
  english: `
    fake, fraud, fraudster, scam, scammer, cheater, cheating, thief, robber, robbery,
    criminal, corrupt, corruption, bribe, bribery, murder(?:er)?, killer, rapist, rape,
    harassment, blackmail(?:er|ing)?, extortion, extortionist, fu?c?k\\p{L}*,
    mother\\s*fucker, bitch\\p{L}*, bastard, shit\\p{L}*, bullshit, asshole, dickhead,
    dick, pussy, whore, slut, cunt, idiot, moron, stupid, dumbass, scumbag, jackass,
    douchebag, wtf, stfu, mf, bs`,
}

const WORDS = Object.values(LISTS).flatMap((list) =>
  list
    .split(",")
    .map((word) => word.trim())
    .filter(Boolean),
)

/** A letter, sign or digit, so a short word is not found inside a long one. */
const EDGE = "[\\p{L}\\p{M}\\p{N}_]"
const ENDING =
  "(?:দেরকে|গুলোকে|গুলাকে|গুলোর|গুলার|দের|গুলো|গুলা|টাকে|টির|টার|রা|কে|ের|এর|টা|টি|র|s|es)?"

const RUDE = new RegExp(
  `(?<!${EDGE})(?:${WORDS.join("|")})${ENDING}(?!${EDGE})`.normalize("NFC"),
  "iu",
)

export const isRudeOrAccusing = (text: string) =>
  RUDE.test(text.normalize("NFC"))
