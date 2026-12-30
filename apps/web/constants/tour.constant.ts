/** `target` names a `data-tour` mark. A step without a visible mark is left out. */
export const TOUR_STEPS = [
  {
    target: "ask",
    title: "এখানে লিখে জিজ্ঞেস করুন",
    description:
      "শরীরের সমস্যা বা কী দরকার লিখুন। যেমন: দাঁতে ব্যথা, আজ কোন ডাক্তার বসবেন। বাংলা বা Banglish, দুটোই চলবে।",
  },
  {
    target: "quick",
    title: "এক চাপেই দেখুন",
    description:
      "আজকের ডাক্তার, রক্ত, টেস্টের খরচ, ফার্মেসি, অ্যাম্বুলেন্সসহ সব সেবা এখানে।",
  },
  {
    target: "/hospitals",
    title: "হাসপাতালের তথ্য এখানে",
    description: "২৫০ শয্যা হাসপাতালের বিভাগ, সেবা আর যোগাযোগ।",
  },
  {
    target: "/doctors",
    title: "ডাক্তার খুঁজতে এখানে চাপুন",
    description: "কে কোথায় কখন বসেন দেখে সরাসরি কল করুন।",
  },
  {
    target: "/clinics",
    title: "টেস্ট করাতে এখানে চাপুন",
    description: "ক্লিনিক ও ডায়াগনস্টিক সেন্টারের ঠিকানা আর নম্বর।",
  },
  {
    target: "/blood-donation",
    title: "রক্ত লাগলে এখানে চাপুন",
    description:
      "রক্তদাতার তালিকা থেকে গ্রুপ বেছে কল করুন। চাইলে নিজেও রক্তদাতা হোন।",
  },
  {
    target: "/community",
    title: "কমিউনিটিতে প্রশ্ন করুন",
    description: "এলাকার মানুষের পোস্ট পড়ুন, নিজেও পোস্ট বা কমেন্ট করুন।",
  },
  {
    target: "other-services",
    title: "বাকি সব সেবা এখানে",
    description:
      "টেস্টের দাম, ব্লাড ব্যাংক, ফার্মেসি, অ্যাম্বুলেন্স, ম্যাপ আর সেভ করা তালিকা।",
  },
  {
    target: "help",
    title: "সাহায্য লাগলে এখানে চাপুন",
    description: "জরুরি নম্বর আর হাসপাতাল গাইড। এই ট্যুরও এখান থেকে আবার দেখা যায়।",
  },
  {
    target: "/emergency",
    title: "জরুরি হলে এখানে চাপুন",
    description: "জরুরি নম্বরগুলো এক জায়গায়, চাপলেই কল।",
  },
  {
    target: "menu",
    title: "বাকি সব সেবা মেনুতে",
    description: "রক্তদান, টেস্টের দাম, ফার্মেসি, ম্যাপ আর তথ্য যোগ করার জায়গা।",
  },
  {
    target: "contribute",
    title: "তথ্য জানা থাকলে যোগ করুন",
    description: "নতুন ডাক্তার, ক্লিনিক বা ফার্মেসির তথ্য এখান থেকে পাঠান।",
  },
  {
    target: "account",
    title: "আপনার অ্যাকাউন্ট",
    description:
      "Google দিয়ে লগইন করলে পোস্ট, রিভিউ আর রক্তদাতার তথ্য এখানে পাবেন।",
  },
] as const

export const TOUR_HREF = "/?tour=1"
