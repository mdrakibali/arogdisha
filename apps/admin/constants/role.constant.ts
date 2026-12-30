import { USER_ROLES, type UserRole } from "@arogdisha/contracts"

/** What each role is called on screen and what it lets a person do. */
export const ROLE_GUIDE: Record<
  UserRole,
  { readonly label: string; readonly can: string }
> = {
  USER: {
    label: "সাধারণ ব্যবহারকারী",
    can: "তথ্য যোগ ও সংশোধনের প্রস্তাব, রিভিউ, পোস্ট ও মন্তব্য করতে পারেন।",
  },
  ADMIN: {
    label: "অ্যাডমিন",
    can: "সব কাজ: তথ্য সম্পাদনা, জমা তথ্য, রিভিউ ও পোস্টে সিদ্ধান্ত, ভূমিকা বদলানো ও অ্যাকাউন্ট স্থগিত করা।",
  },
}

export const ROLE_OPTIONS = USER_ROLES.map((value) => ({
  value,
  label: ROLE_GUIDE[value].label,
}))
