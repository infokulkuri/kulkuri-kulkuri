# Security Specification — আদর্শ সমাজ বাস্তবায়ন পরিষদ (কুলকুড়ি)

## 1. Data Invariants
1. **Strict PII Isolation**: Private member fields (`phone`, `address`, `dateOfBirth`, `education`, `profession`) reside exclusively in `/members/{memberId}/private/details` and `/applications/{applicationId}`, readable only by verified admins. Public `/members/{memberId}` only includes `publicPhone` when `showPhone == true` and `publicAddress` when `showAddress == true`.
2. **Application-to-Member Integrity**: Unapproved applicants in `/applications` can never appear in `/members`. Public creation of `/applications` strictly forces `status == 'pending'` and `consentAccepted == true`.
3. **RBAC Non-Escalation**: Only verified bootstrapped super admin (`info.kulkuri@gmail.com` with `email_verified == true`) or existing `super_admin` records in `/admins/{uid}` may grant or revoke admin privileges. Self-registration as admin is strictly denied.
4. **Immutable Audit Logs**: Entries in `/audit_logs` require `actorUid == request.auth.uid`, `createdAt == request.time`, and cannot be updated or deleted by anyone.
5. **Path Variable & Payload Volumetric Bounds**: All document IDs match `^[a-zA-Z0-9_\-]+$` (`size() <= 128`). All strings have explicit `.size()` upper bounds, and all writes enforce strict key allowlists (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly()` on update).

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated write to `/members/{id}` -> `PERMISSION_DENIED`
2. Non-admin authenticated user creating `/admins/{uid}` to escalate privilege -> `PERMISSION_DENIED`
3. Public user submitting `/applications/{id}` with `status: "approved"` -> `PERMISSION_DENIED`
4. Public user submitting `/applications/{id}` with an unallowed ghost field (`isVerified: true`) -> `PERMISSION_DENIED`
5. Public user listing or reading `/applications` or `/contact_messages` -> `PERMISSION_DENIED`
6. Non-admin reading `/members/{id}/private/details` -> `PERMISSION_DENIED`
7. Public user creating `/members/{id}` with `showPhone: false` while sneaking a non-empty `publicPhone` -> `PERMISSION_DENIED`
8. Spoofed admin email with `email_verified: false` attempting admin write -> `PERMISSION_DENIED`
9. Admin attempting to update `/audit_logs/{id}` or delete `/audit_logs/{id}` -> `PERMISSION_DENIED`
10. Oversized 1.5KB junk document ID poisoning `/applications/{badId}` -> `PERMISSION_DENIED`
11. Public user submitting `/contact_messages/{id}` with client-forged past `createdAt` instead of `request.time` -> `PERMISSION_DENIED`
12. Limited editor admin attempting to modify `/admins/{targetUid}` -> `PERMISSION_DENIED`
