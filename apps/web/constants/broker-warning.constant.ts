import type { IllustrationName } from "@/constants/illustration.constant"

export interface BrokerTrick {
  readonly id: string
  readonly title: string
  readonly says: string
  readonly answer: string
  readonly illustration: IllustrationName
}

/** General advice drawn from the reports in `BROKER_SOURCES`; names nobody. */
export const BROKER_TRICKS: readonly BrokerTrick[] = [
  {
    id: "bed",
    title: "সিট বা ভর্তির কথা বলে",
    says: "সিট খালি নেই। আমাকে কিছু টাকা দিন, ব্যবস্থা করে দিচ্ছি।",
    answer:
      "ভর্তি আর সিট দেয় হাসপাতালের জরুরি বিভাগ ও ওয়ার্ডের নার্স। সরাসরি তাঁদের কাছে যান।",
    illustration: "broker-bed",
  },
  {
    id: "test",
    title: "বাইরে পরীক্ষার কথা বলে",
    says: "এখানে অনেক ভিড়, রিপোর্ট পেতে দেরি হবে। বাইরে কম সময়ে করিয়ে দিই।",
    answer:
      "আগে হাসপাতালের ল্যাব কাউন্টারে জিজ্ঞেস করুন পরীক্ষাটি হয় কি না, কত লাগে। বাইরে করালে নিজে দাম জেনে যান।",
    illustration: "broker-test",
  },
  {
    id: "medicine",
    title: "কম দামে ওষুধের কথা বলে",
    says: "প্রেসক্রিপশন আর টাকাটা দিন, কম দামে ওষুধ এনে দিচ্ছি।",
    answer:
      "প্রেসক্রিপশন আর টাকা কখনো একসঙ্গে অচেনা কারও হাতে দেবেন না। নিজে ফার্মেসিতে গিয়ে রসিদ নিন।",
    illustration: "broker-medicine",
  },
  {
    id: "ambulance",
    title: "অন্য ক্লিনিকে নিতে চায়",
    says: "এখানে ভালো চিকিৎসা হবে না। গাড়ি আছে, আমার চেনা ক্লিনিকে চলুন।",
    answer:
      "রোগীকে অন্য কোথাও নিতে হলে সেটা ডাক্তার কাগজে লিখে দেন। লেখা না পেলে রোগী সরাবেন না।",
    illustration: "broker-ambulance",
  },
]

export const BROKER_QUESTIONS: readonly string[] = [
  "রোগী কোন ওয়ার্ডে? সঙ্গে আর কে আছে?",
  "কত টাকা এনেছেন?",
  "দেখি তো, ডাক্তার কী কী পরীক্ষা দিয়েছে?",
  "কোন গ্রাম থেকে এসেছেন? আমার বাড়িও ওদিকে।",
  "এত লাইনে দাঁড়াবেন কেন? আমার সঙ্গে আসুন।",
]

export const BROKER_RULES: readonly string[] = [
  "টাকা দিন শুধু হাসপাতালের কাউন্টারে, আর প্রতিবার রসিদ নিন।",
  "হাসপাতালের লোক বললে পরিচয়পত্র দেখতে চান।",
  "প্রেসক্রিপশন, রিপোর্ট আর মোবাইল নিজের কাছে রাখুন।",
  "রোগীর পাশে সব সময় নিজের একজন রাখুন।",
  "কিছু না বুঝলে টিকিট কাউন্টার বা নার্সকে জিজ্ঞেস করুন।",
]

export const BROKER_HELP_STEPS: readonly {
  readonly title: string
  readonly description: string
}[] = [
  {
    title: "ভিড় আছে এমন জায়গায় সরে আসুন",
    description: "রোগীর কাছে ফিরে যান। তর্কে জড়াবেন না।",
  },
  {
    title: "হাসপাতালের কর্তৃপক্ষকে জানান",
    description:
      "কখন, কোথায়, কত টাকা নিয়েছে আর দেখতে কেমন লিখে রাখুন। রসিদ বা নম্বর থাকলে সঙ্গে দিন।",
  },
  {
    title: "ভয় দেখালে বা আটকালে ৯৯৯ নম্বরে কল করুন",
    description: "কলটি বিনামূল্যে। আপনার থানার নম্বরও নিচে আছে।",
  },
]

export const BROKER_SOURCES = [
  {
    label: "প্রথম আলো, ২৪ আগস্ট ২০১৬",
    href: "https://www.prothomalo.com/bangladesh/%E0%A7%AB%E0%A7%A6-%E0%A6%A6%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%B2%E0%A7%87%E0%A6%B0-%E0%A6%95%E0%A6%BE%E0%A6%9B%E0%A7%87-%E0%A6%B0%E0%A7%8B%E0%A6%97%E0%A7%80%E0%A6%B0%E0%A6%BE-%E0%A6%9C%E0%A6%BF%E0%A6%AE%E0%A7%8D%E0%A6%AE%E0%A6%BF",
  },
  {
    label: "দ্য বিজনেস স্ট্যান্ডার্ড, ২৬ মার্চ ২০২৬",
    href: "https://www.tbsnews.net/bangla/bangladesh/news-details-470291",
  },
] as const
