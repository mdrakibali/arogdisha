import type { AssistantTopic } from "@arogdisha/contracts"

type TopicLink = { readonly label: string; readonly href: string }

/** The heading of an answer and where a person can go next, by need. */
export const ASSISTANT_TOPICS: Record<
  AssistantTopic,
  { readonly title: string; readonly links: readonly TopicLink[] }
> = {
  doctor: {
    title: "যে ডাক্তার দেখাতে পারেন",
    links: [{ label: "সব ডাক্তার", href: "/doctors" }],
  },
  test: {
    title: "টেস্ট ও খরচ",
    links: [
      { label: "সব টেস্টের দাম", href: "/test-prices" },
      { label: "কোথায় টেস্ট করাবেন", href: "/clinics" },
    ],
  },
  blood: {
    title: "রক্ত লাগলে",
    links: [
      { label: "রক্তদাতার তালিকা", href: "/blood-donation" },
      { label: "রক্ত চেয়ে পোস্ট", href: "/community?kind=BLOOD&write=1" },
      { label: "ব্লাড ব্যাংক", href: "/blood-banks" },
      { label: "নিজে রক্তদাতা হোন", href: "/blood-donation/join" },
    ],
  },
  ambulance: {
    title: "অ্যাম্বুলেন্স",
    links: [
      { label: "অ্যাম্বুলেন্সের নম্বর", href: "/ambulances" },
      { label: "৯৯৯ নম্বরে কল", href: "tel:999" },
    ],
  },
  pharmacy: {
    title: "ফার্মেসি",
    links: [
      { label: "ফার্মেসির তালিকা", href: "/pharmacies" },
      { label: "কাছের ফার্মেসি", href: "/nearby" },
    ],
  },
  place: {
    title: "হাসপাতাল ও ক্লিনিক",
    links: [
      { label: "ক্লিনিকের তালিকা", href: "/clinics" },
      { label: "সরকারি হাসপাতাল", href: "/hospitals" },
      { label: "কাছে কোথায় কী", href: "/nearby" },
    ],
  },
  other: {
    title: "এটা আমাদের জানা নেই",
    links: [
      { label: "নাম দিয়ে সার্চ", href: "/search" },
      { label: "কমিউনিটিতে প্রশ্ন করুন", href: "/community?write=1" },
    ],
  },
}
