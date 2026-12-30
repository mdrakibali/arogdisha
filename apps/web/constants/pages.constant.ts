export const LOCAL_EMERGENCY_SERVICES = [
  {
    id: "hospital",
    title: "হাসপাতাল",
    description: "জরুরি বিভাগের যোগাযোগ",
    buttonLabel: "হাসপাতাল খুঁজুন",
    href: "/hospitals",
  },
  {
    id: "ambulance",
    title: "অ্যাম্বুলেন্স",
    description: "সেবা ও যোগাযোগের তালিকা",
    buttonLabel: "তালিকা দেখুন",
    href: "/ambulances",
  },
  {
    id: "blood-bank",
    title: "ব্লাড ব্যাংক",
    description: "রক্ত পরিসঞ্চালন কেন্দ্র",
    buttonLabel: "তালিকা দেখুন",
    href: "/blood-banks",
  },
] as const

/** What someone can do here, each with its page. */
export const ABOUT_FEATURES = [
  {
    title: "ডাক্তার ও চেম্বার",
    description: "কে কোথায়, কোন দিন, কখন বসেন। সেখান থেকেই কল।",
    href: "/doctors",
  },
  {
    title: "হাসপাতাল গাইড",
    description: "সদর হাসপাতালে টিকিট, বিভাগ, টেস্ট ও ওষুধ কোথায় পাবেন।",
    href: "/hospital-guide",
  },
  {
    title: "টেস্টের দাম",
    description: "একই টেস্ট কোথায় কত টাকা, পাশাপাশি দেখুন।",
    href: "/test-prices",
  },
  {
    title: "রক্তদাতা ও কার্ড",
    description: "গ্রুপ বেছে দাতাকে কল করুন, নিজের কার্ড বানান।",
    href: "/blood-donation",
  },
  {
    title: "ম্যাপ ও পথ",
    description: "ক্লিনিক, ফার্মেসি কোথায় আর কীভাবে যাবেন।",
    href: "/map",
  },
  {
    title: "AI সার্চ",
    description: "সমস্যা নিজের ভাষায় লিখুন, কোন বিভাগে যাবেন জানুন।",
    href: "/assistant",
  },
  {
    title: "কমিউনিটি",
    description: "প্রশ্ন করুন, রক্ত চান, এলাকার খবর দিন।",
    href: "/community",
  },
  {
    title: "ফার্মেসি ও অ্যাম্বুলেন্স",
    description: "ঠিকানা, ফোন নম্বর ও সেবার এলাকা।",
    href: "/pharmacies",
  },
] as const

export const ABOUT_PRINCIPLES = [
  {
    id: "easy-info",
    title: "সহজ ভাষা",
    description: "বাংলা বা বাংলিশ, যেভাবে লেখেন সেভাবেই খুঁজে পাবেন।",
  },
  {
    id: "transparency",
    title: "উৎস দেখানো",
    description:
      "তথ্য কোথা থেকে এসেছে তা লেখা থাকে। না জানলে খালি রাখি, বানিয়ে লিখি না।",
  },
  {
    id: "independence",
    title: "কারও পক্ষে নয়",
    description:
      "টাকা নিয়ে কাউকে ওপরে দেখানো হয় না। এটি সরকারি হাসপাতালের ওয়েবসাইটও নয়।",
  },
] as const

export const HOW_IT_WORKS_STEPS = [
  {
    number: "০১",
    title: "তথ্য আসে",
    description: "সরকারি তালিকা, প্রতিষ্ঠানের প্রকাশিত তথ্য ও আপনাদের কাছ থেকে।",
  },
  {
    number: "০২",
    title: "মিলিয়ে দেখা হয়",
    description: "মডারেটর উৎস, নাম, সময় ও দাম মিলিয়ে দেখেন।",
  },
  {
    number: "০৩",
    title: "প্রকাশ হয়",
    description: "সার্চ, তালিকা ও ম্যাপে দেখা যায়, লগইন ছাড়াই।",
  },
  {
    number: "০৪",
    title: "সবাই মিলে ঠিক রাখি",
    description:
      "ভুল পেলে জানান। চেম্বারের সময় স্থানীয় দুজন নিশ্চিত করলেই বদলে যায়।",
  },
] as const

export const TRANSPARENCY_SOURCES = [
  {
    id: "dghs",
    title: "DGHS Facility Registry",
    description: "প্রতিষ্ঠানের পরিচয় ও প্রকাশিত রেজিস্ট্রি তথ্য।",
  },
  {
    id: "facility-published",
    title: "প্রতিষ্ঠানের প্রকাশিত তথ্য",
    description: "যোগাযোগ, বিভাগ, সেবার সময় ও দামের তালিকা।",
  },
  {
    id: "openstreetmap",
    title: "OpenStreetMap",
    description: "ম্যাপ, রাস্তা ও জায়গার নাম।",
  },
  {
    id: "citizen-contribution",
    title: "মানুষের দেওয়া তথ্য",
    description:
      "উৎসসহ নতুন তথ্য ও সংশোধন। মডারেটর দেখার পরে প্রকাশ হয়, চেম্বারের সময় স্থানীয় দুজন নিশ্চিত করলেও হয়।",
  },
] as const

export const VERIFICATION_STATUSES = [
  {
    label: "যাচাই করা",
    tone: "bg-accent text-primary",
    description:
      "উৎসের সঙ্গে মিলিয়ে দেখা হয়েছে। চিহ্ন না থাকলে যাওয়ার আগে ফোন করে জেনে নিন।",
  },
  {
    label: "আপডেট দরকার",
    tone: "bg-destructive/10 text-destructive",
    description: "তথ্য পুরোনো হতে পারে।",
  },
] as const

export const FAQ_ITEMS = [
  {
    id: "gov-website",
    question: "আরোগদিশা কি সরকারি হাসপাতালের ওয়েবসাইট?",
    answer: "না। এটি স্বাধীন নাগরিক স্বাস্থ্যতথ্য উদ্যোগ।",
  },
  {
    id: "account-required",
    question: "তথ্য দেখতে কি অ্যাকাউন্ট লাগবে?",
    answer:
      "না। দেখা, খোঁজা ও কল করা সবার জন্য খোলা। পোস্ট, রিভিউ, সেভ, তথ্য যোগ বা রক্তদাতা হতে Google দিয়ে লগইন লাগে।",
  },
  {
    id: "serial",
    question: "এখান থেকে কি ডাক্তারের সিরিয়াল দেওয়া যায়?",
    answer:
      "না। ডাক্তারের পেজে চেম্বারের ফোন নম্বর থাকলে সেখানে কল করে সিরিয়াল নিন। আরোগদিশা সিরিয়ালের জন্য টাকা নেয় না।",
  },
  {
    id: "test-price-certainty",
    question: "টেস্টের দাম কি নিশ্চিত?",
    answer: "প্রকাশিত দাম বদলাতে পারে। যাওয়ার আগে প্রতিষ্ঠানে ফোন করে জেনে নিন।",
  },
  {
    id: "find-blood",
    question: "রক্ত লাগলে কী করব?",
    answer:
      "রক্তদান পেজে গ্রুপ ও উপজেলা বেছে দাতাকে কল করুন। কমিউনিটিতে “রক্ত লাগবে” পোস্টও দিন, তাতে মিলে যাওয়া দাতারা নোটিফিকেশন পান। রক্তের জন্য টাকা দেবেন না।",
  },
  {
    id: "stop-donor",
    question: "রক্তদাতার তালিকা থেকে নাম সরাব কীভাবে?",
    answer:
      "রক্তদান পেজে নিজের তথ্য খুলে কিছুদিনের বিরতি নিতে বা একেবারে মুছে ফেলতে পারেন।",
  },
  {
    id: "notifications",
    question: "নোটিফিকেশন কখন আসে?",
    answer:
      "কেউ আপনার পোস্টে কমেন্ট বা লাইক দিলে, আপনি যেখানে কমেন্ট করেছেন সেখানে নতুন কমেন্ট এলে, আপনার গ্রুপের রক্ত লাগলে আর আপনার দেওয়া তথ্যের সিদ্ধান্ত হলে। ওপরের ঘণ্টা আইকনে দেখুন। সাইট খোলা থাকলে নিজে থেকেই আসে।",
  },
  {
    id: "report-wrong-info",
    question: "ভুল তথ্য কীভাবে জানাব?",
    answer:
      "“ভুল তথ্য জানান” পেজে ঠিক তথ্য আর কোথায় জেনেছেন লিখে পাঠান। মডারেটর দেখে ঠিক করেন।",
  },
  {
    id: "map-missing",
    question: "ম্যাপে একটা জায়গা নেই কেন?",
    answer:
      "ওই জায়গার ঠিকানা এখনো ম্যাপে বসানো হয়নি। জানা থাকলে সংশোধনের ফর্মে নাম লিখে খুঁজে বা ম্যাপে চেপে বসিয়ে দিন।",
  },
  {
    id: "ai-doctor",
    question: "AI সার্চ কি ডাক্তারের মতো চিকিৎসা দেয়?",
    answer:
      "না। কোন বিভাগে যাবেন আর কোন ডাক্তার বা সেবা এখানে আছে, শুধু সেটা খুঁজে দেয়। ওষুধ বা রোগের নাম বলে না।",
  },
  {
    id: "submit-review",
    question: "রিভিউ দিতে কী লাগবে?",
    answer:
      "Google দিয়ে লগইন করে রিভিউ দিন। মডারেটর অনুমোদন দিলে নাম ছাড়া প্রকাশ হয়।",
  },
  {
    id: "android-app",
    question: "অ্যান্ড্রয়েড অ্যাপ কোথায় পাব?",
    answer:
      "আলাদা অ্যাপ এখনো নেই। ফোনের ব্রাউজারে “Add to Home screen” চাপলে অ্যাপের মতোই খুলবে।",
  },
] as const
