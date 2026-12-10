# Security Specification — THE FUTURE Platform

## 1. Data Invariants
1. **PII Isolation**: User email addresses reside strictly inside `/users/{userId}` and are readable/writable ONLY by `request.auth.uid == userId` with `email_verified == true`.
2. **Master Gate on Subcollections**: `/users/{userId}/examResults`, `/assignments`, and `/history` require parent `/users/{userId}` existence (`exists(...)`) and `request.auth.uid == userId`, with `incoming().uid == userId`.
3. **Immutable Ownership & Timestamps**: `uid`, `authorId`, and `createdAt`/`submittedAt` cannot be modified after creation. `createdAt`/`updatedAt` must equal `request.time`.
4. **Public Leaderboard Separation**: `/leaderboard/{userId}` contains zero PII (no email, phone, address) and requires `isPublic == true` for reads.
5. **RBAC Admin Enforcement**: Only verified admins (`mohhamada885@gmail.com` or existing `/admins/{uid}`) can write `/admins`, `/announcements`, `/customCourses`, or `/competitions`. Regular students cannot escalate roles (`PERMISSION_DENIED`).
6. **Bounded Sizes & Strict Key Allowlists**: Every document enforces `keys().hasAll(...)` and `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update, string `.size()` bounds, and array `.size()` caps.
7. **Study Group Membership Master Gate**: `/studyGroups/{groupId}/messages/{messageId}` requires active membership verified via `exists(/databases/$(database)/documents/studyGroups/$(groupId)/members/$(request.auth.uid))`, so leaving or not joining a group synchronously blocks message reads/writes.
8. **Fair Code Battle Standings**: `/battleSubmissions/{entryId}` ties `uid == request.auth.uid`, bounds `passedCount <= totalCount` and `score <= 500`, and only allows owner updates on score improvement or retry.

## 2. Dirty Dozen Attack Vectors (Must All Return PERMISSION_DENIED)
1. Unauthenticated read of `/users/alice` -> Denied (`isSignedIn()` false).
2. Authenticated Bob reading `/users/alice` (PII leak) -> Denied (`isOwner(userId)` false).
3. Unverified email user writing `/users/alice` -> Denied (`isVerifiedUser()` false).
4. Shadow field injection (`isAdmin: true`) on `/users/alice` create -> Denied (`keys().hasOnly(...)`).
5. Identity spoofing (`uid: "bob"`) inside `/users/alice` -> Denied (`incoming().uid == userId`).
6. Oversized `displayName` (> 80 chars) or `bio` (> 300 chars) -> Denied (`.size()` bounds).
7. Oversized path variable `userId` (> 128 chars or invalid chars) -> Denied (`isValidId(userId)`).
8. Forged client `createdAt` timestamp not equal to `request.time` -> Denied (`incoming().createdAt == request.time`).
9. Changing `uid` or `createdAt` on `/users/alice` update -> Denied (`affectedKeys().hasOnly(...)`).
10. Orphaned write to `/users/alice/examResults/res1` or `/users/alice/mistakes/m1` without `/users/alice` doc -> Denied (`exists(...)` Master Gate).
11. Non-member trying to read or post in `/studyGroups/{groupId}/messages/{msgId}` -> Denied (Membership Master Gate).
12. Student trying to forge `battleSubmissions/{entryId}` with `score: 99999` or another user's `uid` -> Denied (score bounds + `uid == request.auth.uid`).
