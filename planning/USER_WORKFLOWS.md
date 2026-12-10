# User Workflows: The Lost & Found Detective

**Document Status:** Phase 1 — Requirement Analysis  
**Scope:** End-to-End Workflows (A through M)  

---

## End-to-End Lifecycle Overview

```mermaid
flowchart LR
    A["A. Register & Login"] --> B["B. Lost Report"]
    A --> C["C. Found Report"]
    B --> D["D. AI Analysis"]
    C --> D
    D --> E["E. Matching Engine"]
    E --> F["F. Owner Notification"]
    F --> G["G. Claim Initiated"]
    G --> H["H. Verification Questions"]
    H --> I["I. Claim Evaluated"]
    I -->|Pass| J["J. Staff Physical Check"]
    I -->|Suspicious / Fail| M["M. Admin Fraud Review"]
    J -->|Verified| K["K. Handover"]
    J -->|Mismatch| M
    K --> L["L. Recovery Confirmed"]
```

---

## Workflow A: Student Registers and Logs In **[CONFIRMED]**

1. Student opens the web app and chooses **Sign in with Google** (institutional account) or **Register with College Email**.
2. Deterministic auth check verifies the email domain matches the approved college domain list.
3. System sends an email verification link or **OTP** to the student's college email (and enforces OTP when required by login/security policy).
4. Once verified, the student account is activated with the `Student` role and redirected to the Student Dashboard.
5. *(Staff Variant)* If an applicant requests `Lost & Found/Security Staff` privileges, the request is queued for **Administrator** approval before elevated access is enabled.

```mermaid
flowchart TD
    Start(["Student Visits App"]) --> Choice{"Auth Method"}
    Choice -->|Google Sign-In| Google["Verify Institutional Google Account"]
    Choice -->|College Email| Email["Enter College Email"]
    Google --> Domain{"Valid College Domain?"}
    Email --> Domain
    Domain -->|No| Reject["Reject: Non-Campus Email"]
    Domain -->|Yes| OTP["Send Email Verification / OTP"]
    OTP --> Verify{"OTP / Link Valid?"}
    Verify -->|No| Retry["Show Error & Enforce Attempt Limit"]
    Verify -->|Yes| Active["Activate Account with Student Role"]
    Active --> Dash(["Load Student Dashboard"])
```

---

## Workflow B: Student Reports a Lost Item **[CONFIRMED]**

1. Authenticated student selects **Report Lost Item** on their dashboard.
2. Student completes required fields: item name, category, description, last-seen campus location, approximate date/time, and distinguishing characteristics.
3. Student optionally attaches one or more images (e.g., an old photo of the laptop/bag).
4. Deterministic validation verifies required fields, valid timestamp (not in the future), and safe image upload constraints (if provided).
5. System saves `LostReports` record (`status = open`), logs audit metadata, confirms receipt immediately to the student, and triggers **Workflow D (AI Analysis)**.

---

## Workflow C: Student or Staff Reports a Found Item **[CONFIRMED]**

1. Authenticated finder (Student, Faculty/Staff, or Lost & Found/Security Staff) selects **Report Found Item**.
2. Finder enters item name, category, description, found location, found date/time, and **physical storage information** (e.g., *"Turned in to Main Security Desk, Shelf A3"* or *"Held by Science Dept Office Room 204"*).
3. UI strongly encourages uploading clear photo(s) of the item (highlighting hidden/distinguishing features for staff/AI use—never shown publicly).
4. Deterministic validation verifies required fields, non-future timestamp, and image security checks (stripping EXIF metadata).
5. System saves `FoundReports` record (`status = available`), confirms receipt to the finder, and triggers **Workflow D (AI Analysis)**.

---

## Workflow D: AI Analyzes Reports **[CONFIRMED]**

1. Upon creation or major edit of a `LostReport` or `FoundReport`, the **Supervisor/Orchestrator Agent** initiates an asynchronous analysis job (`AgentExecutions`).
2. **Report Analysis Agent** extracts normalized structured traits (category cues, brand, color, material, unique markings), checks for ambiguity, and generates text embeddings (`Embeddings`).
3. If image(s) exist, **Vision Intelligence Agent** inspects each image to extract visual attributes, non-sensitive OCR text, visual embeddings, and a `privacy_sensitive` flag (e.g., if an ID card or bank card is visible).
4. If an AI step fails or times out, the report remains safely saved and the job is queued for retry or flagged for manual staff triage.
5. Once analysis completes, the Supervisor triggers **Workflow E (Matching Engine)**.

```mermaid
sequenceDiagram
    participant App as Application Backend
    participant Sup as Supervisor Agent
    participant Rep as Report Analysis Agent
    participant Vis as Vision Intelligence Agent
    participant DB as Data Store

    App->>DB: Save Lost/Found Report (status: open/available)
    App->>Sup: Enqueue Report Analysis Job
    par Text & Metadata Analysis
        Sup->>Rep: Analyze text + metadata (sanitized)
        Rep->>DB: Store structured summary + text embedding
    and Image Analysis (if images attached)
        Sup->>Vis: Analyze uploaded image(s)
        Vis->>DB: Store visual traits, privacy flag + image embedding
    end
    Sup->>App: Analysis Complete -> Trigger Matching
```

---

## Workflow E: Matching Engine Identifies Potential Matches **[CONFIRMED]**

1. **Deterministic Pre-Filter** narrows the search space to opposite-side active reports (`open` lost vs. `available` found) within compatible categories and a valid chronological window.
2. **Deterministic Location & Time Scoring** computes campus zone distance/adjacency (`CampusLocations`) and elapsed-time compatibility.
3. **Detective Matching Agent** compares text embeddings, visual embeddings (including cross-modal text-to-image alignment), and structured attributes against the shortlisted candidates.
4. Candidates exceeding the configured threshold are ranked by composite score (`PotentialMatches`) with plain-language **match explanations** (omitting any restricted hidden details).
5. Top matches trigger **Workflow F (Owner Notification)** and appear in the Staff triage queue.

---

## Workflow F: Owner Receives a Notification **[CONFIRMED]**

1. **Notification Agent** receives high-confidence `PotentialMatches` events.
2. Deterministic deduplication confirms the owner has not already been alerted for this exact lost/found pair.
3. Agent formats a clear, privacy-safe notification (e.g., *"A found item near Library Wing B matches your lost wireless headphones report. Review match details and verify ownership to claim."*) without exposing raw found-item photos or physical storage location.
4. Notification is recorded in `Notifications` and delivered via in-app alert and email (respecting channel policies).

---

## Workflow G: Owner Initiates a Claim **[CONFIRMED]**

1. Owner opens the match alert (or searches eligible category summaries if no prior lost report was filed **[PROPOSED]**) and clicks **Claim This Item**.
2. Deterministic guardrails verify:
   - The found item is still `available` (not already `recovered`).
   - The user does not already have an active claim on this item.
   - The user has not exceeded claim rate limits.
3. System creates a `Claims` record (`status = pending_verification`), logs to `AuditLogs`, and invokes **Workflow H (Verification Questions)**.

---

## Workflow H: Verification Questions Are Generated **[CONFIRMED]**

1. **Ownership Verification Agent** inspects the `FoundReport` (text, vision traits, distinguishing marks) and any `LostReport` context.
2. Agent selects non-public, distinguishing facts (e.g., sticker design, internal contents, lock-screen description, case damage) and generates 2–4 targeted verification questions (`VerificationQuestions`).
3. Expected answers/reference attributes are stored privately and **never** sent to the claimant's browser.
4. *Fallback:* If the found item has too few distinguishing details for reliable questions, the claim is routed to **Lost & Found/Security Staff** to supply manual verification prompts or require in-person proof.

---

## Workflow I: Claim Is Evaluated **[CONFIRMED]**

1. Claimant submits answers (`VerificationResponses`) within the allowed attempt limit and time window.
2. **Ownership Verification Agent** evaluates each response against the hidden reference evidence (`pass`, `partial`, `fail`) with written reasoning.
3. Deterministic scoring rules combine question scores and check for fraud indicators (e.g., rapid guessing, inconsistent timeline, prompt injection in answer text):
   - **High Risk / Suspicious:** Claim transitions to `flagged_suspicious` → **Workflow M**.
   - **Fail:** Claim is marked `verification_failed` (or allows bounded retry per policy); owner notified.
   - **Pass (Standard Item):** Transitions to `verified_pending_staff` or `approved_for_recovery` per institutional policy.
   - **Pass (High-Value / Sensitive Item) [PROPOSED]:** Requires Lost & Found/Security Staff review before `approved_for_recovery`.

```mermaid
flowchart TD
    Submit["Claimant Submits Answers"] --> Agent["Ownership Verification Agent Evaluates Responses"]
    Agent --> Rules{"Deterministic Threshold & Fraud Check"}
    Rules -->|Suspicious Pattern / Injection| Flag["Status: flagged_suspicious -> Workflow M"]
    Rules -->|Below Threshold| Fail["Status: verification_failed -> Notify Claimant"]
    Rules -->|Passes Threshold| Policy{"High-Value or Staff Review Required?"}
    Policy -->|Yes| StaffRev["Staff Reviews Answers & Evidence"]
    StaffRev -->|Approve| Approve["Status: approved_for_recovery"]
    StaffRev -->|Reject / Flag| Flag
    Policy -->|No| Approve
```

---

## Workflow J: Staff Verifies the Physical Item **[CONFIRMED]**

1. Once a claim reaches `approved_for_recovery`, **Recovery Coordination Agent** schedules a campus pickup window (`RecoveryRequests`), reveals the designated desk/pickup location, and issues a one-time **pickup verification code / OTP** to the claimant.
2. Claimant arrives at the Lost & Found/Security Desk (or designated custody point) with their college ID and pickup code.
3. **Lost & Found/Security Staff** retrieves the physical item using `storage_location_info` and executes the physical verification checklist:
   - Verifies claimant's college ID matches the approved `claimant_user_id`.
   - Verifies the pickup verification code / OTP.
   - Inspects the physical item with the claimant (e.g., claimant unlocks phone, demonstrates key fit, or confirms physical traits).
4. If physical verification fails, Staff halts handover, re-opens the `FoundReport`, and escalates the claim to `flagged_suspicious` (**Workflow M**).

---

## Workflow K: Item Is Handed Over **[CONFIRMED]**

1. Upon passing physical verification, Staff hands over the physical item to the claimant.
2. Staff clicks **Confirm Handover** in the Staff Dashboard, recording verification checks and optional handover notes.
3. Claimant provides digital confirmation (e.g., confirming pickup OTP/acknowledgment in-app or at the desk terminal). **[PROPOSED]**

---

## Workflow L: Recovery Is Confirmed **[CONFIRMED]**

1. System executes an atomic transaction creating an immutable `HandoverRecords` entry.
2. `RecoveryRequest`, `Claim`, `FoundReport`, and linked `LostReport` all transition to `recovered` / `completed`.
3. Any competing `PotentialMatches` for that item are automatically closed (`closed_item_recovered`).
4. **Notification Agent** sends recovery confirmation receipts to the owner (and a thank-you/closure notice to the finder without exposing owner PII).
5. `AuditLogs` records the complete chain of custody.

```mermaid
sequenceDiagram
    participant C as Claimant
    participant S as Lost & Found Staff
    participant Rec as Recovery Agent / Backend
    participant Notif as Notification Agent
    participant DB as Audit & Data Store

    Rec->>C: Send Pickup Window, Desk Location & One-Time Code
    C->>S: Present College ID + Pickup Code at Desk
    S->>S: Retrieve Item & Perform Physical Check
    alt Physical Check Passes
        S->>Rec: Submit Handover Confirmation + Staff Check
        C->>Rec: Confirm Receipt / OTP
        Rec->>DB: Atomic Write: HandoverRecords + Close Reports/Matches + AuditLog
        Rec->>Notif: Send Recovery Complete Notices
    else Physical Check Fails
        S->>Rec: Reject Handover & Flag Claim
        Rec->>DB: Re-open FoundReport + Escalate to Admin (Workflow M)
    end
```

---

## Workflow M: Administrator Handles Suspicious Claims **[CONFIRMED]**

1. A claim enters `flagged_suspicious` via:
   - Automated fraud signals (multiple failed verifications, rapid multi-item claiming, prompt-injection payload, impossible timeline), OR
   - Manual escalation by Lost & Found/Security Staff during review or physical check.
2. Claim is immediately locked from recovery scheduling, and **Notification Agent** alerts the **Administrator**.
3. Administrator opens the **Suspicious Claims Queue**, reviewing:
   - Claimant history (prior claims, failure rates, account age).
   - Submitted `VerificationResponses` vs. `FoundReport` evidence.
   - `AgentExecutions` fraud/injection indicators and `AuditLogs`.
4. Administrator takes one of four deterministic actions (all recorded in `AuditLogs`):
   - **Request Additional Proof / Re-verify:** Return claim to staff for supervised manual check.
   - **Dismiss Flag:** Clear false alarm and resume normal evaluation/recovery.
   - **Reject Claim:** Close claim as `rejected_fraud` and notify claimant.
   - **Suspend Account:** Restrict user account from filing claims pending campus disciplinary review.
