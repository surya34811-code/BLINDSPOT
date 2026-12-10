# Project Overview: The Lost & Found Detective

**Document Status:** Phase 1 — Requirement Analysis  
**Project Name:** The Lost & Found Detective  
**Project Type:** AI-Powered Intelligent Lost & Found Web Application  
**Domain:** Campus Life | Automation | Image Intelligence | Multi-Agent Collaboration  
**Platform Scope:** Single College / University  

> **Requirement Labeling Legend**
> - **[CONFIRMED]**: Explicitly stated in the project brief and requirements.
> - **[PROPOSED]**: Recommended architectural, workflow, or operational detail derived from industry best practices; requires stakeholder review.
> - **[ASSUMPTION]**: Baseline condition assumed true for planning purposes until confirmed by campus stakeholders.
> - **[NEEDS APPROVAL]**: Decision point or target metric requiring explicit sign-off before Phase 2 (Architecture & Design).

---

## 1. Executive Summary

Educational institutions experience a constant flow of misplaced personal belongings—ranging from ID cards, laptops, and notebooks to keys, bags, and eyewear. Traditional campus Lost & Found processes rely on manual logs, physical notice boards, or disconnected messaging groups, making it slow and unreliable to connect a person who lost an item with the person or office holding it.

**The Lost & Found Detective** is an AI-powered web application designed for a single college or university campus. It connects lost-item reports with found-item submissions using multimodal intelligence (images, written descriptions, timestamps, and campus locations), verifies true ownership through dynamic challenge questions, notifies relevant users, and coordinates safe physical recovery through a structured multi-agent workflow.

---

## 2. Core Problem Statement

- **Fragmented Reporting [CONFIRMED]:** Traditional systems depend on manual reporting (paper ledgers, emails, or ad-hoc social chats) with no standardized structure.
- **Poor Match Discovery [CONFIRMED]:** Staff and students struggle to manually cross-reference dozens or hundreds of vague descriptions ("black backpack", "silver charger") and photos across different buildings and days.
- **Verification & Fraud Risk [CONFIRMED]:** Publicly posting found-item photos or detailed descriptions allows dishonest individuals to falsely claim valuable belongings.
- **Unstructured Handover [CONFIRMED]:** Even when a match is found, coordinating verification and physical pickup between finders, owners, and campus security lacks clear audit trails.

---

## 3. Proposed Solution

A unified web platform for a single campus that combines deterministic software guardrails with a coordinated multi-agent AI system:

1. **Structured Intake [CONFIRMED]:** Guided reporting forms for both lost items (with optional images and distinguishing details) and found items (encouraging images and capturing physical storage location).
2. **Multimodal AI Analysis [CONFIRMED]:** AI agents extract structured attributes from descriptions and analyze uploaded images to detect object type, brand, color, condition, and visible markings.
   - *Plain-language note:* **Multimodal matching** means the system compares both pictures and text together rather than relying on keywords alone.
3. **Intelligent Candidate Ranking [CONFIRMED]:** Combines semantic text similarity, visual similarity, and deterministic location/time proximity to rank potential matches and explain *why* two reports may refer to the same item.
4. **Private Ownership Verification [CONFIRMED]:** Rather than exposing found-item photos publicly, the system generates targeted verification questions based on hidden details (for example, a sticker inside a laptop lid or an engraving) to test the claimant.
5. **Coordinated Recovery & Oversight [CONFIRMED]:** Guides approved claimants to physical verification and handover via Lost & Found/Security Staff, backed by role-based dashboards and administrative fraud monitoring.

---

## 4. Target Audience

| Audience Group | Scope & Context | Status |
| :--- | :--- | :--- |
| **Students** | Undergraduate, graduate, and visiting students who lose or find items on campus. | **[CONFIRMED]** |
| **Faculty / Staff** | Professors, lecturers, lab coordinators, and administrative staff who lose items or receive found items in classrooms/offices. | **[CONFIRMED]** |
| **Lost & Found / Security Staff** | Campus security officers and dedicated Lost & Found desk personnel responsible for storing, inspecting, and handing over physical items. | **[CONFIRMED]** |
| **Administrators** | Campus IT or Student Affairs/Operations leads who approve privileged staff accounts, monitor system health, and investigate suspicious claims. | **[CONFIRMED]** |

---

## 5. Stakeholders

- **Primary Users:** Students and Faculty/Staff (report lost/found items, respond to verification checks, collect recovered items). **[CONFIRMED]**
- **Operational Staff:** Lost & Found / Security Staff (custody of physical items, physical verification, handover confirmation). **[CONFIRMED]**
- **System Governance:** College Administrators (role approvals, dispute escalation, fraud review, audit oversight). **[CONFIRMED]**
- **Institutional Sponsors [ASSUMPTION]:** Campus Administration, Student Affairs, and Campus IT Department (budget, domain verification/SSO approval, data privacy compliance, and hosting approval).

---

## 6. Business Objectives

1. **Increase Recovery Rate [CONFIRMED]:** Connect more lost items with their rightful owners by automating cross-matching across text, images, time, and campus locations.
2. **Reduce Manual Staff Effort [PROPOSED]:** Minimize time spent by Security/Lost & Found staff manually searching spreadsheets or answering repetitive "Did anyone find my..." inquiries.
3. **Prevent Fraudulent Claims [CONFIRMED]:** Protect high-value and sensitive items using private verification questions, staff physical checks, and anomaly detection.
4. **Ensure Full Accountability [CONFIRMED]:** Maintain end-to-end tracking from report submission through claim evaluation and signed/confirmed physical handover.
5. **Maintain Institutional Trust [PROPOSED]:** Protect student and staff personal data and prevent exposure of sensitive item details (e.g., ID cards, keys, devices).

---

## 7. Expected Application Behavior

- **Restricted Campus Access [CONFIRMED]:** Only verified members of the single college/university (via college email verification, Google Sign-In, and OTP verification where appropriate) can access the platform; staff privileges require Administrator approval.
- **Privacy-First Matching [PROPOSED]:** Finders and owners do not browse a raw gallery of all valuable found items with full identifying photos; matches are surfaced privately to relevant parties with controlled previews.
- **Explainable AI Recommendations [CONFIRMED]:** When a potential match is identified, the user and staff see clear, plain-English explanations (e.g., *"Matched on item type (wireless earbuds), color (white), and proximity near Science Block within 3 hours"*), not just an opaque score.
- **Deterministic Guardrails Around AI [CONFIRMED / PROPOSED]:** AI agents assist with language/image understanding, matching insights, and question drafting, while deterministic application code enforces all permissions, state transitions, date/location math, duplicate checks, and final handover rules.
- **Graceful Fallbacks [PROPOSED]:** If AI image or text analysis temporarily fails or times out, reports are still saved safely and queued for retry or manual staff review without losing user submissions.

---

## 8. Main Challenges

| Challenge | Description | Mitigation Direction |
| :--- | :--- | :--- |
| **Vague or Incomplete Reports** | Stressed users often submit minimal descriptions ("lost black phone") without photos. | Guided form prompts, distinguishing-characteristic fields, and clarifying follow-up prompts by the Report Analysis Agent. **[PROPOSED]** |
| **False-Positive Matches** | Common campus items (chargers, water bottles, plain umbrellas) look nearly identical. | Multi-factor ranking (time + location + visual/text cues) plus strict ownership verification questions. **[CONFIRMED / PROPOSED]** |
| **Fraud & Social Engineering** | Bad actors may guess generic answers or attempt prompt injection in descriptions. | Hidden-detail verification questions, rate/attempt limits, staff physical inspection, and strict prompt-injection sanitization. **[PROPOSED]** |
| **Privacy of Sensitive Items** | Found ID cards, wallets, or laptops may contain PII (Personally Identifiable Information) in photos. | Restricting raw image visibility, blurring/redacting sensitive regions if needed, and role-based access control. **[PROPOSED]** |
| **AI Cost & Latency** | Running multimodal AI across every new report against all open reports can become expensive or slow. | Pre-filtering candidates deterministically (category, date window, open status) before running deep LLM re-ranking. **[PROPOSED]** |
| **Physical vs. Digital Sync** | A physical item might be returned offline at a desk while still marked "open" online. | Fast manual status-update tools for Lost & Found/Security Staff and reconciliation prompts. **[PROPOSED]** |

---

## 9. Project Boundaries (In-Scope vs. Out-of-Scope)

### In-Scope (Phase 1 Baseline) **[CONFIRMED]**
- Single college/university web application.
- Authentication via college email verification, Google Sign-In, OTP verification where appropriate, and Admin approval for privileged staff.
- Lost-item and found-item reporting with structured fields and image uploads.
- Multi-agent AI pipeline (Report Analysis, Vision Intelligence, Detective Matching, Ownership Verification, Notification, Recovery Coordination, Supervisor/Orchestrator).
- Role-based dashboards for Student, Faculty/Staff, Lost & Found/Security Staff, and Administrator.
- Ownership verification workflow, physical handover confirmation, and audit/fraud monitoring.

### Out-of-Scope / Deferred **[PROPOSED — NEEDS APPROVAL]**
- Multi-campus or inter-university federation (explicitly single college/university scope). **[CONFIRMED]**
- Native iOS/Android mobile apps (web application only; responsive mobile browser support is covered in NFRs). **[ASSUMPTION]**
- Direct financial payouts, reward marketplaces, or online shipping/courier integration. **[PROPOSED]**
- Automated physical smart-locker hardware integration (can be considered in future phases). **[PROPOSED]**
- Integration with live campus CCTV video feeds (only user/staff-uploaded item images are in scope). **[PROPOSED]**

---

## 10. Key Assumptions Log

| ID | Assumption | Impact if Changed |
| :--- | :--- | :--- |
| **ASM-01** | The college issues institutional email addresses (e.g., `@college.edu`) and/or Google Workspace accounts for students and faculty/staff. | Authentication design and domain allowlisting must adapt if multiple domains or personal emails are allowed. |
| **ASM-02** | The application will be accessed as a responsive web application on desktop and mobile browsers rather than native mobile apps. | Native app development would significantly expand scope and timeline. |
| **ASM-03** | Physical handover of high-value or desk-held items takes place on campus at designated Lost & Found/Security locations or verified drop-off points. | Peer-to-peer student handovers without staff involvement would require different liability and safety rules. |
| **ASM-04** | Campus IT or project sponsors will fund and approve an external or self-hosted AI/vision model provider within an agreed monthly budget. | Model selection, batching, and caching strategies depend on budget and data-residency policies. |
| **ASM-05** | Initial deployment operates in English (with potential multilingual support evaluated later). | UI copy, OCR, and verification question generation depend on supported languages. |
