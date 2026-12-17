import type { HospitalGuideData } from "@/types/hospital-guide.type"

export const HOSPITAL_GUIDE_DATA: HospitalGuideData = {
  title: "হাসপাতালে যাওয়ার গাইড",
  subtitle:
    "যাওয়ার আগে, হাসপাতালে পৌঁছে এবং সেবা শেষে কী করবেন—সহজ নির্দেশনা।",
  preparationHeading: "যাওয়ার আগে প্রস্তুতি",
  preparationSubtitle: "প্রকাশিত সময়সূচি ও যোগাযোগ নিশ্চিত করুন।",
  preparationChecklist: [
    "আগের প্রেসক্রিপশন ও রিপোর্ট থাকলে সঙ্গে নিন।",
    "হাসপাতালের বিভাগ ও কাউন্টার সম্পর্কে জেনে নিন।",
    "যাতায়াত ও প্রয়োজনীয় খরচের প্রস্তুতি নিন।",
  ],
  imageSrc: "/images/home/visitor-guide.png",
  imageAlt: "হাসপাতাল বহির্বিভাগের প্রতীকী ছবি",
  stepsHeading: "হাসপাতালে পৌঁছে",
  stepsSubtitle: "স্থানীয় কাউন্টার ও সময়সূচি হাসপাতাল থেকে নিশ্চিত করুন।",
  steps: [
    {
      stepNumber: "০১",
      title: "টিকিট ও নিবন্ধন",
      description: "প্রবেশের পর তথ্যকেন্দ্র বা সংশ্লিষ্ট কাউন্টার খুঁজুন।",
    },
    {
      stepNumber: "০২",
      title: "বিভাগ ও অপেক্ষা",
      description: "প্রকাশিত নির্দেশনা অনুযায়ী সঠিক বিভাগে যান।",
    },
    {
      stepNumber: "০৩",
      title: "পরীক্ষা ও রিপোর্ট",
      description: "পরীক্ষার মূল্য ও রিপোর্ট সংগ্রহের পদ্ধতি নিশ্চিত করুন।",
    },
    {
      stepNumber: "০৪",
      title: "সহায়তা ও অভিযোগ",
      description:
        "সমস্যা হলে দায়িত্বপ্রাপ্ত কাউন্টার বা সরকারি অভিযোগের মাধ্যম ব্যবহার করুন।",
    },
  ],
  contactsHeading: "প্রয়োজনীয় তথ্য",
  contactsSubtitle: "জরুরি অবস্থায় ৯৯৯; স্থানীয় সেবা হাসপাতাল থেকে নিশ্চিত করুন।",
  quickLinks: [
    {
      id: "hospital-contacts",
      title: "হাসপাতালের যোগাযোগ",
      description: "ঠিকানা ও প্রকাশিত যোগাযোগ",
      href: "/hospitals#contacts",
      ctaLabel: "তথ্য দেখুন",
    },
    {
      id: "departments",
      title: "বিভাগসমূহ",
      description: "বিভাগের অবস্থান ও সেবা",
      href: "/hospitals#overview",
      ctaLabel: "তথ্য দেখুন",
    },
    {
      id: "complaint-guide",
      title: "অভিযোগের নির্দেশনা",
      description: "সরকারি অভিযোগের মাধ্যম",
      href: "/experiences",
      ctaLabel: "তথ্য দেখুন",
    },
  ],
}

