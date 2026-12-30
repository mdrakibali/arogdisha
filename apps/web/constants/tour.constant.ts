/**
 * Only what a newcomer needs. `target` names a `data-tour` mark on the home
 * page; a step without a visible mark is left out, so phones and computers
 * share one list.
 */
export const TOUR_STEPS = [
  {
    target: "ask",
    title: "যা দরকার, এখানে লিখুন",
    description:
      "শরীরের সমস্যা, ডাক্তারের নাম, টেস্ট বা রক্তের গ্রুপ লিখুন। যেমন: “দাঁতে ব্যথা” বা “O+ rokto lagbe”। বাংলা, Banglish দুটোই বোঝে।",
  },
  {
    target: "quick",
    title: "লিখতে না চাইলে এখানে চাপুন",
    description:
      "আজকের ডাক্তার, রক্ত, টেস্টের খরচ, ফার্মেসি, অ্যাম্বুলেন্স। এক চাপেই তালিকা খুলবে।",
  },
  {
    target: "/doctors",
    title: "ডাক্তার খুঁজুন",
    description:
      "বিভাগ, উপজেলা বা দিন বেছে নিন। কে কোথায় কখন বসেন দেখে সরাসরি কল করুন।",
  },
  {
    target: "/blood-donation",
    title: "রক্ত লাগলে",
    description:
      "গ্রুপ আর উপজেলা বেছে রক্তদাতাকে সরাসরি কল করুন। আপনিও রক্তদাতা হিসেবে নাম দিতে পারেন।",
  },
  {
    target: "donor-card",
    title: "রক্তদাতার কার্ড বানান",
    description:
      "নিজের নাম, ছবি আর রক্তের গ্রুপ দিয়ে কার্ড বানিয়ে Facebook-এ দিন। একদম ফ্রি।",
  },
  {
    target: "help",
    title: "আটকে গেলে এখানে",
    description:
      "হাসপাতাল গাইড আর দরকারি তথ্য। “সাইট ঘুরে দেখুন” চাপলে এই গাইডও আবার চলবে।",
  },
  {
    target: "menu",
    title: "বাকি সবকিছু মেনুতে",
    description:
      "রক্তদান, টেস্টের দাম, ফার্মেসি, ম্যাপ আর তথ্য যোগ করার জায়গা এখানে। এই গাইডও এখান থেকে আবার দেখা যায়।",
  },
  {
    target: "account",
    title: "আপনার অ্যাকাউন্ট",
    description:
      "Google দিয়ে এক চাপে লগইন। তারপর পোস্ট, রিভিউ আর রক্তদাতা হিসেবে নাম দেওয়া যায়। শুধু তথ্য দেখতে লগইন লাগে না।",
  },
] as const

export const TOUR_HREF = "/?tour=1"
