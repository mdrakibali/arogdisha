import type {
  GlobalSearchResultItem,
  SearchAreaOption,
  SearchCategoryTab,
} from "@/types/search.type"

export const SEARCH_AREA_OPTIONS: readonly SearchAreaOption[] = [
  { value: "all", label: "উপজেলা: সব" },
  { value: "sadar", label: "ঠাকুরগাঁও সদর" },
  { value: "pirganj", label: "পীরগঞ্জ" },
  { value: "ranisankail", label: "রাণীশংকৈল" },
  { value: "baliadangi", label: "বালিয়াডাঙ্গী" },
  { value: "haripur", label: "হরিপুর" },
] as const

export const SEARCH_CATEGORY_TABS: readonly SearchCategoryTab[] = [
  { id: "all", label: "সব" },
  { id: "hospital", label: "হাসপাতাল" },
  { id: "doctor", label: "ডাক্তার" },
  { id: "diagnostic", label: "ডায়াগনস্টিক" },
  { id: "test", label: "পরীক্ষা" },
  { id: "pharmacy", label: "ফার্মেসি" },
  { id: "blood-bank", label: "ব্লাড ব্যাংক" },
] as const

export const GLOBAL_SEARCH_ITEMS: readonly GlobalSearchResultItem[] = [
  {
    id: "search-hospital-250",
    title: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল",
    subtitle: "হাসপাতাল · ঠাকুরগাঁও সদর",
    categoryId: "hospital",
    areaKey: "sadar",
    href: "/hospitals",
    keywords: ["হাসপাতাল", "জেনারেল", "২৫০ শয্যা", "hospital", "thakurgaon"],
  },
  {
    id: "search-diagnostic-alpha",
    title: "আলফা ডায়াগনস্টিক সেন্টার",
    subtitle: "ক্লিনিক ও ডায়াগনস্টিক · ঠাকুরগাঁও সদর",
    categoryId: "diagnostic",
    areaKey: "sadar",
    href: "/clinics/sample-diagnostic-1",
    keywords: ["আলফা", "ডায়াগনস্টিক", "ক্লিনিক", "diagnostic", "clinic"],
  },
  {
    id: "search-test-prices",
    title: "পরীক্ষার মূল্য",
    subtitle: "প্রকাশিত পরীক্ষার ফি তুলনা",
    categoryId: "test",
    areaKey: "all",
    href: "/test-prices",
    keywords: ["পরীক্ষা", "মূল্য", "cbc", "x-ray", "test", "price"],
  },
  {
    id: "search-test-cbc",
    title: "CBC — Complete Blood Count",
    subtitle: "রক্ত পরীক্ষা · প্রকাশিত মূল্য তুলনা",
    categoryId: "test",
    areaKey: "all",
    href: "/test-prices/cbc",
    keywords: ["cbc", "রক্ত", "blood count", "পরীক্ষা"],
  },
  {
    id: "search-doctor-directory",
    title: "ডাক্তারদের তালিকা ও চেম্বার",
    subtitle: "ডাক্তার · ঠাকুরগাঁও জেলা",
    categoryId: "doctor",
    areaKey: "sadar",
    href: "/doctors",
    keywords: ["ডাক্তার", "চেম্বার", "doctor", "specialist"],
  },
  {
    id: "search-blood-bank-thakurgaon",
    title: "ঠাকুরগাঁও ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার",
    subtitle: "ব্লাড ব্যাংক · ঠাকুরগাঁও সদর",
    categoryId: "blood-bank",
    areaKey: "sadar",
    href: "/blood-banks/thakurgaon-blood-bank-and-transfusion-center",
    keywords: ["ব্লাড ব্যাংক", "রক্ত", "blood bank", "transfusion"],
  },
  {
    id: "search-pharmacy-demo",
    title: "মডেল ফার্মেসি ও ওষুধ সেবা (ডেমো)",
    subtitle: "ফার্মেসি · ঠাকুরগাঁও সদর",
    categoryId: "pharmacy",
    areaKey: "sadar",
    href: "/pharmacies",
    keywords: ["ফার্মেসি", "ওষুধ", "pharmacy", "medicine"],
  },
] as const

