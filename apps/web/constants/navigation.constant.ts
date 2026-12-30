import type {
  BottomNavItem,
  FooterColumn,
  MobileDrawerCategory,
  NavDropdownGroup,
  NavLinkItem,
} from "@/types/navigation.type"
import { TOUR_HREF } from "@/constants/tour.constant"

export const UTILITY_BAR_CONFIG = {
  districtLabel: "ঠাকুরগাঁও জেলা",
  helplineSummary: "জরুরি সেবা ৯৯৯, স্বাস্থ্য বাতায়ন ১৬২৬৩",
  contributeLabel: "+ তথ্য যোগ করুন",
  contributeHref: "/contribute",
} as const

export const PRIMARY_NAV_LINKS: readonly NavLinkItem[] = [
  { label: "হোম", href: "/" },
  { label: "হাসপাতাল", href: "/hospitals" },
  { label: "ডাক্তার", href: "/doctors" },
  { label: "ক্লিনিক ও ডায়াগনস্টিক", href: "/clinics" },
  { label: "রক্তদান", href: "/blood-donation" },
  { label: "কমিউনিটি", href: "/community" },
] as const

export const NAV_DROPDOWN_GROUPS: readonly NavDropdownGroup[] = [
  {
    id: "other-services",
    label: "অন্যান্য সেবা",
    items: [
      { label: "AI সার্চ", href: "/assistant" },
      { label: "টেস্টের দাম", href: "/test-prices" },
      { label: "ব্লাড ব্যাংক", href: "/blood-banks" },
      { label: "ফার্মেসি", href: "/pharmacies" },
      { label: "অ্যাম্বুলেন্স", href: "/ambulances" },
      { label: "কাছের সেবা", href: "/nearby" },
      { label: "ম্যাপ", href: "/map" },
      { label: "সেভ করা তালিকা", href: "/saved" },
    ],
  },
  {
    id: "help",
    label: "হেল্প",
    items: [
      { label: "সাইট ঘুরে দেখুন", href: TOUR_HREF },
      { label: "হেল্প সেন্টার", href: "/help" },
      { label: "জরুরি যোগাযোগ", href: "/emergency" },
      { label: "হাসপাতাল গাইড", href: "/hospital-guide" },
      { label: "দালাল থেকে সাবধান", href: "/broker-warning" },
    ],
  },
] as const

export const MOBILE_DRAWER_CATEGORIES: readonly MobileDrawerCategory[] = [
  { label: "AI সার্চ", href: "/assistant" },
  { label: "হাসপাতাল", href: "/hospitals" },
  { label: "ডাক্তার", href: "/doctors" },
  { label: "ক্লিনিক ও ডায়াগনস্টিক", href: "/clinics" },
  { label: "টেস্টের দাম", href: "/test-prices" },
  { label: "ফার্মেসি", href: "/pharmacies" },
  { label: "কমিউনিটি", href: "/community" },
  { label: "রক্তদান", href: "/blood-donation" },
  { label: "ব্লাড ব্যাংক", href: "/blood-banks" },
  { label: "অ্যাম্বুলেন্স", href: "/ambulances" },
  { label: "কাছের সেবা", href: "/nearby" },
  { label: "ম্যাপ", href: "/map" },
  { label: "সেভ করা তালিকা", href: "/saved" },
  { label: "জরুরি যোগাযোগ", href: "/emergency" },
  { label: "সাইট ঘুরে দেখুন", href: TOUR_HREF },
] as const

export const MOBILE_BOTTOM_NAV_ITEMS: readonly BottomNavItem[] = [
  { id: "home", label: "হোম", href: "/" },
  { id: "doctors", label: "ডাক্তার", href: "/doctors" },
  { id: "community", label: "কমিউনিটি", href: "/community" },
  { id: "emergency", label: "জরুরি", href: "/emergency", emphasis: true },
] as const

export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    title: "সেবা",
    links: [
      { label: "২৫০ শয্যা হাসপাতাল", href: "/hospitals" },
      { label: "টেস্টের দাম", href: "/test-prices" },
      { label: "ডায়াগনস্টিক সেন্টার", href: "/clinics" },
      { label: "ব্লাড ব্যাংক", href: "/blood-banks" },
      { label: "রক্তদান", href: "/blood-donation" },
      { label: "ডাক্তার", href: "/doctors" },
      { label: "ফার্মেসি", href: "/pharmacies" },
      { label: "অ্যাম্বুলেন্স", href: "/ambulances" },
    ],
  },
  {
    title: "হেল্প",
    links: [
      { label: "সাইট ঘুরে দেখুন", href: TOUR_HREF },
      { label: "AI সার্চ", href: "/assistant" },
      { label: "কমিউনিটি", href: "/community" },
      { label: "হেল্প সেন্টার", href: "/help" },
      { label: "হাসপাতাল গাইড", href: "/hospital-guide" },
      { label: "দালাল থেকে সাবধান", href: "/broker-warning" },
      { label: "কাছের সেবা", href: "/nearby" },
      { label: "ম্যাপ ও পথ", href: "/map" },
      { label: "জরুরি যোগাযোগ", href: "/emergency" },
    ],
  },
  {
    title: "আরোগদিশা",
    links: [
      { label: "আমাদের সম্পর্কে", href: "/about" },
      { label: "তথ্যের উৎস", href: "/about#sources" },
      { label: "সাধারণ জিজ্ঞাসা", href: "/help#faq" },
      { label: "প্রাইভেসি", href: "/privacy" },
      { label: "ব্যবহারের শর্ত", href: "/terms" },
      { label: "চিকিৎসা সংক্রান্ত ঘোষণা", href: "/medical-disclaimer" },
    ],
  },
] as const
