import type { GalleryImageItem } from "@/components/shared/entity-image-gallery"

export type GalleryEntityType = "clinic" | "blood-bank" | "doctor" | "complaint"

const CLINIC_GALLERY: readonly GalleryImageItem[] = [
  {
    src: "/images/clinics/diagnostic-room-1.webp",
    alt: "ডায়াগনস্টিক পরীক্ষার অভ্যন্তরীণ কক্ষ ও নমুনা সংগ্রহ কেন্দ্র",
    caption: "নমুনা সংগ্রহ ও প্রাথমিক পরীক্ষা কক্ষ (প্রতীকী ছবি)",
  },
  {
    src: "/images/clinics/diagnostic-room-2.webp",
    alt: "আধুনিক ল্যাবরেটরি ও ডায়াগনস্টিক যন্ত্রপাতি",
    caption: "প্যাথলজি ও ডায়াগনস্টিক ল্যাব অংশ (প্রতীকী ছবি)",
  },
  {
    src: "/images/home/diagnostic-alpha.png",
    alt: "রোগী অপেক্ষমাণ এলাকা ও অভ্যর্থনা ডেস্ক",
    caption: "অভ্যর্থনা ও রিপোর্ট সংগ্রহের স্থান (প্রতীকী ছবি)",
  },
  {
    src: "/images/home/diagnostic-new-desh.png",
    alt: "ক্লিনিক্যাল পরীক্ষাগার ও পরিচ্ছন্ন পরিবেশ",
    caption: "পরীক্ষাগার ও সেবার পরিবেশ (প্রতীকী ছবি)",
  },
]

const BLOOD_BANK_GALLERY: readonly GalleryImageItem[] = [
  {
    src: "/images/blood-banks/blood-lab-feature.png",
    alt: "রক্ত পরিসঞ্চালন ও স্ক্রিনিং ল্যাবরেটরি",
    caption: "রক্তের গ্রুপ নির্ণয় ও স্ক্রিনিং ল্যাব (প্রতীকী ছবি)",
  },
  {
    src: "/images/home/blood-bank-lab.jpg",
    alt: "রক্ত সংরক্ষণ ও কোল্ড-চেইন ইউনিট",
    caption: "রক্ত সংরক্ষণ ও ক্রস-ম্যাচিং ইউনিট (প্রতীকী ছবি)",
  },
  {
    src: "/images/clinics/diagnostic-room-1.webp",
    alt: "দাতা পরামর্শ ও রক্তদান কক্ষ",
    caption: "স্বেচ্ছা রক্তদাতা বিশ্রাম ও পরীক্ষা কক্ষ (প্রতীকী ছবি)",
  },
]

const DOCTOR_GALLERY: readonly GalleryImageItem[] = [
  {
    src: "/images/home/doctor-1.jpg",
    alt: "চিকিৎসকের পরামর্শ ও চেম্বার পরিবেশ",
    caption: "রোগী পরামর্শ ও চেম্বার কক্ষ (প্রতীকী ছবি)",
  },
  {
    src: "/images/home/doctor-2.jpg",
    alt: "প্রাথমিক স্বাস্থ্য পরীক্ষা ও ডায়াগনস্টিক পরামর্শ",
    caption: "স্বাস্থ্য পরীক্ষা ও পরামর্শ (প্রতীকী ছবি)",
  },
  {
    src: "/images/home/doctor-3.jpg",
    alt: "হাসপাতাল ও বিশেষজ্ঞ চিকিৎসা সেবা",
    caption: "চেম্বার ও বহির্বিভাগীয় সেবা (প্রতীকী ছবি)",
  },
  {
    src: "/images/hospitals/care-scene.png",
    alt: "রোগী ও চিকিৎসকের সেবা বিনিময়ের দৃশ্য",
    caption: "রোগী ও স্বজনদের সহায়তা কেন্দ্র (প্রতীকী ছবি)",
  },
]

const COMPLAINT_GALLERY: readonly GalleryImageItem[] = [
  {
    src: "/images/home/hospital-highlight.jpg",
    alt: "অভিযোগ সংশ্লিষ্ট প্রতিষ্ঠানের বহির্বিভাগ (প্রতীকী প্রমাণ)",
    caption: "সংযুক্ত প্রমাণচিত্র ১ — বহির্বিভাগ ও অপেক্ষমাণ এলাকা (প্রতীকী)",
  },
  {
    src: "/images/home/visitor-guide.jpg",
    alt: "সেবা গ্রহণের সময়সীমা ও টিকিট কাউন্টার (প্রতীকী প্রমাণ)",
    caption: "সংযুক্ত প্রমাণচিত্র ২ — টিকিট ও সিরিয়াল কাউন্টার (প্রতীকী)",
  },
  {
    src: "/images/clinics/diagnostic-room-2.webp",
    alt: "ডায়াগনস্টিক ও বিলিং অংশ (প্রতীকী প্রমাণ)",
    caption: "সংযুক্ত প্রমাণচিত্র ৩ — পরীক্ষাগার ও বিলিং অংশ (প্রতীকী)",
  },
]

export function getEntityGalleryImages(
  entityType: GalleryEntityType,
  primaryImage?: { readonly src: string; readonly alt: string },
): readonly GalleryImageItem[] {
  const baseList =
    entityType === "clinic"
      ? CLINIC_GALLERY
      : entityType === "blood-bank"
        ? BLOOD_BANK_GALLERY
        : entityType === "doctor"
          ? DOCTOR_GALLERY
          : COMPLAINT_GALLERY

  if (!primaryImage) {
    return baseList
  }

  const deduped = baseList.filter((item) => item.src !== primaryImage.src)
  return [
    {
      src: primaryImage.src,
      alt: primaryImage.alt,
      caption:
        entityType === "complaint"
          ? "মূল সংযুক্ত প্রমাণচিত্র (প্রতীকী)"
          : primaryImage.alt,
    },
    ...deduped,
  ]
}

