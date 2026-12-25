export const HOSPITAL_SECTIONS = [
  { id: "overview", label: "পরিচিতি", href: "#overview" },
  { id: "departments", label: "বিভাগ ও সেবা", href: "#departments" },
  { id: "hospital-doctors", label: "ডাক্তার", href: "#hospital-doctors" },
  { id: "fees", label: "টিকিট ও ফি", href: "#fees" },
  { id: "tests", label: "পরীক্ষা", href: "#tests" },
  { id: "visitor-guide", label: "ভিজিটর গাইড", href: "#visitor-guide" },
  { id: "contacts", label: "যোগাযোগ", href: "#contacts" },
  { id: "feedback", label: "সংশোধন ও উৎস", href: "#feedback" },
]

/**
 * Freely licensed photos of a real place, used until an admin uploads one.
 * The licence requires the credit, so always show it with the photo.
 */
export const LICENSED_HOSPITAL_PHOTOS: Record<
  string,
  { src: string; alt: string; credit: string; sourceUrl: string } | undefined
> = {
  "thakurgaon-250-bed-general-hospital": {
    src: "/images/places/thakurgaon-sadar-hospital-gate.webp",
    alt: "আধুনিক সদর হাসপাতাল, ঠাকুরগাঁওয়ের প্রধান ফটক",
    credit: "ছবি: Anup Sadi, ২০১৫ · CC BY-SA 4.0 · কাটছাঁট করা",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Thakurgaon_Modern_Hospital.JPG",
  },
}
