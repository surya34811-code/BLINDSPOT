# Requirements Specification: The Lost & Found Detective

**Document Status:** Phase 1 — Requirement Analysis  
**Scope:** Consolidated Confirmed Requirements, System Boundaries, and Conceptual Database Requirements  

> **Plain-Language Note on Technical Terms Used Here**
> - **Embeddings:** Numerical representations (lists of numbers) created by AI that capture the *meaning* of text or visual features of an image so the computer can measure how similar two items are.
> - **Deterministic Logic:** Standard rule-based software code that always produces the exact same output for the same input (used for math, dates, permissions, and status rules—never guessed by an AI).
> - **Audit Log:** An uneditable chronological record of important actions (who did what and when) used for security and dispute investigation.

---

## 1. Confirmed System Requirements

### 1.1 Authentication & Access Control **[CONFIRMED]**
- **College Email Verification:** Users must verify ownership of an authorized institutional email address.
- **Google Sign-In:** Users can authenticate using Google Sign-In (restricted/verified against the college domain or verified email policy).
- **OTP Verification:** One-Time Passcode (OTP) verification is used where appropriate (e.g., email verification, high-risk actions such as sensitive claim submission or handover confirmation, subject to stakeholder policy).
- **Administrator Approval for Privileged Staff:** Users requesting Lost & Found / Security Staff or Administrator privileges cannot self-activate; an existing Administrator must review and approve role elevation.

### 1.2 Lost-Item Reporting **[CONFIRMED]**
Every lost-item report must capture:
- Item name
- Category
- Optional image(s)
- Description
- Last-seen location
- Approximate date and time
- Distinguishing characteristics (e.g., scratches, stickers, case color, engraving, contents)

### 1.3 Found-Item Reporting **[CONFIRMED]**
Every found-item report must capture:
- Item name
- Category
- Image upload (strongly encouraged in UI; **[PROPOSED]** policy decision on whether optional or mandatory for specific roles/items—see `REQUIREMENT_GAPS.md`)
- Description
- Found location
- Found date and time
- Physical storage information (where the found item is currently held, e.g., Security Desk Locker B2 or held by finder pending drop-off)

### 1.4 AI Intelligence Capabilities **[CONFIRMED]**
- **Image Analysis:** Extract visual attributes (item type, color, brand/logo cues, condition, visible defects/stickers, non-sensitive visible text/OCR).
- **Text Semantic Analysis:** Understand item descriptions beyond exact keyword matches (e.g., "MacBook charger" matches "white USB-C laptop power brick").
- **Location and Time Comparison:** Compare last-seen vs. found campus locations and timestamps using deterministic proximity and chronological rules (e.g., an item cannot legitimately be found *before* it was lost, subject to user approximation tolerance).
- **Multimodal Similarity Matching:** Combine visual, textual, spatial, and temporal signals into candidate matches.
- **Candidate Ranking:** Order potential matches from strongest to weakest candidate.
- **Match Explanations:** Present human-readable reasons explaining why a match was suggested.

### 1.5 Multi-Agent Architecture **[CONFIRMED]**
The platform must structure AI and coordination tasks across seven specialized agents:
1. **Report Analysis Agent**
2. **Vision Intelligence Agent**
3. **Detective Matching Agent**
4. **Ownership Verification Agent**
5. **Notification Agent**
6. **Recovery Coordination Agent**
7. **Supervisor/Orchestrator Agent**

*(Detailed inputs, outputs, tools, deterministic vs. AI boundaries, and failure handling are specified in [AI_AGENT_SPECIFICATION.md](file:///c:/Users/Admin/Desktop/New%20folder/blindspot/planning/AI_AGENT_SPECIFICATION.md).)*

### 1.6 Core Platform Capabilities **[CONFIRMED]**
- **Secure Ownership Verification:** Challenge questions and evidence checks to confirm rightful ownership before revealing sensitive storage/pickup details or approving handover.
- **Notifications:** Timely alerts for match discovery, claim updates, verification requests, recovery appointments, and escalations.
- **Role-Based Dashboards:** Tailored workspaces for Students, Faculty/Staff, Lost & Found/Security Staff, and Administrators.
- **Item Recovery Tracking:** Full lifecycle visibility from submission → matching → claim → verification → handover → closure.
- **Administrative Monitoring:** Oversight of system metrics, agent execution health, audit logs, and flagged suspicious activity.
- **Fraud Prevention:** Safeguards against false claims, duplicate claims, brute-force verification guessing, and unauthorized physical pickup.

---

## 2. Database Requirements (Conceptual Data Model)

> **Important:** No database engine is selected or initialized in Phase 1. This section defines the conceptual entities, relationships, data sensitivity, and retention requirements needed before Phase 2 schema design.

### 2.1 Entity-Relationship Overview

```mermaid
erDiagram
    Users ||--o{ Roles : "assigned via UserRoles"
    Users ||--o{ LostReports : "submits"
    Users ||--o{ FoundReports : "submits"
    Users ||--o{ Claims : "initiates"
    Users ||--o{ Notifications : "receives"
    Users ||--o{ AuditLogs : "actor"

    Categories ||--o{ LostReports : "classifies"
    Categories ||--o{ FoundReports : "classifies"

    CampusLocations ||--o{ LostReports : "last_seen_at"
    CampusLocations ||--o{ FoundReports : "found_at"

    LostReports ||--o{ Images : "attaches"
    FoundReports ||--o{ Images : "attaches"

    LostReports ||--o{ Embeddings : "indexed_by"
    FoundReports ||--o{ Embeddings : "indexed_by"
    Images ||--o{ Embeddings : "visual_vector"

    LostReports ||--o{ PotentialMatches : "candidate_lost"
    FoundReports ||--o{ PotentialMatches : "candidate_found"

    PotentialMatches ||--o{ Claims : "triggers"
    LostReports ||--o{ Claims : "optional_link"
    FoundReports ||--|| Claims : "targets"

    Claims ||--o{ VerificationQuestions : "generates"
    VerificationQuestions ||--o{ VerificationResponses : "answered_by"

    Claims ||--o| RecoveryRequests : "approved_for"
    RecoveryRequests ||--o| HandoverRecords : "completed_by"

    AgentExecutions }o--o| LostReports : "processes"
    AgentExecutions }o--o| FoundReports : "processes"
    AgentExecutions }o--o| Claims : "evaluates"
```

### 2.2 Required Entities & Key Attributes **[CONFIRMED / PROPOSED]**

| Entity | Purpose | Core Attributes (Conceptual) |
| :--- | :--- | :--- |
| **Users** | Registered campus community members and staff. | `user_id`, `email`, `full_name`, `google_subject_id`, `email_verified_at`, `account_status`, `created_at` |
| **Roles** | Role definitions and approval status for access control. | `role_id`, `role_name` (`Student`, `Faculty/Staff`, `Lost & Found/Security Staff`, `Administrator`), `approval_status`, `approved_by_user_id`, `approved_at` |
| **LostReports** | User submissions describing missing items. | `lost_report_id`, `reporter_user_id`, `item_name`, `category_id`, `description`, `distinguishing_characteristics`, `last_seen_location_id`, `location_detail`, `lost_at_approx`, `time_uncertainty_hours`, `status`, `ai_structured_summary`, `created_at` |
| **FoundReports** | Submissions of discovered items and custody info. | `found_report_id`, `finder_user_id`, `item_name`, `category_id`, `description`, `found_location_id`, `location_detail`, `found_at`, `storage_location_info`, `custody_holder_type`, `status`, `ai_structured_summary`, `created_at` |
| **Categories** | Standardized item taxonomy for filtering & scoring. | `category_id`, `name`, `parent_category_id`, `sensitivity_level` (e.g., standard vs. high-risk like ID/wallet/keys) |
| **CampusLocations** | Canonical campus buildings, zones, and coordinates/adjacency. | `location_id`, `building_name`, `zone_name`, `coordinates_or_zone_graph`, `is_active` |
| **Images** | Metadata and storage pointers for uploaded item photos. | `image_id`, `report_type`, `report_id`, `storage_key`, `mime_type`, `file_size_bytes`, `sha256_hash`, `privacy_redacted_flag`, `vision_analysis_json`, `uploaded_at` |
| **Embeddings** | Vector representations for text and image similarity search. | `embedding_id`, `source_type` (`lost_text`, `found_text`, `image`), `source_id`, `model_version`, `vector_data`, `created_at` |
| **PotentialMatches** | AI-ranked lost/found pairings and explanations. | `match_id`, `lost_report_id`, `found_report_id`, `text_score`, `image_score`, `spatiotemporal_score`, `composite_score`, `rank`, `explanation_text`, `status` (`new`, `notified`, `dismissed`, `claimed`) |
| **Claims** | Formal ownership claims against a found item. | `claim_id`, `found_report_id`, `lost_report_id` (nullable), `claimant_user_id`, `match_id` (nullable), `claim_status`, `fraud_risk_score`, `fraud_flags`, `reviewed_by_user_id`, `created_at` |
| **VerificationQuestions** | Dynamic challenge questions tied to a claim. | `question_id`, `claim_id`, `question_text`, `expected_attribute_ref` (encrypted/hidden from claimant), `difficulty_level`, `generated_by_agent_exec_id` |
| **VerificationResponses** | Claimant answers and evaluation outcomes. | `response_id`, `question_id`, `claim_id`, `answer_text`, `evaluation_result` (`pass`, `partial`, `fail`), `confidence_score`, `evaluator_notes`, `submitted_at` |
| **Notifications** | Multi-channel alerts sent to users and staff. | `notification_id`, `recipient_user_id`, `channel` (`in_app`, `email`), `event_type`, `payload_summary`, `delivery_status`, `read_at`, `created_at` |
| **RecoveryRequests** | Scheduled or coordinated item pickup arrangements. | `recovery_id`, `claim_id`, `pickup_location`, `scheduled_window_start`, `scheduled_window_end`, `verification_code_hash`, `coordinated_by_user_id`, `status` |
| **HandoverRecords** | Immutable proof that physical inspection and return occurred. | `handover_id`, `recovery_id`, `claim_id`, `staff_user_id`, `claimant_user_id`, `physical_check_passed`, `otp_or_id_verified`, `handover_notes`, `handed_over_at` |
| **AgentExecutions** | Traceability log of every AI agent invocation. | `execution_id`, `agent_name`, `correlation_id`, `target_entity_type`, `target_entity_id`, `status`, `latency_ms`, `token_or_cost_units`, `error_message`, `started_at`, `completed_at` |
| **AuditLogs** | Security and compliance log of critical state changes. | `audit_id`, `actor_user_id`, `actor_role`, `action_type`, `target_entity_type`, `target_entity_id`, `before_state_summary`, `after_state_summary`, `ip_or_session_ref`, `created_at` |

### 2.3 Data Sensitivity Classification **[PROPOSED]**

| Sensitivity Tier | Data Examples | Handling Requirements |
| :--- | :--- | :--- |
| **Public / Low** | Standardized `Categories`, `CampusLocations` names. | Readable by all authenticated campus users. |
| **Internal** | Anonymized item titles/categories, general lost-item search metadata. | Accessible only to authenticated campus users; excludes finder/owner identity unless permitted. |
| **Confidential (PII)** | `Users` emails/names, phone/OTP logs, `FoundReports.storage_location_info`, `HandoverRecords`. | Strictly restricted by role; never exposed publicly; encrypted in transit and at rest. |
| **Restricted / High-Sensitivity** | `Images` containing IDs/credit cards/faces, `VerificationQuestions.expected_attribute_ref`, `AuditLogs`, `FraudFlags`. | Masked or hidden from claimants; viewable only by authorized Staff/Admins and isolated agent contexts. |

### 2.4 Data Retention & Deletion Requirements **[PROPOSED — NEEDS APPROVAL]**

- **Active & Unclaimed Reports:** Retain active reports for a configurable campus window (e.g., 60–90 days) before archiving or transitioning to institutional unclaimed-property disposition. **[NEEDS APPROVAL]**
- **Recovered Item Records (`Claims`, `HandoverRecords`):** Retain handover proof and linked report summaries for institutional audit period (e.g., 1–3 years) while purging or redacting unnecessary uploaded photos containing PII after handover confirmation. **[NEEDS APPROVAL]**
- **AI Logs (`AgentExecutions`) & `AuditLogs`:** Retain `AuditLogs` as append-only records per institutional security policy; purge raw transient AI prompts/image caches after processing or within a short retention window (e.g., 30–90 days). **[NEEDS APPROVAL]**
- **Right to Withdraw / Deletion:** Users may withdraw open lost reports at any time; completed handover and fraud audit records must be preserved in anonymized or policy-compliant form for accountability. **[PROPOSED]**
