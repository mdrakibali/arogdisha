import type {
  GuideNeed,
  GuideRouteStep,
  HospitalGuideQuickLink,
} from "@/types/hospital-guide.type"

const TAKE_TICKET: GuideRouteStep = {
  title: "টিকিট কাউন্টারে যান",
  description:
    "বহির্বিভাগের কাউন্টারে নাম, বয়স ও সমস্যা বলুন। কোন বিভাগে যাবেন তা টিকিটে লেখা থাকবে। টিকিটটি যত্ন করে রাখুন।",
  illustration: "step-ticket",
}

const ARRIVE: GuideRouteStep = {
  title: "হাসপাতালের মূল গেটে আসুন",
  description:
    "গেট বা অনুসন্ধান ডেস্কে জিজ্ঞেস করুন বহির্বিভাগের টিকিট কোথায় দেয়। হাঁটতে কষ্ট হলে হুইলচেয়ার চেয়ে নিন।",
  illustration: "step-arrive",
}

/**
 * General order of steps in a government hospital. Rooms, counters and hours
 * differ by hospital, so those only come from the published hospital record.
 */
export const GUIDE_NEEDS: readonly GuideNeed[] = [
  {
    id: "doctor",
    label: "ডাক্তার দেখাব",
    hint: "বহির্বিভাগ",
    icon: "doctor",
    steps: [
      {
        title: "কাগজপত্র গুছিয়ে নিন",
        description:
          "আগের প্রেসক্রিপশন, রিপোর্ট আর চলতি ওষুধের নাম সঙ্গে নিন। কী কী সমস্যা হচ্ছে তা ছোট করে লিখে রাখলে ডাক্তারকে বলতে সুবিধা হয়।",
        illustration: "step-prepare",
      },
      ARRIVE,
      TAKE_TICKET,
      {
        title: "নির্ধারিত বিভাগে ডাক্তার দেখান",
        description:
          "টিকিটে লেখা কক্ষের সামনে অপেক্ষা করুন। ওষুধ কীভাবে খাবেন আর আবার কবে আসবেন, বের হওয়ার আগে জেনে নিন।",
        illustration: "step-doctor",
      },
      {
        title: "ওষুধ ও পরীক্ষা বুঝে নিন",
        description:
          "টিকিট দেখিয়ে হাসপাতালের ফার্মেসিতে জিজ্ঞেস করুন কোন ওষুধ সেখানেই পাওয়া যায়। পরীক্ষা দিলে আগে ফি আর রিপোর্টের সময় জেনে নিন।",
        illustration: "step-pharmacy",
      },
    ],
    link: { label: "ডাক্তারের তালিকা দেখুন", href: "/doctors" },
  },
  {
    id: "test",
    label: "পরীক্ষা করাব",
    hint: "রক্ত, এক্স-রে, আল্ট্রা",
    icon: "test",
    steps: [
      {
        title: "ডাক্তারের লেখা কাগজ সঙ্গে নিন",
        description:
          "কোন পরীক্ষা লাগবে তা কাগজে লেখা থাকে। খালি পেটে আসতে হবে কি না, আগের দিনই জেনে নিন।",
        illustration: "step-prepare",
      },
      {
        title: "ফি জমা দিয়ে রসিদ নিন",
        description:
          "হাসপাতালের নির্ধারিত কাউন্টারে ফি জমা দিন। রসিদ ছাড়া কাউকে টাকা দেবেন না।",
        illustration: "step-ticket",
      },
      {
        title: "ল্যাব বা এক্স-রে কক্ষে যান",
        description:
          "রসিদ ও কাগজ দেখান। রিপোর্ট কখন, কোন কাউন্টার থেকে দেবে তা জেনে রসিদে লিখে রাখুন।",
        illustration: "step-test",
      },
      {
        title: "রিপোর্ট নিয়ে ডাক্তারের কাছে ফিরুন",
        description:
          "রিপোর্টে নিজের নাম ও বয়স মিলিয়ে নিন। তারপর যিনি পরীক্ষা দিয়েছেন তাঁকেই দেখান।",
        illustration: "step-doctor",
      },
    ],
    link: { label: "পরীক্ষার মূল্য তুলনা করুন", href: "/test-prices" },
  },
  {
    id: "emergency",
    label: "জরুরি অবস্থা",
    hint: "এখনই সাহায্য দরকার",
    icon: "emergency",
    steps: [
      {
        title: "সরাসরি জরুরি বিভাগে যান",
        description:
          "টিকিটের লাইনে দাঁড়াবেন না। রোগীকে আনতে গাড়ি দরকার হলে ৯৯৯ নম্বরে কল করুন।",
        illustration: "step-arrive",
      },
      {
        title: "কী হয়েছে আর কখন হয়েছে বলুন",
        description:
          "রোগীর বয়স, চলতি ওষুধ আর কোনো ওষুধে সমস্যা হয় কি না জানান। কাগজপত্র পরে আনলেও চলে।",
        illustration: "step-doctor",
      },
      {
        title: "একজন সঙ্গে থাকুন, একজন কাগজ সামলান",
        description:
          "ভর্তি বা অন্য হাসপাতালে নিতে বললে কাগজে লিখিয়ে নিন এবং অ্যাম্বুলেন্সের ভাড়া আগে ঠিক করুন।",
        illustration: "step-ticket",
      },
    ],
    link: { label: "জরুরি নম্বর দেখুন", href: "/emergency" },
  },
  {
    id: "medicine",
    label: "ওষুধ নেব",
    hint: "হাসপাতালের ফার্মেসি",
    icon: "medicine",
    steps: [
      {
        title: "টিকিট ও প্রেসক্রিপশন হাতে রাখুন",
        description: "হাসপাতালের ফার্মেসি সাধারণত সেদিনের টিকিট দেখে ওষুধ দেয়।",
        illustration: "step-prepare",
      },
      {
        title: "ফার্মেসির কাউন্টারে দেখান",
        description:
          "কোন ওষুধ এখানে আছে আর কোনটি বাইরে থেকে কিনতে হবে, আলাদা করে জেনে নিন।",
        illustration: "step-pharmacy",
      },
      {
        title: "খাওয়ার নিয়ম মিলিয়ে নিন",
        description:
          "ওষুধের নাম, পরিমাণ আর মেয়াদ দেখে নিন। না বুঝলে কাউন্টারেই আবার জিজ্ঞেস করুন।",
        illustration: "step-doctor",
      },
    ],
    link: { label: "কাছের ফার্মেসি দেখুন", href: "/pharmacies" },
  },
  {
    id: "blood",
    label: "রক্ত লাগবে",
    hint: "রক্ত পরিসঞ্চালন",
    icon: "blood",
    steps: [
      {
        title: "ডাক্তারের চাহিদাপত্র নিন",
        description:
          "রক্তের গ্রুপ, কত ব্যাগ আর কখন লাগবে তা চাহিদাপত্রে লেখা থাকতে হবে।",
        illustration: "step-doctor",
      },
      {
        title: "ব্লাড ব্যাংকে ফোন করে জানুন",
        description:
          "যাওয়ার আগে গ্রুপ মিলিয়ে রক্ত আছে কি না জিজ্ঞেস করুন। রক্তদাতা থাকলে সঙ্গে নিন।",
        illustration: "step-prepare",
      },
      {
        title: "পরীক্ষা ও ক্রস-ম্যাচ করান",
        description:
          "রক্ত দেওয়ার আগে পরীক্ষা ও ক্রস-ম্যাচ হয়েছে কি না নিশ্চিত করুন এবং রসিদ রাখুন।",
        illustration: "step-test",
      },
    ],
    link: { label: "ব্লাড ব্যাংক দেখুন", href: "/blood-banks" },
  },
  {
    id: "admitted",
    label: "রোগী দেখতে যাব",
    hint: "ভর্তি রোগী",
    icon: "admitted",
    steps: [
      {
        title: "ওয়ার্ড ও বেড নম্বর জেনে নিন",
        description:
          "রোগীর নাম, কোন ওয়ার্ড আর দেখা করার সময় আগে ফোনে জেনে নিলে ঘুরতে হয় না।",
        illustration: "step-prepare",
      },
      {
        title: "অনুসন্ধান ডেস্কে জিজ্ঞেস করুন",
        description: "ওয়ার্ডের নাম বললে কোন ভবনের কোন তলা তা বলে দেবে।",
        illustration: "step-arrive",
      },
      {
        title: "অল্প মানুষ, অল্প সময়",
        description:
          "একসঙ্গে বেশি মানুষ যাবেন না। হাত ধুয়ে নিন, আর নার্সের কথা মেনে চলুন।",
        illustration: "step-doctor",
      },
    ],
  },
]

export const DEFAULT_GUIDE_NEED = "doctor"

export const PREPARATION_CHECKLIST = [
  "আগের প্রেসক্রিপশন ও রিপোর্ট",
  "চলতি ওষুধের নাম বা পাতা",
  "পরিচয়পত্র বা জন্মনিবন্ধনের কপি",
  "খুচরা টাকা ও পানির বোতল",
  "সঙ্গে একজন, বিশেষ করে বয়স্ক রোগীর জন্য",
] as const

export const GUIDE_QUICK_LINKS: readonly HospitalGuideQuickLink[] = [
  {
    id: "hospital-contacts",
    title: "হাসপাতালের যোগাযোগ",
    description: "ঠিকানা ও প্রকাশিত ফোন নম্বর",
    href: "/hospitals#contacts",
    ctaLabel: "নম্বর দেখুন",
  },
  {
    id: "fees",
    title: "টিকিট ও সেবার ফি",
    description: "যাওয়ার আগে খরচের ধারণা নিন",
    href: "/hospitals#fees",
    ctaLabel: "ফি দেখুন",
  },
  {
    id: "correction-guide",
    title: "কোনো তথ্য ভুল?",
    description: "কাউন্টার বা সময় বদলে গেলে জানান",
    href: "/corrections?type=hospital",
    ctaLabel: "সংশোধন করুন",
  },
]
