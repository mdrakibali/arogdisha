import type { MetadataRoute } from "next"

/** Lets phones add the site to the home screen and open it like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "আরোগদিশা — ঠাকুরগাঁওয়ের স্বাস্থ্যতথ্য",
    short_name: "আরোগদিশা",
    description:
      "ঠাকুরগাঁওয়ের হাসপাতাল, ডাক্তার, পরীক্ষার খরচ ও জরুরি নম্বর এক জায়গায়।",
    lang: "bn",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#064e3b",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcuts: [
      { name: "জরুরি নম্বর", url: "/emergency" },
      { name: "ডাক্তার খুঁজুন", url: "/doctors" },
      { name: "কাছের সেবা", url: "/nearby" },
    ],
  }
}
