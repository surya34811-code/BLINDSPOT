# Non-Functional Requirements: The Lost & Found Detective

**Document Status:** Phase 1 — Requirement Analysis  
**Note on Targets:** Per Phase 1 rules, no arbitrary numerical SLAs are asserted as confirmed facts. Proposed measurable targets are explicitly marked **[PROPOSED — NEEDS APPROVAL]** for stakeholder sign-off before Phase 2.

---

## 1. Security

- **NFR-001 (Authentication & Domain Enforcement) [CONFIRMED]:** All user access must require verified institutional authentication (college email verification, Google Sign-In, and OTP where appropriate). Privileged roles (`Lost & Found/Security Staff`, `Administrator`) require explicit Administrator approval.
- **NFR-002 (Deterministic Authorization) [CONFIRMED]:** Role-based access control (RBAC) and object-level ownership checks must be enforced strictly in deterministic server-side code on every request; AI agents must never make access-control decisions.
- **NFR-003 (Data Encryption) [PROPOSED]:** All network traffic must use HTTPS/TLS, and sensitive data at rest (user PII, tokens, expected verification answers, uploaded images) must be encrypted using industry-standard encryption.
- **NFR-004 (Upload & Input Hardening) [PROPOSED]:** Uploaded images must undergo strict MIME/header validation, size limits, and EXIF metadata stripping; text inputs passed to AI agents must be delimited and sanitized against prompt injection.
- **NFR-005 (Auditability) [CONFIRMED]:** All security-sensitive events (role approvals, claim state transitions, fraud escalations, physical handover confirmations) must write immutable entries to `AuditLogs`.

---

## 2. Privacy

- **NFR-006 (Minimized Data Exposure) [CONFIRMED / PROPOSED]:** Found-item photos, exact physical storage locations, and finder/owner personal contact details must remain hidden from unverified users until ownership verification succeeds.
- **NFR-007 (Sensitive Item / PII Protection) [PROPOSED]:** Items tagged as high-sensitivity (e.g., ID cards, wallets, bank cards, laptops) or images flagged with visible PII must be restricted from preview rendering and accessible only to authorized staff and verification logic.
- **NFR-008 (Data Minimization & Retention) [PROPOSED — NEEDS APPROVAL]:** Retain personal data and uploaded photos only for the approved institutional retention period, with automated archiving/redaction workflows after recovery or expiration.

---

## 3. Performance

- **NFR-009 (Interactive UI Responsiveness) [PROPOSED — NEEDS APPROVAL]:** Core synchronous web actions (login, dashboard load, report submission confirmation, claim status view) should complete within a stakeholder-approved target (e.g., < 2 seconds under normal campus load).
- **NFR-010 (Asynchronous AI Processing) [PROPOSED]:** Heavy AI tasks (image analysis, embedding generation, multimodal matching, verification question generation) must execute asynchronously in background queues so user form submissions return immediately without browser timeouts.
- **NFR-011 (AI Matching Pipeline Latency) [PROPOSED — NEEDS APPROVAL]:** End-to-end report analysis and initial candidate matching should complete within a stakeholder-approved target window (e.g., within 30–60 seconds of submission, subject to chosen AI provider latency).

---

## 4. Scalability

- **NFR-012 (Campus Concurrency) [PROPOSED — NEEDS APPROVAL]:** The platform must support peak campus activity (e.g., start of semester, exam periods, major campus events) at a concurrency level defined by college enrollment size (to be confirmed in `REQUIREMENT_GAPS.md`).
- **NFR-013 (Candidate Search Scaling) [PROPOSED]:** Matching queries must use deterministic pre-filtering (status, category, time window) and indexed vector similarity search so matching cost does not grow quadratically as historical reports accumulate.

---

## 5. Reliability

- **NFR-014 (Zero Data Loss on AI Failure) [PROPOSED]:** If any AI provider or agent fails, times out, or returns malformed output, the user's submitted `LostReport` or `FoundReport` must remain safely persisted and be queued for automated retry or manual staff review.
- **NFR-015 (Idempotency & Atomic State Transitions) [PROPOSED]:** Claim creation, verification evaluation, and handover confirmation must execute as atomic database transactions to prevent race conditions (such as two claimants simultaneously receiving recovery approval for the same found item).
- **NFR-016 (Backups & Recovery) [PROPOSED — NEEDS APPROVAL]:** Database and image storage must have automated backups meeting institutionally approved Recovery Point Objective (RPO) and Recovery Time Objective (RTO) targets.

---

## 6. Accessibility

- **NFR-017 (WCAG Compliance) [PROPOSED — NEEDS APPROVAL]:** The web interface should comply with WCAG 2.1 Level AA standards (keyboard navigation, semantic HTML, sufficient color contrast, form error announcements, and screen-reader labels for dashboards and upload controls).
- **NFR-018 (Assistive Reporting) [PROPOSED]:** Image uploads should not be a hard barrier for visually impaired users reporting lost items (images are already optional for lost reports) and UI previews must include descriptive text alternatives.

---

## 7. Maintainability

- **NFR-019 (Modular Separation of Concerns) [PROPOSED]:** Application business logic, deterministic scoring/rules, AI agent prompts/schemas, and external AI/storage adapters must be cleanly separated so AI models or storage providers can be swapped without rewriting core workflows.
- **NFR-020 (Versioned Agent Prompts & Schemas) [PROPOSED]:** Agent prompt templates, output schemas, and model versions must be version-controlled and recorded in `AgentExecutions` to enable reproducible debugging and regression testing.

---

## 8. Responsiveness (Device & Viewport Support)

- **NFR-021 (Mobile-First Web Layout) [PROPOSED]:** Because students often report lost or found items immediately on campus using smartphones, all reporting, photo upload, notification, and verification workflows must function cleanly across mobile, tablet, and desktop viewports.

---

## 9. Availability

- **NFR-022 (Service Uptime) [PROPOSED — NEEDS APPROVAL]:** Target uptime during academic terms (e.g., 99.5% or 99.9% excluding scheduled maintenance windows) must be approved by campus IT and stakeholders based on hosting budget.
- **NFR-023 (Degraded Mode Operation) [PROPOSED]:** During AI service outages, authentication, manual reporting, staff storage management, and manual verification/handover must remain operational.

---

## 10. Usability

- **NFR-024 (Low-Friction Reporting) [PROPOSED]:** Guided forms should allow a student or staff member to submit a lost or found report in minimal steps using clear categories, campus location pickers, and plain-language prompts (e.g., examples of good distinguishing characteristics).
- **NFR-025 (Explainable Decisions) [CONFIRMED]:** Match suggestions and claim verification outcomes must display clear, jargon-free explanations so users and staff understand why a match was proposed or why additional verification is needed.

---

## 11. Monitoring & Observability

- **NFR-026 (Agent & System Telemetry) [CONFIRMED / PROPOSED]:** Track `AgentExecutions` success/failure rates, processing duration, token/API cost units, queue backlog depth, and notification delivery rates in the Administrator monitoring dashboard.
- **NFR-027 (Alerting on Anomalies) [PROPOSED]:** Alert Administrators automatically upon sustained AI agent failures, notification delivery errors, or spikes in suspicious/flagged claims.
