# Functional Requirements: The Lost & Found Detective

**Document Status:** Phase 1 — Requirement Analysis  
**Traceability:** Derived from Confirmed Requirements in [REQUIREMENTS_SPECIFICATION.md](file:///c:/Users/Admin/Desktop/New%20folder/blindspot/planning/REQUIREMENTS_SPECIFICATION.md)  

> **Priority Legend**
> - **Must Have:** Essential for core campus launch and safety.
> - **Should Have:** Important operational or user-experience capability.
> - **Could Have:** Desirable enhancement subject to budget and timeline.

---

## 1. Authentication, Onboarding & Access Control

### FR-001: User Registration & College Email Verification **[CONFIRMED]**
- **Description:** Allow campus members to register using their official college email address and verify domain ownership via a verification link or one-time passcode (OTP).
- **User Role:** Student, Faculty/Staff, Lost & Found/Security Staff (applicant), Administrator (initial bootstrap).
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Registration rejects email addresses outside the approved college email domain(s).
  - Unverified accounts cannot submit reports, view matches, or initiate claims.
  - Verification token/OTP expires after a configurable short period and invalidates prior unused tokens.
- **Dependencies:** Approved institutional email domain list; email delivery service.

### FR-002: User Authentication (Google Sign-In & OTP Verification) **[CONFIRMED]**
- **Description:** Support user login via Google Sign-In and college email credentials, requiring OTP verification where appropriate (e.g., initial email verification, unrecognized login context, or sensitive claim/handover actions).
- **User Role:** All Roles.
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Users can sign in with a valid institutional Google account without creating a separate password.
  - Non-institutional Google accounts are blocked unless explicitly whitelisted by institutional policy.
  - OTP challenges enforce attempt limits and expiration timers deterministically.
- **Dependencies:** FR-001, institutional Google OAuth policy.

### FR-003: Privileged Staff Role Request & Administrator Approval **[CONFIRMED]**
- **Description:** Prevent self-assignment of `Lost & Found/Security Staff` or `Administrator` roles; require explicit approval from an existing Administrator before privileged access is granted.
- **User Role:** Faculty/Staff or Staff Applicant (requester); Administrator (approver).
- **Priority:** Must Have
- **Acceptance Criteria:**
  - New accounts default to standard campus user (`Student` or `Faculty/Staff`) privileges only.
  - Requests for `Lost & Found/Security Staff` or `Administrator` roles enter a `pending_approval` queue visible only to Administrators.
  - Approving or rejecting a role request updates role permissions immediately and records an entry in `AuditLogs`.
- **Dependencies:** FR-001, FR-002.

### FR-004: Role-Based Access Control & Dashboards **[CONFIRMED]**
- **Description:** Enforce deterministic role-based permissions on every API action and render tailored dashboards for each of the four confirmed roles.
- **User Role:** Student, Faculty/Staff, Lost & Found/Security Staff, Administrator.
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Every backend action verifies user identity and role permissions deterministically (never via AI).
  - Student & Faculty/Staff dashboards show their own lost/found reports, potential matches, active claims, and notifications.
  - Lost & Found/Security Staff dashboard shows incoming found items, physical storage assignments, pending physical verifications, and scheduled handovers.
  - Administrator dashboard shows role-approval queues, flagged suspicious claims, system/agent health metrics, and audit logs.
- **Dependencies:** FR-001, FR-002, FR-003.

---

## 2. Item Reporting & Media Intake

### FR-005: Lost-Item Reporting **[CONFIRMED]**
- **Description:** Enable authenticated users to submit a structured lost-item report containing item name, category, optional image(s), description, last-seen location, approximate date and time, and distinguishing characteristics.
- **User Role:** Student, Faculty/Staff, Lost & Found/Security Staff (on behalf of walk-in report), Administrator.
- **Priority:** Must Have
- **Acceptance Criteria:**
  - All mandatory text/metadata fields (item name, category, description, last-seen location, approximate date/time, distinguishing characteristics) are validated before submission.
  - Image upload is optional for lost reports.
  - Upon submission, the report receives a unique ID, initial status `open`, and triggers the AI analysis workflow asynchronously.
- **Dependencies:** FR-004, `Categories`, `CampusLocations`.

### FR-006: Found-Item Reporting & Physical Storage Logging **[CONFIRMED]**
- **Description:** Enable finders and staff to submit a found-item report capturing item name, category, encouraged image upload, description, found location, found date and time, and physical storage information.
- **User Role:** Student, Faculty/Staff, Lost & Found/Security Staff.
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Form prompts clearly encourage uploading at least one clear photo of the found item.
  - Physical storage information (e.g., Security Desk Locker ID, Department Office, or Finder Custody pending drop-off) is captured and hidden from unverified claimants.
  - Found date/time cannot be set in the future.
  - Submission sets initial status `available` (or `in_custody`) and triggers the AI analysis workflow.
- **Dependencies:** FR-004, `Categories`, `CampusLocations`.

### FR-007: Image Upload & File Validation **[CONFIRMED / PROPOSED]**
- **Description:** Securely accept, validate, sanitize, and store uploaded item images for lost and found reports.
- **User Role:** All Roles submitting reports.
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Deterministic validation enforces allowed MIME types (e.g., JPEG, PNG, WebP), maximum file size, and maximum image count per report.
  - Uploaded images have EXIF metadata (such as GPS/device serials) stripped before storage and are scanned/verified for file-header integrity.
  - Storage keys are non-guessable, and access to found-item images is restricted by role and claim state.
- **Dependencies:** FR-005, FR-006.

### FR-008: Report Editing, Withdrawal & Lifecycle Management **[PROPOSED]**
- **Description:** Allow report owners and authorized staff to update details, add clarifying characteristics, or close/withdraw reports when an item is found independently.
- **User Role:** Report Owner (Student, Faculty/Staff), Lost & Found/Security Staff, Administrator.
- **Priority:** Should Have
- **Acceptance Criteria:**
  - Users can edit open reports that do not yet have an active approved handover; significant edits re-trigger AI analysis and matching.
  - Users can mark a lost report as `resolved_independently` or `withdrawn`, immediately stopping future match notifications.
  - Staff can update physical custody/storage location on found reports with an audit log entry.
- **Dependencies:** FR-005, FR-006.

---

## 3. AI Intelligence & Multi-Agent Matching

### FR-009: AI Report Text & Metadata Analysis **[CONFIRMED]**
- **Description:** Automatically analyze newly submitted or updated lost/found descriptions using the **Report Analysis Agent** to normalize attributes (brand, model, color, material, unique markings), flag missing critical info, and generate text embeddings.
- **User Role:** System (automated multi-agent pipeline); viewed by Staff/Report Owner as needed.
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Agent produces structured attribute JSON conforming to a strict schema without inventing facts not present in the input.
  - Text embeddings are stored in `Embeddings` linked to the report.
  - Prompt-injection patterns inside user descriptions are isolated as untrusted text and cannot alter system behavior.
- **Dependencies:** FR-005, FR-006.

### FR-010: AI Image Analysis (Vision Intelligence) **[CONFIRMED]**
- **Description:** Automatically analyze uploaded item images using the **Vision Intelligence Agent** to identify item type, visual traits, colors, visible brand marks, condition/wear, non-sensitive text, and generate visual embeddings.
- **User Role:** System (automated multi-agent pipeline); Staff (for inspection/override).
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Vision analysis runs on every valid uploaded image and outputs structured visual attributes plus visual embeddings.
  - If an image is blurry, dark, or obscured, the agent flags low visual confidence rather than guessing attributes.
  - If the image appears to contain sensitive PII (e.g., visible student ID number, bank card digits), the agent tags `privacy_sensitive=true` so raw display is restricted.
- **Dependencies:** FR-007.

### FR-011: Location & Time Proximity Scoring (Deterministic) **[CONFIRMED]**
- **Description:** Evaluate spatial distance/adjacency between last-seen and found campus locations and compare timestamps using deterministic rules.
- **User Role:** System (deterministic service invoked by Detective Matching Agent).
- **Priority:** Must Have
- **Acceptance Criteria:**
  - All distance, zone adjacency, and elapsed-time calculations are performed in deterministic application code (never by an LLM).
  - Reports where a found timestamp precedes a lost timestamp beyond configured user-approximation tolerance are penalized or excluded.
  - Output produces normalized spatial and temporal compatibility scores (`0.0` to `1.0`).
- **Dependencies:** FR-005, FR-006, `CampusLocations`.

### FR-012: Semantic & Multimodal Similarity Matching **[CONFIRMED]**
- **Description:** Compare lost and found reports across text embeddings, visual embeddings, structured attributes, and spatiotemporal scores using the **Detective Matching Agent**.
- **User Role:** System (automated multi-agent pipeline).
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Deterministic pre-filtering narrows candidate pairs (e.g., open status, compatible category/parent category, valid time window) before deep AI comparison.
  - Matching handles text-to-text, image-to-image, and cross-modal (text-to-image) comparisons when one report lacks a photo.
  - Matching execution runs asynchronously without blocking report submission UI.
- **Dependencies:** FR-009, FR-010, FR-011.

### FR-013: Candidate Ranking & Match Explanations **[CONFIRMED]**
- **Description:** Rank candidate matches by composite similarity and generate clear, plain-language explanations summarizing matching and conflicting signals.
- **User Role:** Student, Faculty/Staff (match alerts), Lost & Found/Security Staff (triage).
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Candidates exceeding the minimum confidence threshold are persisted in `PotentialMatches` with component scores and rank.
  - Every ranked match includes a human-readable explanation citing observed attributes, location, and time alignment.
  - Explanations never leak hidden found-item details reserved for ownership verification (e.g., hidden sticker locations or exact storage locker).
- **Dependencies:** FR-012.

---

## 4. Notifications, Claims & Ownership Verification

### FR-014: Potential Match Notification Delivery **[CONFIRMED]**
- **Description:** Trigger timely notifications via the **Notification Agent** when high-confidence potential matches are found or when claim/recovery statuses change.
- **User Role:** Student, Faculty/Staff, Lost & Found/Security Staff.
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Potential owners receive an in-app and email alert (per preferences) summarizing the match without exposing sensitive found-item photos or storage locations.
  - Duplicate notifications for the same `lost_report_id` and `found_report_id` pair are prevented deterministically.
  - Notification delivery status is logged in `Notifications`.
- **Dependencies:** FR-013.

### FR-015: Claim Initiation & Duplicate/Fraud Guardrails **[CONFIRMED]**
- **Description:** Allow a user (from a matched alert or guided search) to initiate a formal ownership claim on an available found item, subject to deterministic duplicate and rate-limit checks.
- **User Role:** Student, Faculty/Staff.
- **Priority:** Must Have
- **Acceptance Criteria:**
  - A user cannot submit multiple active claims for the same found item.
  - Deterministic rules enforce cooldowns or maximum active claims per user within a time window to deter bulk claiming.
  - Initiating a claim creates a `Claims` record in `pending_verification` state and invokes the Ownership Verification workflow.
- **Dependencies:** FR-004, FR-006, FR-014.

### FR-016: Dynamic Ownership Verification Question Generation **[CONFIRMED]**
- **Description:** Generate tailored ownership verification questions using the **Ownership Verification Agent** based on hidden found-item details (visual features, staff notes, or unshared attributes) that a true owner should know.
- **User Role:** System (Ownership Verification Agent); Staff (optional question review/addition for high-value items).
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Questions target specific, non-public attributes of the found item (e.g., lock-screen wallpaper, specific case damage, contents of a pouch) and never reveal the expected answer in the prompt text.
  - If the found report lacks sufficient distinguishing details for automated questions, the system escalates to Lost & Found/Security Staff for manual verification prompts.
  - Expected reference facts are stored securely and hidden from the claimant's API responses.
- **Dependencies:** FR-015, FR-009, FR-010.

### FR-017: Verification Response Submission & Automated Evaluation **[CONFIRMED]**
- **Description:** Allow claimants to answer verification questions and evaluate their responses against expected found-item evidence, producing an evidence-backed assessment for staff/system decisioning.
- **User Role:** Claimant (Student, Faculty/Staff); System (Ownership Verification Agent); Lost & Found/Security Staff (final reviewer where required).
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Claimants have a strictly bounded attempt count and submission window.
  - Evaluation scores each answer (`pass`, `partial`, `fail`) with rationale while deterministic rules compute aggregate pass/fail thresholds.
  - High-value or sensitive items (e.g., laptops, phones, wallets, IDs) require Lost & Found/Security Staff approval before advancing to recovery, even on a strong automated pass. **[PROPOSED]**
- **Dependencies:** FR-016.

### FR-018: Fraud Detection & Suspicious Claim Escalation **[CONFIRMED]**
- **Description:** Detect anomalous claim behavior (e.g., repeated failed verifications, multiple competing claims on the same item, inconsistent timelines, or prompt-injection attempts) and route flagged claims to Administrators.
- **User Role:** System (Supervisor/Verification Agents + deterministic rules); Administrator; Lost & Found/Security Staff.
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Claims exceeding risk thresholds are automatically marked `flagged_suspicious` and locked from recovery scheduling.
  - Administrators receive an escalation alert with full claim history, responses, and risk indicators.
  - Administrators can dismiss the flag, request additional proof, reject the claim, or suspend the user account, with mandatory audit logging.
- **Dependencies:** FR-015, FR-017.

---

## 5. Recovery Coordination, Handover & Oversight

### FR-019: Recovery Request & Pickup Coordination **[CONFIRMED]**
- **Description:** Coordinate physical pickup scheduling between an approved claimant and Lost & Found/Security Staff (or verified custody holder) via the **Recovery Coordination Agent**.
- **User Role:** Claimant, Lost & Found/Security Staff.
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Pickup location and available desk/office time windows are shared only after claim verification succeeds.
  - System generates a unique one-time pickup verification code (or OTP) for the claimant.
  - Competing claims on the same found item are automatically paused or marked `on_hold` once one claim enters `approved_for_recovery`.
- **Dependencies:** FR-017, FR-018.

### FR-020: Physical Item Verification by Staff **[CONFIRMED]**
- **Description:** Provide Lost & Found/Security Staff with a structured checklist to inspect the physical item alongside the claimant's identity and live proof (e.g., unlocking a phone, matching college ID card, confirming pickup OTP) prior to handover.
- **User Role:** Lost & Found/Security Staff.
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Staff must confirm claimant college ID / identity match, pickup verification code/OTP, and physical item inspection before handover can be finalized.
  - If physical inspection fails (item does not match claimant), staff can reject handover on the spot, re-open the found item, and trigger a suspicious-claim flag.
- **Dependencies:** FR-019.

### FR-021: Handover Recording & Digital Confirmation **[CONFIRMED]**
- **Description:** Record immutable completion of item return (`HandoverRecords`) and require confirmation from both Staff and the Claimant.
- **User Role:** Lost & Found/Security Staff, Claimant.
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Finalizing handover transitions `FoundReport`, linked `LostReport` (if any), `Claim`, and `RecoveryRequest` to `recovered` / `completed` atomically.
  - Digital confirmation timestamp, staff ID, and claimant ID are stored in `HandoverRecords` and `AuditLogs`.
  - No further claims can be initiated against a `recovered` found item.
- **Dependencies:** FR-020.

### FR-022: Post-Recovery Closure & Status Tracking **[CONFIRMED]**
- **Description:** Provide real-time timeline visibility for users and staff across all lifecycle stages and close out related open notifications/matches once recovery is confirmed.
- **User Role:** All Roles.
- **Priority:** Should Have
- **Acceptance Criteria:**
  - Claimants and finders see accurate status updates without exposing private details of the other party unnecessarily.
  - Other `PotentialMatches` linked to the recovered item are automatically marked `closed_item_recovered`.
- **Dependencies:** FR-021.

### FR-023: Administrator Monitoring, Audit Logs & System Health **[CONFIRMED]**
- **Description:** Provide Administrators with monitoring views covering active reports, recovery metrics, suspicious claim queues, `AgentExecutions` failures/latency, and searchable `AuditLogs`.
- **User Role:** Administrator.
- **Priority:** Must Have
- **Acceptance Criteria:**
  - Administrators can filter audit logs by user, action type, entity ID, and date range.
  - Failed AI agent jobs (`AgentExecutions`) are surfaced with error summaries and a safe manual retry option.
  - Audit logs are read-only/append-only in the application UI.
- **Dependencies:** FR-003, FR-004.

### FR-024: Notification Center & User Preferences **[PROPOSED]**
- **Description:** Provide an in-app notification center with read/unread state and configurable user notification preferences (subject to mandatory security/claim alerts).
- **User Role:** All Roles.
- **Priority:** Should Have
- **Acceptance Criteria:**
  - Users can view chronological notifications and mark them as read.
  - Critical security alerts (OTP, claim decision, handover confirmation) cannot be disabled by users.
- **Dependencies:** FR-014.
