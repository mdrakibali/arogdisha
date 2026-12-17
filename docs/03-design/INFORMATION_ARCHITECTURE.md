# Information Architecture — Arogdisha

- **Document Status:** `IN_REVIEW`
- **Scope:** Thakurgaon District Public Website, Google-Authenticated Account Hub, and Admin & Moderation Portal (`1440px` / `768px` / `390px`).

---

## 1. Public Website Navigation (`11:84`, `51:777`, `4:103`)

- **Compact Top Navbar (Desktop):**
  - Left: `arogdisha` logo (`62:239`) linking to `/`.
  - Primary links / dropdowns (verified in `11:84` and `51:777`):
    - **হাসপাতাল** (Hospital) / **ডাক্তার** (Doctors) / **ডায়াগনস্টিক** (Clinics & Diagnostics) / **ব্লাড ব্যাংক** (Blood Banks)
    - **অন্যান্য সেবা ▾** (`11:84`): পরীক্ষার মূল্য (Test Prices), ফার্মেসি (Pharmacies), অ্যাম্বুলেন্স (Ambulances), ডাক্তার (Doctors)
    - **সহায়তা ▾** (`11:84`): জরুরি যোগাযোগ (Emergency Contacts), হাসপাতাল গাইড (Hospital Guide), তথ্য সংশোধন (Corrections), তথ্যের স্বচ্ছতা (Transparency), আমাদের সম্পর্কে (About), নতুন ডাক্তার / প্রতিষ্ঠান যোগ করুন (Contribute)
    - **অভিজ্ঞতা** (Public Experiences & Reviews)
  - Right: **প্রবেশ করুন** (Sign in with Google) when signed out, or Account menu (`68:1288`, `75:1642`) when signed in.
- **Mobile Menu Overlay (`51:777`):** Single-column drawer listing all 8 service categories, অভিজ্ঞতা ও অভিযোগ, Google দিয়ে প্রবেশ করুন, and মেনু বন্ধ করুন.

---

## 2. Public Content Domains

1. **Public Healthcare Discovery:** Thakurgaon 250-bed General Hospital & Visitor Guide, Doctors (controlled specialties + multi-chamber), Clinics & Diagnostics (services + standardized test catalog + price comparison), Blood Banks (transfusion services/fees only), Pharmacies, Ambulances, Emergency Contacts (`16263`, `999`, local), Global Search.
2. **Citizen Trust & Info Pages:** About, How It Works, Transparency, Contact, FAQ, Privacy Policy, Terms of Service, Medical Disclaimer. *(Android Download & APK Install Guide are deferred.)*
3. **Community & Account (Google Auth Required for Writes):**
   - Contribution Hub (6 categories: Doctor, Clinic/Diagnostic, Blood Bank, Pharmacy, Ambulance, Corrections) + contextual edits on entity pages.
   - Public Reviews (Doctors, Clinics, Blood Banks — approved-only averages) & Separate Complaint Submission.
   - Account Hub (`/account/*`): Profile, My Contributions (track/edit/withdraw/resubmit), My Reviews, My Complaints, Settings.

---

## 3. Admin & Moderation Portal IA (`52:587` — Primary Emerald Sidebar)

Grouped into 4 sidebar sections:
- **WORKSPACE:** Overview (`D01`)
- **DIRECTORY:** Doctors (`D07`, `D08`), Clinics & diagnostics (`D02`, `D12`, `D16`), Blood banks (`D09`, `D13`), Pharmacies & ambulance (`D10`), Test prices (`D14`, `D18`)
- **COMMUNITY:** New submissions (`D11`, `D17`), Ratings & reviews (`D04`, `D05`), Public complaints (`D15`)
- **GOVERNANCE:** Verification (`D03`), Audit log (`D06`), Contributors & roles (`D19`)

