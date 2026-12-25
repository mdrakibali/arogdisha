export type SeedWeekday = "SAT" | "SUN" | "MON" | "TUE" | "WED" | "THU" | "FRI"

export interface SeedDoctor {
  slug: string
  fullName: string
  degrees: string
  bmdcRegistration?: string
  workplace: string | null
  /** Listed on the 250-bed hospital's own officers page. */
  atMainHospital: boolean
  specialtySlug: string
  sourceKey: string
  chambers: {
    facilitySlug: string | null
    chamberName: string
    /** Sadar unless the source places the chamber in another upazila. */
    upazilaSlug?: string
    serialPhone: string
    /** Empty when the source gives no weekly hours, such as "2nd Friday". */
    hours: { days: SeedWeekday[]; start: string; end: string }[]
  }[]
}

export const SEED_DOCTORS: readonly SeedDoctor[] = [
  {
    slug: "dr-md-tozammel-haque",
    fullName: "ডাঃ মোঃ তোজাম্মেল হক",
    degrees: "এমবিবিএস, বিসিএস (স্বাস্থ্য), এফসিপিএস (মেডিসিন)",
    workplace: null,
    atMainHospital: false,
    specialtySlug: "medicine",
    sourceKey: "in-healthy-life-23",
    chambers: [
      {
        facilitySlug: "central-diagnostic-centre-thakurgaon",
        chamberName: "সেন্ট্রাল ডায়াগনস্টিক সেন্টার",
        serialPhone: "01774336336",
        hours: [
          {
            days: ["SAT", "SUN", "MON", "TUE", "WED", "THU", "FRI"],
            start: "15:00",
            end: "20:00",
          },
        ],
      },
    ],
  },
  {
    slug: "dr-mst-rokeya-sattar",
    fullName: "ডাঃ মোছাঃ রোকেয়া সাত্তার",
    degrees: "এমবিবিএস, বিসিএস (স্বাস্থ্য), এফসিপিএস (গাইনী এন্ড অবস)",
    workplace:
      "সিনিয়র কনসালটেন্ট (গাইনী), ২৫০ শয্যা বিশিষ্ট জেনারেল হাসপাতাল, ঠাকুরগাঁও",
    atMainHospital: true,
    specialtySlug: "gynecology",
    sourceKey: "in-healthy-life-23",
    chambers: [
      {
        facilitySlug: "central-diagnostic-centre-thakurgaon",
        chamberName: "সেন্ট্রাল ডায়াগনস্টিক সেন্টার",
        serialPhone: "01774336336",
        hours: [
          {
            days: ["SAT", "SUN", "MON", "TUE", "WED", "THU", "FRI"],
            start: "16:00",
            end: "20:00",
          },
        ],
      },
    ],
  },
  {
    slug: "dr-salma-sultana",
    fullName: "ডাঃ সালমা সুলতানা",
    degrees: "এমবিবিএস, বিসিএস (স্বাস্থ্য), এফসিপিএস (গাইনী এন্ড অবস)",
    workplace:
      "জুনিয়র কনসালটেন্ট (গাইনী এন্ড অবস), ২৫০ শয্যা বিশিষ্ট জেনারেল হাসপাতাল, ঠাকুরগাঁও",
    atMainHospital: true,
    specialtySlug: "gynecology",
    sourceKey: "in-healthy-life-24",
    chambers: [
      {
        facilitySlug: "seba-hospital-and-diagnostic-center-thakurgaon",
        chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
        serialPhone: "01713671227",
        hours: [
          {
            days: ["SAT", "SUN", "MON", "TUE", "WED", "FRI"],
            start: "16:00",
            end: "21:00",
          },
        ],
      },
    ],
  },
  {
    slug: "dr-iris-rahman",
    fullName: "ডাঃ আইরিস রহমান",
    degrees: "এমবিবিএস, বিসিএস (স্বাস্থ্য), এফসিপিএস, এমসিপিএস (গাইনী এন্ড অবস)",
    workplace: "২৫০ শয্যা বিশিষ্ট জেনারেল হাসপাতাল, ঠাকুরগাঁও",
    atMainHospital: true,
    specialtySlug: "gynecology",
    sourceKey: "in-healthy-life-25",
    chambers: [
      {
        facilitySlug: "new-popular-hospital-and-diagnostic-center-thakurgaon",
        chamberName: "নিউ পপুলার হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
        serialPhone: "01718909661",
        hours: [
          {
            days: ["SAT", "SUN", "MON", "TUE", "WED", "THU"],
            start: "15:00",
            end: "20:00",
          },
          {
            days: ["FRI"],
            start: "10:00",
            end: "13:00",
          },
          {
            days: ["FRI"],
            start: "14:00",
            end: "20:00",
          },
        ],
      },
    ],
  },
  {
    slug: "dr-md-rezaul-karim-shiplu",
    fullName: "ডাঃ মোঃ রেজাউল করিম শিপলু",
    degrees: "এমবিবিএস, বিসিএস (স্বাস্থ্য), সিসিডি, ডি-কার্ড (কার্ডিওলজি)",
    workplace:
      "সিনিয়র কনসালটেন্ট (কার্ডিওলজি), ২৫০ শয্যা বিশিষ্ট জেনারেল হাসপাতাল, ঠাকুরগাঁও",
    atMainHospital: true,
    specialtySlug: "cardiology",
    sourceKey: "in-healthy-life-23",
    chambers: [
      {
        facilitySlug: "central-diagnostic-centre-thakurgaon",
        chamberName: "সেন্ট্রাল ডায়াগনস্টিক সেন্টার",
        serialPhone: "01774336336",
        hours: [
          {
            days: ["SAT", "SUN", "MON", "TUE", "WED", "THU", "FRI"],
            start: "15:00",
            end: "21:00",
          },
        ],
      },
    ],
  },
  {
    slug: "dr-md-abdul-mannan",
    fullName: "ডাঃ মোঃ আব্দুল মান্নান",
    degrees: "এমবিবিএস, বিসিএস (স্বাস্থ্য), ডি-কার্ড (ডি.ইউ)",
    workplace: "সিনিয়র কনসালটেন্ট (অবঃ), দিনাজপুর জেনারেল হাসপাতাল",
    atMainHospital: false,
    specialtySlug: "cardiology",
    sourceKey: "in-healthy-life-24",
    chambers: [
      {
        facilitySlug: "seba-hospital-and-diagnostic-center-thakurgaon",
        chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
        serialPhone: "01713671227",
        hours: [
          {
            days: ["SAT", "SUN", "MON", "TUE", "WED", "THU", "FRI"],
            start: "08:00",
            end: "14:00",
          },
          {
            days: ["SAT", "SUN", "MON", "TUE", "WED", "THU", "FRI"],
            start: "16:00",
            end: "22:00",
          },
        ],
      },
    ],
  },
  {
    slug: "dr-sheikh-masud",
    fullName: "ডাঃ শেখ মাসুদ",
    degrees: "এমবিবিএস, বিসিএস (স্বাস্থ্য), এফসিপিএস (নাক, কান ও গলা)",
    workplace:
      "সিনিয়র কনসালটেন্ট (ইএনটি), ২৫০ শয্যা বিশিষ্ট জেনারেল হাসপাতাল, ঠাকুরগাঁও",
    atMainHospital: true,
    specialtySlug: "ent",
    sourceKey: "in-healthy-life-23",
    chambers: [
      {
        facilitySlug: "central-diagnostic-centre-thakurgaon",
        chamberName: "সেন্ট্রাল ডায়াগনস্টিক সেন্টার",
        serialPhone: "01774336336",
        hours: [
          {
            days: ["SAT", "SUN", "MON", "TUE", "WED", "THU"],
            start: "16:00",
            end: "20:00",
          },
        ],
      },
    ],
  },
  {
    slug: "dr-md-abubakar-siddique-dipu",
    fullName: "ডাঃ মোঃ আবুবকর সিদ্দিক (দিপু)",
    degrees: "এমবিবিএস, বিসিএস (স্বাস্থ্য), এমএস (অর্থো সার্জারী)",
    workplace: null,
    atMainHospital: false,
    specialtySlug: "orthopedics",
    sourceKey: "in-healthy-life-24",
    chambers: [
      {
        facilitySlug: "seba-hospital-and-diagnostic-center-thakurgaon",
        chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
        serialPhone: "01713671227",
        hours: [
          {
            days: ["SAT", "SUN", "MON", "TUE", "WED", "THU", "FRI"],
            start: "16:00",
            end: "22:00",
          },
        ],
      },
    ],
  },
  {
    slug: "dr-enamul-haque",
    fullName: "ডাঃ এনামুল হক",
    degrees: "এমবিবিএস, এমএস (অর্থো)",
    workplace: "সহকারী অধ্যাপক, দিনাজপুর মেডিকেল কলেজ ও হাসপাতাল",
    atMainHospital: false,
    specialtySlug: "orthopedics",
    sourceKey: "in-healthy-life-23",
    chambers: [
      {
        facilitySlug: "central-diagnostic-centre-thakurgaon",
        chamberName: "সেন্ট্রাল ডায়াগনস্টিক সেন্টার",
        serialPhone: "01774336336",
        hours: [
          {
            days: ["SAT", "SUN", "MON", "TUE", "WED", "THU"],
            start: "16:00",
            end: "19:30",
          },
          {
            days: ["FRI"],
            start: "10:00",
            end: "13:00",
          },
        ],
      },
    ],
  },
  {
    slug: "dr-md-rezaul-karim",
    fullName: "ডাঃ মোঃ রেজাউল করিম",
    degrees: "এমবিবিএস, বিসিএস (স্বাস্থ্য), এফসিপিএস (সার্জারী)",
    workplace: "রংপুর মেডিকেল কলেজ হাসপাতাল",
    atMainHospital: false,
    specialtySlug: "surgery",
    sourceKey: "in-healthy-life-24",
    chambers: [
      {
        facilitySlug: "seba-hospital-and-diagnostic-center-thakurgaon",
        chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
        serialPhone: "01713671227",
        hours: [
          {
            days: ["FRI"],
            start: "10:00",
            end: "19:00",
          },
        ],
      },
    ],
  },
  {
    slug: "dr-md-sajjad-hossain",
    fullName: "ডাঃ মোঃ সাজ্জাদ হোসেন",
    degrees: "এমবিবিএস (ডিইউ), ডিডিভি",
    workplace: "রংপুর মেডিকেল কলেজ হাসপাতাল",
    atMainHospital: false,
    specialtySlug: "dermatology",
    sourceKey: "in-healthy-life-24",
    chambers: [
      {
        facilitySlug: "seba-hospital-and-diagnostic-center-thakurgaon",
        chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
        serialPhone: "01713671227",
        hours: [
          {
            days: ["FRI"],
            start: "10:00",
            end: "19:00",
          },
        ],
      },
    ],
  },
  {
    slug: "dr-asm-badrul-hasan",
    fullName: "ডাঃ এএসএম বদরুল হাসান",
    degrees: "এমবিবিএস, এমসিপিএস (মেডিসিন), এমডি (নিউরোলজী)",
    workplace: "অধ্যাপক ও বিভাগীয় প্রধান (নিউরোলজী), দিনাজপুর মেডিকেল কলেজ",
    atMainHospital: false,
    specialtySlug: "neurology",
    sourceKey: "in-healthy-life-24",
    chambers: [
      {
        facilitySlug: "seba-hospital-and-diagnostic-center-thakurgaon",
        chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
        serialPhone: "01713671227",
        hours: [
          {
            days: ["FRI"],
            start: "09:00",
            end: "20:00",
          },
        ],
      },
      {
        facilitySlug: "neuron-hospital-and-diagnostic-center-thakurgaon",
        chamberName: "নিউরন হাসপাতাল ও ডায়াগনস্টিক সেন্টার",
        serialPhone: "01770779211",
        hours: [{ days: ["MON"], start: "10:00", end: "17:00" }],
      },
    ],
  },
  {
    slug: "dr-chandan-kumar-sen",
    fullName: "ডাঃ চন্দন কুমার সেন",
    degrees: "এমবিবিএস, বিসিএস (স্বাস্থ্য), এফসিপিএস (মেডিসিন)",
    workplace: "কনসালটেন্ট, রংপুর মেডিকেল কলেজ হাসপাতাল",
    atMainHospital: false,
    specialtySlug: "medicine",
    sourceKey: "in-healthy-life-24",
    chambers: [
      {
        facilitySlug: "seba-hospital-and-diagnostic-center-thakurgaon",
        chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
        serialPhone: "01713671227",
        hours: [
          {
            days: ["THU"],
            start: "16:00",
            end: "21:00",
          },
        ],
      },
    ],
  },
  {
    slug: "dr-md-sazzad-haider-shahin",
    fullName: "ডাঃ মোঃ সাজ্জাদ হায়দার শাহীন",
    degrees: "এমবিবিএস, এফসিপিএস",
    workplace:
      "সিনিয়র কনসালটেন্ট (শিশু), ২৫০ শয্যা বিশিষ্ট জেনারেল হাসপাতাল, ঠাকুরগাঁও",
    atMainHospital: true,
    specialtySlug: "pediatrics",
    sourceKey: "officers",
    chambers: [],
  },
  {
    slug: "dr-md-ashraful-islam",
    fullName: "ডাঃ মোঃ আশরাফুল ইসলাম",
    degrees: "সিনিয়র কনসালটেন্ট (চক্ষু)",
    workplace:
      "সিনিয়র কনসালটেন্ট (চক্ষু), ২৫০ শয্যা বিশিষ্ট জেনারেল হাসপাতাল, ঠাকুরগাঁও",
    atMainHospital: true,
    specialtySlug: "ophthalmology",
    sourceKey: "officers",
    chambers: [],
  },
]
