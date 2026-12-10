# User Roles and Permissions: The Lost & Found Detective

**Document Status:** Phase 1 — Requirement Analysis  
**Confirmed Roles:** Student, Faculty/Staff, Administrator, Lost & Found/Security Staff  

> **Authorization Principle [CONFIRMED / PROPOSED]:**  
> All role assignments, permission checks, and privilege escalations are enforced **deterministically** by backend authorization middleware—never by AI agents.

---

## 1. Confirmed Role Definitions

### 1.1 Student **[CONFIRMED]**
- **Who they are:** Enrolled students at the college/university.
- **Responsibilities:**
  - Verify institutional identity via college email and/or Google Sign-In (plus OTP where required).
  - Submit accurate lost-item reports with descriptions and distinguishing characteristics.
  - Submit found-item reports when discovering misplaced items on campus, including uploading photos and indicating where the item is stored or turned in.
  - Respond honestly to ownership verification questions and present institutional ID / pickup verification code at physical handover.
  - Confirm receipt when an item is returned or withdraw reports if found independently.
- **Dashboard View:** My Lost Reports, My Found Reports, Potential Matches, Active Claims & Verification Prompts, Scheduled Pickups, Notifications.

### 1.2 Faculty / Staff **[CONFIRMED]**
- **Who they are:** Professors, instructors, lab managers, and departmental office staff.
- **Responsibilities:**
  - Same personal lost-and-found capabilities as Students (reporting lost or found items, claiming personal belongings).
  - Commonly act as initial custodians when students turn in items found inside classrooms, labs, or faculty offices (recording temporary storage location until transferred to the Lost & Found/Security Desk, depending on campus policy). **[PROPOSED]**
  - Eligible to request elevation to `Lost & Found/Security Staff` or `Administrator` if authorized, subject to Administrator approval.
- **Dashboard View:** Same core workspace as Student, plus optional departmental custody indicator if holding a found item pending desk drop-off **[PROPOSED]**.

### 1.3 Lost & Found / Security Staff **[CONFIRMED]**
- **Who they are:** Designated campus security officers and Lost & Found desk personnel approved by an Administrator.
- **Responsibilities:**
  - Log walk-in found items and maintain accurate `storage_location_info` (e.g., locker, shelf, secure vault).
  - Review high-confidence AI matches, inspect raw found-item images (including PII-flagged items), and supplement verification questions for high-value or ambiguous items.
  - Review automated ownership verification evaluations and approve or reject recovery readiness (mandatory for high-value/sensitive items). **[PROPOSED]**
  - Conduct in-person physical verification (comparing physical item, claimant campus ID, and pickup verification code/OTP).
  - Record physical handover (`HandoverRecords`) and flag suspicious claimants or discrepancies.
- **Dashboard View:** Physical Custody Queue, Pending Match Reviews, Claims Awaiting Staff Review, Scheduled Handovers, Walk-In Intake Form, Completed Handovers.

### 1.4 Administrator **[CONFIRMED]**
- **Who they are:** Authorized institutional system owners (e.g., Campus IT, Student Affairs, Security Leadership).
- **Responsibilities:**
  - Review and approve or reject requests for `Lost & Found/Security Staff` and `Administrator` roles.
  - Investigate and resolve `flagged_suspicious` claims, competing claims, and user disputes.
  - Manage master reference data (`Categories`, `CampusLocations`, institutional email domain rules).
  - Monitor platform health, AI `AgentExecutions` failures/costs, notification delivery, and immutable `AuditLogs`.
  - Suspend or restrict abusive user accounts when fraud is confirmed.
- **Dashboard View:** Pending Staff Role Approvals, Suspicious Claims & Fraud Queue, System & Agent Monitoring, Audit Log Explorer, Campus Configuration (`Categories`, `CampusLocations`).

---

## 2. Role Lifecycle & Privilege Elevation **[CONFIRMED]**

1. **Standard Onboarding:** A user registering with a verified college email or institutional Google account is automatically assigned `Student` or `Faculty/Staff` based on directory/domain rules (or user selection verified against institutional policy—see `REQUIREMENT_GAPS.md`).
2. **Privileged Request:** A user needing `Lost & Found/Security Staff` or `Administrator` access submits a role-elevation request.
3. **Administrator Gate:** The request remains `pending_approval` with zero elevated permissions until an active Administrator approves it.
4. **Bootstrap Rule [PROPOSED]:** The first Administrator account must be provisioned securely during initial deployment setup (outside self-registration).

---

## 3. Permissions Matrix

| Capability / Action | Student | Faculty/Staff | Lost & Found / Security Staff | Administrator |
| :--- | :---: | :---: | :---: | :---: |
| Register & verify college email / Google Sign-In | Yes | Yes | Yes | Yes |
| Submit Lost Report (own) | Yes | Yes | Yes (incl. walk-in) | Yes |
| Edit / Withdraw own open Lost Report | Yes | Yes | Yes | Yes |
| Submit Found Report | Yes | Yes | Yes | Yes |
| View full Found Report photos (unclaimed / PII-flagged) | No | No (own upload only) | Yes | Yes |
| View exact physical storage info (`storage_location_info`) | No (until approved recovery) | No (own report or approved) | Yes | Yes |
| Receive match notifications & explanations | Own reports | Own reports | All desk/triage alerts | System alerts |
| Initiate ownership claim on a Found Report | Yes | Yes | Yes (personal item) | Yes (personal item) |
| View `VerificationQuestions` expected answers | **Never** | **Never** | Yes (for review) | Yes (for audit/dispute) |
| Review verification responses & approve recovery | No | No | Yes | Yes (override/dispute) |
| Schedule / manage campus desk pickup windows | Own claim | Own claim | Yes | Yes |
| Perform physical verification & confirm handover | Claimant confirmation | Claimant confirmation | Yes (Staff confirmation) | Yes (fallback/override) |
| Flag suspicious claims | Report concern | Report concern | Yes | Yes |
| Investigate & resolve `flagged_suspicious` claims | No | No | View / Recommend | **Yes (Final Decision)** |
| Approve / revoke `Lost & Found/Security Staff` or `Admin` roles | No | No | No | **Yes** |
| Manage `Categories`, `CampusLocations` & policy thresholds | No | No | Recommend | **Yes** |
| View `AuditLogs` & `AgentExecutions` telemetry | No | No | Own custody logs | **Yes (Full Read-Only)** |
| Suspend / ban fraudulent user accounts | No | No | No | **Yes** |

---

## 4. Role-Specific Separation of Duties Guardrails **[PROPOSED]**

- **Self-Claim Restriction:** A Staff member or Administrator who submits a `FoundReport` or `LostReport` for a personal item cannot act as the approving staff reviewer or handover officer for their own claim; another Staff member or Administrator must verify and record the handover.
- **Hidden Verification Ground Truth:** Expected answers generated by the `Ownership Verification Agent` are strictly stripped from all API payloads returned to the `Student` or `Faculty/Staff` claimant role.
- **Finder Privacy:** A claimant does not see the personal contact information of a student/faculty finder when the item is held at the Security/Lost & Found Desk; communication and scheduling flow through the platform.
