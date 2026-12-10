# Requirement Gaps & Open Decisions: The Lost & Found Detective

**Document Status:** Phase 1 — Requirement Analysis  
**Purpose:** Identify unresolved questions and policy choices that materially impact Phase 2 (Architecture & Design) and Phase 3+ implementation.  

> **Decision Labeling Legend**
> - **CONFIRMED:** Already decided in Phase 1 requirements (listed briefly only where needed to frame a dependent gap).
> - **PROPOSED:** Recommended option provided by the analysis team for stakeholder validation.
> - **NEEDS APPROVAL:** Open question requiring explicit stakeholder sign-off before Phase 2 architecture locks in choices.

---

## 1. Authentication & Identity Gaps

| Gap ID | Category | Open Question | Status / Proposed Default | Impact on Phase 2 |
| :--- | :--- | :--- | :--- | :--- |
| **GAP-01** | Authentication | **Allowed Email Domains & Role Auto-Detection:** What exact institutional email domain(s) are valid (e.g., `@college.edu`, `@student.college.edu`), and can `Student` vs. `Faculty/Staff` be distinguished automatically by email pattern/Google Workspace directory? | **Domain Auth: CONFIRMED** \| **Auto-role mapping: NEEDS APPROVAL** *(PROPOSED: Distinguish via domain/subdomain pattern or Google directory group; fallback to Faculty/Staff verification if shared domain.)* | Determines registration flow, OAuth claims parsing, and onboarding friction. |
| **GAP-02** | Authentication | **Exact OTP Trigger Policy & Delivery Channel:** Which specific actions require OTP verification (e.g., initial email verification, every passwordless login, claim submission, physical pickup handover), and should OTP be email-only or also SMS? | **OTP where appropriate: CONFIRMED** \| **Exact triggers & SMS vs. Email: NEEDS APPROVAL** *(PROPOSED: Email OTP for email registration, unrecognized logins, and physical pickup confirmation; avoid SMS unless campus provides SMS gateway budget.)* | Affects auth UX, third-party messaging providers, and operating cost. |
| **GAP-03** | Authentication | **Initial Administrator Bootstrap:** How should the very first Administrator account(s) be provisioned securely on day one? | **NEEDS APPROVAL** *(PROPOSED: Seeded via secure environment configuration / IT-verified allowlist during initial deployment.)* | Prevents unauthorized privilege takeover on launch. |

---

## 2. User Workflow & Campus Operations Gaps

| Gap ID | Category | Open Question | Status / Proposed Default | Impact on Phase 2 |
| :--- | :--- | :--- | :--- | :--- |
| **GAP-04** | User Workflows | **Found Item Custody Policy (Desk-Only vs. Peer Custody):** When a student or faculty member finds an item, must they drop it off at a designated Lost & Found/Security Desk before a claim is approved, or can finders hold items and coordinate handover directly? | **NEEDS APPROVAL** *(PROPOSED: Strongly prefer Security Desk / Department Office drop-off for safety and liability; allow "Finder Custody Pending Drop-off" status with desk hand-in required before final handover for high-value items.)* | Heavily shapes `RecoveryRequests`, privacy rules, and campus safety liability. |
| **GAP-05** | User Workflows | **Mandatory vs. Optional Photo for Found Reports:** Confirmed requirement states "Image upload encouraged" for found items. Should photo upload be mandatory for Lost & Found/Security Staff or optional in all cases? | **Encouraged: CONFIRMED** \| **Staff enforcement rule: NEEDS APPROVAL** *(PROPOSED: Optional with strong UI prompt for students/finders; strongly recommended/required for Security Desk intake unless item privacy prohibits photographing.)* | Affects form validation and Vision Intelligence coverage. |
| **GAP-06** | User Workflows | **Claiming Without a Prior Lost Report:** Can an owner browse anonymized/high-level found-item summaries and initiate a claim if they never filed a `LostReport`, or must they submit a `LostReport` first? | **NEEDS APPROVAL** *(PROPOSED: Require submitting a `LostReport` first—or auto-create one during claim—so matching, verification, and audit trails stay consistent and speculative browsing is prevented.)* | Prevents catalog shopping by fraudsters; simplifies matching pipeline. |
| **GAP-07** | User Workflows | **High-Value / Sensitive Item Policy & Staff Review Gate:** Which item categories (e.g., laptops, phones, wallets, IDs, keys) always require manual Lost & Found/Security Staff review even if the AI verification score passes? | **NEEDS APPROVAL** *(PROPOSED: Define a `sensitivity_level` per `Categories` record where high-sensitivity items always require Staff sign-off prior to pickup scheduling.)* | Directly configures `Ownership Verification Agent` handoff rules. |
| **GAP-08** | User Workflows | **Verification Retry Limits & Unclaimed Item Expiration:** How many verification attempts are allowed per claim, and after how many days does an unclaimed found item transition to institutional unclaimed property? | **NEEDS APPROVAL** *(PROPOSED: Max 1–2 automated attempts per claim before escalating to Staff; 60–90 days active window before archival/disposition.)* | Affects claim state machine, fraud thresholds, and storage housekeeping. |

---

## 3. AI Provider Selection & Accuracy Gaps

| Gap ID | Category | Open Question | Status / Proposed Default | Impact on Phase 2 |
| :--- | :--- | :--- | :--- | :--- |
| **GAP-09** | AI Provider | **External Cloud AI vs. Self-Hosted Models & Data Residency:** Does the college allow sending item descriptions and item photos to third-party cloud LLM/Vision APIs, or do campus privacy policies require specific regions, zero-data-retention agreements, or self-hosted open-weight models? | **NEEDS APPROVAL** *(PROPOSED: Cloud multimodal API with enterprise zero-retention terms if permitted by Campus IT; design behind an abstract provider adapter so models are swappable.)* | Critical gate for AI vendor selection, latency, and privacy compliance. |
| **GAP-10** | AI Provider | **Multimodal Embedding & Vision Strategy:** Will image-to-text cross-modal matching use dedicated multimodal embeddings, or vision-generated structured text + text embeddings (or both)? | **NEEDS APPROVAL** *(PROPOSED: Evaluate dual-signal approach—vision captioning/attributes + text embeddings + optional image embeddings—in Phase 2 benchmarking.)* | Determines vector storage schema (`Embeddings`) and per-report AI cost. |
| **GAP-11** | AI & Matching | **Matching Thresholds & Evaluation Dataset:** What precision/recall balance and minimum confidence thresholds should trigger owner notifications without creating alert fatigue? | **NEEDS APPROVAL** *(PROPOSED: Establish a small campus test set of sample lost/found pairs during Phase 2/4 to calibrate thresholds before launch.)* | Prevents false-positive spam or missed real matches. |

---

## 4. Technology Selection & Data Architecture Gaps

| Gap ID | Category | Open Question | Status / Proposed Default | Impact on Phase 2 |
| :--- | :--- | :--- | :--- | :--- |
| **GAP-12** | Technology Selection | **Preferred Application Stack & Campus IT Standards:** Does the college IT team mandate or prefer specific languages/frameworks (e.g., TypeScript/Node, Python/FastAPI, managed Postgres with vector search vs. separate vector store)? | **NEEDS APPROVAL** *(No irreversible technology choices made in Phase 1; awaiting stakeholder/IT alignment.)* | Determines backend, frontend, job queue, and vector DB architecture. |
| **GAP-13** | Data Architecture | **Data Retention, Deletion & Audit Policy:** Exact retention durations for active reports, recovered `HandoverRecords`, `Images` (especially PII-flagged photos), and `AuditLogs`. | **NEEDS APPROVAL** *(PROPOSED: Purge/redact PII-sensitive images shortly after confirmed recovery; retain anonymized handover & audit logs per institutional compliance window.)* | Shapes storage lifecycle policies and scheduled cleanup jobs. |
| **GAP-14** | Data Architecture | **Campus Locations Master List:** Can Campus Facilities/Security provide the canonical list of buildings, zones, and approximate proximity/adjacency map (and desk hours)? | **NEEDS APPROVAL** *(PROPOSED: Seed `CampusLocations` from official campus map data before Phase 3.)* | Required for deterministic location proximity scoring (`FR-011`). |

---

## 5. Deployment, Scalability & Operating Costs Gaps

| Gap ID | Category | Open Question | Status / Proposed Default | Impact on Phase 2 |
| :--- | :--- | :--- | :--- | :--- |
| **GAP-15** | Deployment | **Hosting Environment & Compliance:** Will the application be hosted on college-owned servers/cloud tenant or an external cloud account managed by the project team? | **NEEDS APPROVAL** | Governs infrastructure architecture, backups, and SSO/firewall configuration. |
| **GAP-16** | Scalability & SLAs | **Campus Size & Measurable NFR Targets:** What is the total student/faculty population, expected daily report volume, target UI/AI latency, and required uptime SLA? | **NEEDS APPROVAL** *(Marked in `NON_FUNCTIONAL_REQUIREMENTS.md`)* | Right-sizes database, worker queues, and hosting tiers. |
| **GAP-17** | Operating Costs | **Monthly Budget & AI Usage Caps:** What is the approved monthly operating budget for hosting, object storage, email/OTP delivery, and AI API tokens (including peak events like orientation/finals)? | **NEEDS APPROVAL** *(PROPOSED: Enforce deterministic pre-filtering, image resizing before vision calls, and daily/monthly AI cost alerts in Administrator dashboard.)* | Prevents unexpected AI or cloud bills during campus traffic spikes. |
