import type {
  FooterColumn,
  MobileDrawerCategory,
  NavDropdownGroup,
  NavLinkItem,
} from "@/types/navigation.type"

export const UTILITY_BAR_CONFIG = {
  districtLabel: "ঠাকুরগাঁও জেলা",
  helplineSummary: "জরুরি সেবা: ৯৯৯ · স্বাস্থ্য বাতায়ন: ১৬২৬৩ · বাংলা",
  contributeLabel: "+ তথ্য যোগ করুন",
  contributeHref: "/contribute",
} as const

export const PRIMARY_NAV_LINKS: readonly NavLinkItem[] = [
  { label: "হোম", href: "/" },
  { label: "হাসপাতাল", href: "/hospitals" },
  { label: "অভিজ্ঞতা ও অভিযোগ", href: "/experiences" },
  { label: "ক্লিনিক ও ডায়াগনস্টিক", href: "/clinics" },
  { label: "ব্লাড ব্যাংক", href: "/blood-banks" },
] as const

export const NAV_DROPDOWN_GROUPS: readonly NavDropdownGroup[] = [
  {
    id: "other-services",
    label: "অন্যান্য সেবা",
    items: [
      { label: "পরীক্ষার মূল্য", href: "/test-prices" },
      { label: "ফার্মেসি", href: "/pharmacies" },
      { label: "অ্যাম্বুলেন্স", href: "/ambulances" },
      { label: "ডাক্তার", href: "/doctors" },
    ],
  },
  {
    id: "help",
    label: "সহায়তা",
    items: [
      { label: "জরুরি যোগাযোগ", href: "/emergency" },
      { label: "হাসপাতাল গাইড", href: "/hospital-guide" },
      { label: "তথ্য সংশোধন", href: "/corrections" },
      { label: "তথ্যের স্বচ্ছতা", href: "/transparency" },
      { label: "আমাদের সম্পর্কে", href: "/about" },
      { label: "নতুন ডাক্তার / প্রতিষ্ঠান যোগ করুন", href: "/contribute" },
    ],
  },
] as const

export const MOBILE_DRAWER_CATEGORIES: readonly MobileDrawerCategory[] = [
  { label: "হাসপাতাল", href: "/hospitals" },
  { label: "ডাক্তার", href: "/doctors" },
  { label: "ক্লিনিক ও ডায়াগনস্টিক", href: "/clinics" },
  { label: "পরীক্ষার মূল্য", href: "/test-prices" },
  { label: "ফার্মেসি", href: "/pharmacies" },
  { label: "ব্লাড ব্যাংক", href: "/blood-banks" },
  { label: "অ্যাম্বুলেন্স", href: "/ambulances" },
  { label: "জরুরি ও নাগরিক সহায়তা", href: "/emergency" },
] as const

export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    title: "সেবাসমূহ",
    links: [
      { label: "২৫০ শয্যা হাসপাতাল", href: "/hospitals" },
      { label: "পরীক্ষার মূল্য", href: "/test-prices" },
      { label: "ডায়াগনস্টিক সেন্টার", href: "/clinics" },
      { label: "ব্লাড ব্যাংক", href: "/blood-banks" },
      { label: "ডাক্তার", href: "/doctors" },
      { label: "ফার্মেসি", href: "/pharmacies" },
      { label: "অ্যাম্বুলেন্স", href: "/ambulances" },
    ],
  },
  {
    title: "সহায়তা",
    links: [
      { label: "হাসপাতাল গাইড", href: "/hospital-guide" },
      { label: "জরুরি যোগাযোগ", href: "/emergency" },
      { label: "তথ্য সংশোধন", href: "/corrections" },
      { label: "অভিজ্ঞতা ও অভিযোগ", href: "/experiences" },
    ],
  },
  {
    title: "আরোগদিশা",
    links: [
      { label: "আমাদের সম্পর্কে", href: "/about" },
      { label: "তথ্যের স্বচ্ছতা", href: "/transparency" },
      { label: "গোপনীয়তা", href: "/privacy" },
      { label: "ব্যবহারের শর্ত", href: "/terms" },
    ],
  },
] as const

