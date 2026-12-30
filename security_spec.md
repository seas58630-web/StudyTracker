# Firestore Security Specification

## Data Invariants
1. Every document under `/users/{userId}` and its subcollections belongs strictly to the authenticated Firebase Auth user matching `userId`.
2. Users cannot self-assign `role: "admin"`, change `role`, modify `id`/`createdAt`, or alter their stored `email` outside of Firebase Auth.
3. Admin email privileges strictly require `request.auth.token.email_verified == true`.
4. All document IDs obey `^[a-zA-Z0-9_\-]+$` (max 128 chars), and all `daily_logs` document IDs obey `YYYY-MM-DD`.
5. Every string field enforces explicit `.size()` limits, every list enforces a bounded `.size()`, and every update is wrapped in its `isValid[Entity]()` helper plus `affectedKeys().hasOnly(...)`.
6. Timestamp fields (`createdAt`, `updatedAt`) strictly require `request.time`.
7. Default-deny catch-all blocks access to any undeclared collection or path.

## Dirty Dozen Attack Vectors (Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/alice`.
2. Authenticated user `bob` reading `/users/alice`.
3. Authenticated user `bob` listing `/users/alice/sessions`.
4. Authenticated user `alice` creating `/users/alice` with `role: "admin"`.
5. Authenticated user `alice` updating `/users/alice` to escalate `role` to `"admin"`.
6. Authenticated user `alice` injecting shadow field `isVerified: true` on `/users/alice`.
7. Authenticated user `alice` creating a session under `/users/alice/sessions/s1` with `userId: "bob"`.
8. Authenticated user `alice` poisoning `/users/alice/tasks/t1` with a 500-char `title` (exceeding 300-char cap).
9. Authenticated user `alice` writing a spoofed client timestamp instead of `request.time` to `/users/alice/meta/settings`.
10. Authenticated user `alice` writing an invalid date key `/users/alice/daily_logs/not-a-date`.
11. Unverified email matching admin address attempting to read `/users/bob`.
12. Any user attempting to write to `/admins/{uid}` or any undeclared collection.
