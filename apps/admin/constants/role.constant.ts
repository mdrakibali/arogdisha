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
  TRUSTED_CONTRIBUTOR: {
    label: "বিশ্বস্ত তথ্যদাতা",
    can: "সাধারণ ব্যবহারকারীর সব কাজ। তাঁর দেওয়া চেম্বারের সময় একজন মেলালেই প্রকাশ পায়, অন্যদের বেলায় দুজন লাগে।",
  },
  VERIFIER: {
    label: "যাচাইকারী",
    can: "ফোন করে বা গিয়ে তথ্য যাচাই করেন এবং পরীক্ষার দাম ঠিক করেন।",
  },
  MODERATOR: {
    label: "মডারেটর",
    can: "ডাক্তার, হাসপাতাল ও দাম সম্পাদনা করেন। জমা তথ্য, রিভিউ, পোস্ট ও মন্তব্যে সিদ্ধান্ত দেন।",
  },
  ADMIN: {
    label: "অ্যাডমিন",
    can: "সব কাজ। শুধু অ্যাডমিন অন্যের ভূমিকা বদলাতে, অ্যাকাউন্ট স্থগিত করতে ও অডিট লগ দেখতে পারেন।",
  },
}

export const ROLE_OPTIONS = USER_ROLES.map((value) => ({
  value,
  label: ROLE_GUIDE[value].label,
}))
