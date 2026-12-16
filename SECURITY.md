# Security & Privacy Policy — Arogdisha (আরোগদিশা)

Arogdisha handles civic healthcare navigation, pricing transparency, and community-submitted facility feedback. Protecting citizen privacy, reporter safety, and platform integrity is a core requirement from Phase 00 onward.

---

## 1. Responsible Vulnerability Disclosure

If you discover a security vulnerability, privacy exposure, or unsafe data flow in this repository:

- **Do not** open a public GitHub issue with exploit details, sensitive data, or reproduction payloads that expose user data.
- **Do not** publish unverified vulnerability claims publicly before maintainers have had a reasonable opportunity to investigate and remediate.
- **Reporting Channel:** A dedicated security contact channel has **not yet been established** during Phase 00. Until a formal security contact is published in this file, please report concerns privately to the repository owner via GitHub's private vulnerability reporting feature (if enabled) or direct maintainer contact.

---

## 2. Healthcare Data Privacy & Data Minimization

- **No Patient Medical Records:** Do not collect, store, or request patient medical records, diagnoses, prescriptions, or clinical histories during discovery research or platform operation.
- **No Unnecessary Identifiers:** Do not collect National ID (NID) numbers, passport numbers, or unnecessary personal identifiers.
- **Research Hygiene:** Never commit raw interview transcripts, private field research responses, or identifiable participant records to Git. Store private research materials strictly outside the public repository (see `.gitignore`).
- **No Automated Medical Advice:** Arogdisha must never provide automated medical diagnosis, symptom triage, or prescriptions.
- **Institutional Boundary:** Never represent Arogdisha as an official government hospital service.

---

## 3. Reporter & Community Safety

- **Protection Against Retaliation:** Harassment, broker, or incident reporting workflows must never expose complainants or contributors to retaliation.
- **No Unverified Allegations:** Never publish unverified allegations against identifiable individuals (doctors, nurses, staff, or citizens).
- **Human Moderation Gate:** Community-submitted facility updates, price corrections, and feedback must undergo human verification before public publication.

---

## 4. Credential & Secret Management

- Never commit `.env` files, API tokens, database connection strings, Better Auth secrets, Cloudflare tokens, or Android APK signing keystores.
- Client applications (Website, Android, Admin UI) must never contain server-only secrets or direct database credentials.
- Signing keys for Android APK releases must be managed securely outside version control.

---

## 5. Access Control & System Boundaries

- **No Unauthorized Scraping:** Do not scrape, probe, or access restricted hospital internal systems or private databases.
- **Least Privilege:** Enforce role-based access control (RBAC) for administrators and data moderators; restrict production database and infrastructure access to authorized maintainers only.
- **Frontend/Backend Separation:** Keep frontend applications decoupled from database implementation details via validated API contracts.

---

## 6. Incident Reporting & Future Security Reviews

- **Incident Boundaries:** Security incidents, suspected data leaks, or compromised credentials must be escalated immediately to the project owner, with affected tokens rotated and public exposure contained before post-mortem documentation.
- **Mandatory Pre-Launch Reviews:**
  - A **detailed security architecture & threat model review** must be completed in Phase 08–10.
  - A **detailed legal and privacy compliance review** must be completed before public pilot deployment (Phase 11).
