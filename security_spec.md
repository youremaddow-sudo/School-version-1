# Fatuga School — Security Specification (Phase 0 TDD)

## 1. Core Data Invariants
1. **Master Gate & Roles**: Only verified admins (`youremaddow@gmail.com` with `email_verified == true`, or UID present in `/admins/{uid}`) can manage classes, teachers, announcements, and `/accounts`. Only staff (admins or UIDs in `/teachers/{uid}`) can modify students, attendance, and exam sheets.
2. **No Self-Assigned Privileges**: A user registering their own `/users/{uid}` profile can ONLY set `role: "student"`. Changing `role` or `uid` later is denied for non-admins.
3. **No Plaintext Passwords in Firestore**: `/accounts` records strictly forbid a `password` field via `keys().hasOnly(...)`. Password authentication and resets are delegated entirely to Firebase Auth.
4. **PII Isolation**: Emails and phone numbers are isolated into `/users/{uid}/private/info`, `/teacherContacts/{teacherId}`, and `/studentGuardians/{studentId}` and restricted to the owner or staff/admin.
5. **Draft Exam Isolation**: Students/Parents can only read or list `/exams` documents where `resource.data.status == 'published'`. Draft sheets are invisible to non-staff.
6. **Immutable Ownership & Strict Timestamps**: `createdAt`, `createdBy`, `uid`, and `updatedAt` must match `request.time` / `request.auth.uid` on write and remain immutable where required.
7. **Strict Boundaries & Key Allowlists**: Every document enforces exact `keys().hasAll(...)` + `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update, and `.size()` limits on every string and array.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Admin Escalation**: New user attempts `SET /users/{uid}` with `{ role: "admin" }` → `PERMISSION_DENIED`.
2. **Role Tampering Update**: Student attempts `UPDATE /users/{uid}` changing `role` from `"student"` to `"teacher"` → `PERMISSION_DENIED`.
3. **Ghost / Shadow Field Injection**: Teacher creates `/attendance/w3__s1` with extra `{ isVerified: true }` → `PERMISSION_DENIED`.
4. **Email Spoofing Attack**: Unverified user with spoofed email `youremaddow@gmail.com` (`email_verified: false`) tries `DELETE /classes/c10a` → `PERMISSION_DENIED`.
5. **Plaintext Password Storage**: Admin attempts `SET /accounts/acc1` containing `{ password: "123456" }` → `PERMISSION_DENIED`.
6. **ID Poisoning**: Attacker writes `/students/<1500-char-invalid-id>` → `PERMISSION_DENIED` by `isValidId()`.
7. **Draft Exam Scraping**: Student executes `LIST /exams` without `where('status', '==', 'published')` → `PERMISSION_DENIED`.
8. **Student PII Leak**: Student attempts `GET /studentGuardians/s2` belonging to another student → `PERMISSION_DENIED`.
9. **Account Directory Leak**: Teacher or Student attempts `GET /accounts/acc-t1` → `PERMISSION_DENIED`.
10. **Forged Timestamp**: Staff writes `/classes/c10a` with client timestamp `createdAt: Timestamp(2020)` → `PERMISSION_DENIED` (`== request.time`).
11. **Unbounded Array Bomb**: Staff updates `/exams/sheet-quiz1` with `columns` array of 500 items → `PERMISSION_DENIED` (`columns.size() <= 20`).
12. **Blanket Unauthenticated Read**: Unauthenticated client executes `GET /students/s1` or `LIST /students` → `PERMISSION_DENIED`.

## 3. Verification Mapping
All 12 payloads are enforced deterministically by `DRAFT_firestore.rules` -> audited -> promoted to `firestore.rules`, validated with `@firebase/eslint-plugin-security-rules`, and deployed via `fax.DeployRules`.
