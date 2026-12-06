# Security Specification — Azril Portfolio Firestore

## 1. Data Invariants
1. **Admin-Only Writes**: Only verified Google sign-in belonging to `azrilalafriza5@gmail.com` (with `email_verified == true`) or an entry in `/admins/{uid}` may create, update, or delete portfolio documents.
2. **Public Portfolio Reads Without Scraping**: Public visitors can read published portfolio projects (`isPublished == true`), published creative works (`isPublished == true`), published achievement media (`isPublished == true`), `siteConfig/profile`, `siteConfig/contact`, and individually referenced `portfolioMedia/{mediaId}` documents.
3. **Immutable Ownership & Timestamps**: `createdAt` and `ownerUid` cannot be modified after creation; `createdAt` and `updatedAt` must equal `request.time`.
4. **Strict Payload Boundaries**: Every string has bounded length, every array is bounded (`<= 20` items, `<= 10` for channels), `portfolioMedia.dataUrl` is capped at `450000` chars to remain safely under Firestore's 1MB limit, and shadow fields are rejected via `hasAll` + `hasOnly`.
5. **No Client-Delegated List Rules**: Every `allow list` explicitly checks `resource.data.isPublished == true || isAdmin()`, and `siteConfig` / `portfolioMedia` disallow public `list`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Create on `/projects/p1`**: Visitor without `request.auth` attempts to create a project. Expected: `PERMISSION_DENIED`.
2. **Spoofed Email (Unverified)**: Attacker with `email: 'azrilalafriza5@gmail.com'` and `email_verified: false` tries to update `/siteConfig/profile`. Expected: `PERMISSION_DENIED`.
3. **Non-Admin Authenticated User Write**: Random Google user (`other@gmail.com`, `email_verified: true`) tries to delete `/projects/mediconnect-pro`. Expected: `PERMISSION_DENIED`.
4. **Self-Assigned Admin Escalation**: Attacker tries to create `/admins/{attackerUid}` with `{ role: 'admin' }`. Expected: `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: Admin or user sends `{ ...validProject, isAdminOverride: true }`. Expected: `PERMISSION_DENIED` (`hasOnly` rejects ghost key).
6. **ID Poisoning**: Write to `/projects/invalid$id!with@chars` or >128 chars. Expected: `PERMISSION_DENIED` (`isValidId`).
7. **Owner UID Spoofing**: Payload specifies `ownerUid: 'someone-else'` instead of `request.auth.uid`. Expected: `PERMISSION_DENIED`.
8. **Backdated / Client Timestamp Forgery**: Payload sends `createdAt: new Date('2020-01-01')` instead of `request.time`. Expected: `PERMISSION_DENIED`.
9. **Immutable `createdAt` Mutation on Update**: Update payload changes `createdAt` from `existing().createdAt`. Expected: `PERMISSION_DENIED`.
10. **Oversized Base64 / DoW Blob in Project**: Write `shortDescription` > 600 chars or `portfolioMedia.dataUrl` > 450000 chars. Expected: `PERMISSION_DENIED`.
11. **Unbounded Array Attack**: Write `technologies` with 25 elements (`> 20`) or `channels` with 15 elements (`> 10`). Expected: `PERMISSION_DENIED`.
12. **Blanket List Scraping on `/portfolioMedia` or `/admins`**: Unauthenticated user executes `list` on `/portfolioMedia` or `/admins`. Expected: `PERMISSION_DENIED`.
