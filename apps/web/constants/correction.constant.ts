export type CorrectionFieldOption = {
  readonly value: string
  readonly label: string
  readonly placeholder: string
}

export const CORRECTION_TARGET_TYPE_OPTIONS = [
  { value: "test-price", label: "পরীক্ষার মূল্য (Test Price)" },
  { value: "doctor", label: "ডাক্তার ও চেম্বার" },
  { value: "clinic", label: "ক্লিনিক ও ডায়াগনস্টিক" },
  { value: "hospital", label: "হাসপাতাল" },
  { value: "blood-bank", label: "ব্লাড ব্যাংক" },
  { value: "pharmacy", label: "ফার্মেসি" },
  { value: "ambulance", label: "অ্যাম্বুলেন্স" },
] as const

export const CORRECTION_TARGET_PLACEHOLDERS: Record<string, string> = {
  "test-price": "যেমন: আলফা ডায়াগনস্টিক — CBC পরীক্ষা",
  doctor: "যেমন: ডা. আব্দুর রহমান (মেডিসিন)",
  clinic: "যেমন: আলফা ডায়াগনস্টিক সেন্টার, ঠাকুরগাঁও সদর",
  hospital: "যেমন: ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল",
  "blood-bank": "যেমন: রেড ক্রিসেন্ট রক্ত কেন্দ্র, ঠাকুরগাঁও",
  pharmacy: "যেমন: পপুলার মেডিসিন কর্নার, সদর",
  ambulance: "যেমন: ঠাকুরগাঁও সদর জরুরি অ্যাম্বুলেন্স সেবা",
}

export const CORRECTION_FIELDS_BY_TYPE: Record<
  string,
  readonly CorrectionFieldOption[]
> = {
  doctor: [
    {
      value: "fee",
      label: "চেম্বারের ভিজিট ফি (৳)",
      placeholder: "কোন চেম্বারে ভিজিট ফি কত টাকা (যেমন: নতুন রোগী ৫০০৳)",
    },
    {
      value: "schedule",
      label: "চেম্বারের দিন ও সময়সূচি",
      placeholder:
        "কোন চেম্বার, কী কী বার ও সময়সূচি লিখুন (যেমন: শনি–বৃহস্পতি বিকাল ৪টা–৮টা)",
    },
    {
      value: "phone",
      label: "সিরিয়াল ফোন নম্বর",
      placeholder: "সঠিক সিরিয়াল ফোন নম্বর লিখুন",
    },
    {
      value: "address",
      label: "চেম্বারের অবস্থান / স্থানান্তর",
      placeholder: "নতুন চেম্বার বা বর্তমান চেম্বারের সঠিক ঠিকানা লিখুন",
    },
    {
      value: "services",
      label: "ডিগ্রি, পদবি ও বিশেষজ্ঞতা",
      placeholder: "প্রকাশিত ডিগ্রি বা পদবি সংশোধন লিখুন",
    },
    {
      value: "other",
      label: "BMDC নম্বর বা অন্যান্য তথ্য",
      placeholder: "সংশোধিত তথ্য স্পষ্টভাবে লিখুন",
    },
  ],
  clinic: [
    {
      value: "fee",
      label: "পরীক্ষার মূল্য (Test Price)",
      placeholder: "পরীক্ষার নাম ও বর্তমান প্রকাশিত মূল্য লিখুন (যেমন: CBC — ৪৫০৳)",
    },
    {
      value: "services",
      label: "পরীক্ষা বা সেবার তালিকা",
      placeholder: "নতুন বা বন্ধ হওয়া পরীক্ষা/সেবার তথ্য লিখুন",
    },
    {
      value: "phone",
      label: "যোগাযোগের ফোন নম্বর",
      placeholder: "সঠিক রিসেপশন বা হটলাইন নম্বর লিখুন",
    },
    {
      value: "schedule",
      label: "খোলার সময়সূচি",
      placeholder: "সাপ্তাহিক খোলা/বন্ধের সময়সূচি লিখুন",
    },
    {
      value: "address",
      label: "ঠিকানা ও Google Maps অবস্থান",
      placeholder: "সঠিক ঠিকানা বা Google Maps লিংক দিন",
    },
    {
      value: "other",
      label: "DGHS কোড বা অন্যান্য তথ্য",
      placeholder: "সংশোধিত তথ্য স্পষ্টভাবে লিখুন",
    },
  ],
  "blood-bank": [
    {
      value: "fee",
      label: "সার্ভিস / প্রসেসিং ফি (রক্তের বিক্রয়মূল্য নয়)",
      placeholder: "ক্রস-ম্যাচিং বা স্ক্রিনিং সার্ভিস ফি লিখুন (রক্ত কেনাবেচা নিষিদ্ধ)",
    },
    {
      value: "phone",
      label: "২৪ ঘণ্টা জরুরি ফোন নম্বর",
      placeholder: "সঠিক জরুরি যোগাযোগ নম্বর লিখুন",
    },
    {
      value: "schedule",
      label: "খোলার সময়সূচি",
      placeholder: "সেবা দেওয়ার সময়সূচি লিখুন",
    },
    {
      value: "address",
      label: "ঠিকানা ও অবস্থান",
      placeholder: "সঠিক ঠিকানা বা Google Maps লিংক লিখুন",
    },
    {
      value: "services",
      label: "গ্রুপিং / ক্রস-ম্যাচিং সুবিধা",
      placeholder: "উপলব্ধ ল্যাব ও পরীক্ষা সেবার তথ্য লিখুন",
    },
    {
      value: "other",
      label: "অন্যান্য তথ্য",
      placeholder: "সংশোধিত তথ্য স্পষ্টভাবে লিখুন",
    },
  ],
  pharmacy: [
    {
      value: "schedule",
      label: "খোলার সময় (২৪ ঘণ্টা খোলা কি না)",
      placeholder: "খোলার ও বন্ধের সময়সূচি বা ২৪ ঘণ্টা সেবা কি না লিখুন",
    },
    {
      value: "phone",
      label: "যোগাযোগের ফোন নম্বর",
      placeholder: "সঠিক ফোন নম্বর লিখুন",
    },
    {
      value: "address",
      label: "ঠিকানা ও অবস্থান",
      placeholder: "সঠিক ঠিকানা বা Google Maps লিংক লিখুন",
    },
    {
      value: "services",
      label: "DGDA ড্রাগ লাইসেন্স নম্বর",
      placeholder: "প্রকাশিত লাইসেন্স নম্বর লিখুন",
    },
    {
      value: "other",
      label: "অন্যান্য তথ্য",
      placeholder: "সংশোধিত তথ্য স্পষ্টভাবে লিখুন",
    },
  ],
  ambulance: [
    {
      value: "fee",
      label: "ভাড়ার তথ্য / ভিত্তিমূল্য",
      placeholder: "প্রকাশিত ভাড়া বা কিলোমিটারপ্রতি হার লিখুন",
    },
    {
      value: "phone",
      label: "জরুরি হটলাইন নম্বর",
      placeholder: "সঠিক ২৪ ঘণ্টা হটলাইন নম্বর লিখুন",
    },
    {
      value: "services",
      label: "অ্যাম্বুলেন্সের ধরন (AC / Non-AC / ICU)",
      placeholder: "উপলব্ধ অ্যাম্বুলেন্সের ধরন ও অক্সিজেন সুবিধা লিখুন",
    },
    {
      value: "address",
      label: "অবস্থান ও সেবার এলাকা",
      placeholder: "স্ট্যান্ডের অবস্থান ও কোন কোন এলাকায় সেবা দেয় লিখুন",
    },
    {
      value: "other",
      label: "অন্যান্য তথ্য",
      placeholder: "সংশোধিত তথ্য স্পষ্টভাবে লিখুন",
    },
  ],
  hospital: [
    {
      value: "fee",
      label: "টিকিট বা কাউন্টার ফি",
      placeholder: "সরকারি প্রকাশিত টিকিট বা কাউন্টার ফি লিখুন",
    },
    {
      value: "phone",
      label: "জরুরি বিভাগ ও তথ্যকেন্দ্রের ফোন",
      placeholder: "সঠিক জরুরি ও তথ্যকেন্দ্র নম্বর লিখুন",
    },
    {
      value: "schedule",
      label: "বহির্বিভাগের সময়সূচি",
      placeholder: "বহির্বিভাগ ও জরুরি বিভাগের সময়সূচি লিখুন",
    },
    {
      value: "services",
      label: "বিভাগ বা সেবার তথ্য",
      placeholder: "উপলব্ধ বিভাগ বা সেবার তথ্য লিখুন",
    },
    {
      value: "address",
      label: "ঠিকানা ও অবস্থান",
      placeholder: "সঠিক ঠিকানা লিখুন",
    },
    {
      value: "other",
      label: "অন্যান্য তথ্য",
      placeholder: "সংশোধিত তথ্য স্পষ্টভাবে লিখুন",
    },
  ],
  "test-price": [
    {
      value: "fee",
      label: "সঠিক পরীক্ষার মূল্য (৳)",
      placeholder: "বর্তমান প্রকাশিত মূল্য লিখুন (যেমন: ৪৫০ টাকা)",
    },
    {
      value: "services",
      label: "পরীক্ষার পদ্ধতি / ইউনিট",
      placeholder: "পরীক্ষার সঠিক পদ্ধতি বা রিপোর্ট ডেলিভারি সময় লিখুন",
    },
    {
      value: "schedule",
      label: "কার্যকর হওয়ার তারিখ",
      placeholder: "নতুন মূল্য কবে থেকে কার্যকর হয়েছে লিখুন",
    },
    {
      value: "other",
      label: "অন্যান্য তথ্য",
      placeholder: "সংশোধিত তথ্য স্পষ্টভাবে লিখুন",
    },
  ],
}

export const CORRECTION_FIELD_OPTIONS = CORRECTION_FIELDS_BY_TYPE["test-price"]
