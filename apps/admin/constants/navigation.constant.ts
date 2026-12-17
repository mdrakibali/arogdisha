import type { AdminNavGroup } from "@/types/admin.type"

export const ADMIN_NAV_GROUPS: readonly AdminNavGroup[] = [
  {
    id: "workspace",
    label: "কার্যক্ষেত্র",
    items: [{ id: "overview", label: "ওভারভিউ", href: "/" }],
  },
  {
    id: "directory",
    label: "ডিরেক্টরি",
    items: [
      { id: "doctors", label: "ডাক্তার", href: "/doctors" },
      {
        id: "clinics",
        label: "ক্লিনিক ও ডায়াগনস্টিক",
        href: "/clinics",
      },
      { id: "blood-banks", label: "ব্লাড ব্যাংক", href: "/blood-banks" },
      {
        id: "pharmacies-ambulances",
        label: "ফার্মেসি ও অ্যাম্বুলেন্স",
        href: "/pharmacies-ambulances",
      },
      { id: "test-prices", label: "পরীক্ষার মূল্য", href: "/test-prices" },
    ],
  },
  {
    id: "community",
    label: "কমিউনিটি",
    items: [
      {
        id: "submissions",
        label: "নতুন তথ্য ও সংশোধন",
        href: "/submissions",
      },
      { id: "reviews", label: "রেটিং ও রিভিউ", href: "/reviews" },
      { id: "complaints", label: "অভিযোগ ও রিপোর্ট", href: "/complaints" },
    ],
  },
  {
    id: "governance",
    label: "গভর্ন্যান্স",
    items: [
      { id: "verification", label: "তথ্য যাচাইকরণ", href: "/verification" },
      { id: "audit-log", label: "অডিট লগ", href: "/audit-log" },
      {
        id: "contributors",
        label: "ব্যবহারকারী ও অ্যাডমিন",
        href: "/contributors",
      },
    ],
  },
] as const

export const ADMIN_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "সব অবস্থা" },
  { value: "needs-verification", label: "যাচাই প্রয়োজন" },
  { value: "pending", label: "পর্যালোচনাধীন" },
  { value: "registry-matched", label: "রেজিস্ট্রি মিলিত" },
  { value: "verified", label: "যাচাইকৃত" },
  { value: "private", label: "ব্যক্তিগত" },
] as const

export const ADMIN_AREA_FILTER_OPTIONS = [
  { value: "all", label: "সব এলাকা" },
  { value: "sadar", label: "ঠাকুরগাঁও সদর" },
  { value: "pirganj", label: "পীরগঞ্জ" },
  { value: "ranisankail", label: "রাণীশংকৈল" },
] as const
