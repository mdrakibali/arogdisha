# Component Inventory — Arogdisha

- **Document Status:** `IN_REVIEW`
- **Target Primitives:** `shadcn/ui` + Lucide Icons + Tailwind CSS v4 *(No component code authored in Phase 03)*

---

## 1. Layout & Navigation Components

| Component | Figma Ref | Description |
| --- | --- | --- |
| **PublicNavbar** | `4:103`, `11:84`, `68:1288` | Compact top bar: `arogdisha` logo (`62:239`), primary links, `অন্যান্য সেবা` & `সহায়তা` dropdowns (`11:84`), Google Sign-In / Account menu |
| **MobileDrawer** | `51:777` | Full-height `390px` navigation drawer with 8 service links, experiences/complaints, Google sign-in, close button |
| **AdminSidebar** | `52:587` | Primary emerald (`#064E3B`) left rail with white `arogdisha` logo, `THAKURGAON • ADMIN`, 4 grouped sections, active state, bottom staff card |
| **AdminTopBar** | `52:587` | Breadcrumb (`Admin / ...`), `Search records ⌘K` trigger, `View site` external button |
| **Footer** | `4:103` | Brand summary, Thakurgaon scope & non-government medical disclaimer, directory/trust/legal links |

---

## 2. Domain Discovery & Data Display Components

| Component | Figma Ref | Key Elements & Rules |
| --- | --- | --- |
| **CategoryTileGrid** | `4:103`, `52:158` | 8 service tiles (`হাসপাতাল`, `ডাক্তার`, `ডায়াগনস্টিক`, `পরীক্ষার মূল্য`, `ফার্মেসি`, `ব্লাড ব্যাংক`, `অ্যাম্বুলেন্স`, `নাগরিক সহায়তা`) with Lucide icons |
| **FacilityCard / DoctorCard** | `21:375`, `21:647`, `21:1333` | Name (BN/EN), controlled specialty/type badge, upazila, verification badge, external Google Maps direction link |
| **ChamberScheduleCard** | `21:515`, `59:274` | Independent chamber address, weekly days, time slots, fee (`BDT`), contact, source, `last_verified_at`, non-guarantee disclaimer |
| **TestPriceComparisonTable** | `21:1015`, `49:200`–`49:725` | Comparable test method, facility name, price (`৳` / `Unavailable` never `0`), unit, source, verification date, neutral sort |
| **BloodBankServiceList** | `21:1448`, `44:719` | Transfusion services, tests, and service fees with explicit non-sale notice |
| **RatingSummary & ReviewCard** | `59:233`, `60:275`, `39:130` | 5-star display (calculated from `APPROVED` reviews only), review count, approved review cards, report post trigger (`49:165`) |
| **VerificationBadge & StaleBanner** | `22:1548`, `21:515` | `Verified` / `Needs verification` / `Stale` (`তথ্য হালনাগাদ প্রয়োজন`) with `last_verified_at` |

---

## 3. Forms, Modals & Reusable UI States (`22:1548`, `49:150`–`59:222`, `63:1276`–`63:1745`)

- **GoogleSignInCard / Modal:** `39:251`, `49:181`, `59:222`, `22:1548`.
- **Controlled Select Dropdowns:** Specialty (`63:1276`/`1391`), Service type (`63:1470`/`1537`), Upazila (`63:1592`/`1643`), Chamber (`63:1694`/`1745`).
- **Contribution & Editor Forms:** 6-category contribution forms (`56:188`–`77:2067`), Review forms (`55:158`–`55:421`), Complaint form (`21:2519`).
- **Confirmation & Destructive Overlays:** Submission accepted (`49:173`, `59:206`, `59:214`), Report accepted (`49:192`), Withdraw confirmation (`53:269`).
- **System State Cards (`22:1548`):** Loading (`লোড হচ্ছে`), Empty (`কোনো ফলাফল পাওয়া যায়নি`), Network Error (`সংযোগে সমস্যা`), Stale Data (`তথ্য হালনাগাদ প্রয়োজন`), 404 (`৪০৪ — পেজ পাওয়া যায়নি`), Auth Required (`প্রবেশ করা প্রয়োজন`), Auth Failed (`প্রবেশ সফল হয়নি`), Under Review (`পর্যালোচনাধীন`), Needs Revision (`সংশোধন প্রয়োজন`). *(Note: `22:1548` includes a legacy "No location permission" card that is excluded per `BR-037`.)*

