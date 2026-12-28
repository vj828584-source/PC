# Painting Cave Security Specification

## 1. Data Invariants
1. **Identity & Privilege Isolation**: No user may self-assign `admin` role, `verified: true`, or `status: 'approved'` on `artists`. Only bootstrapped admin (`vj828584@gmail.com` with `email_verified == true`) or documents in `/admins/{uid}` possess admin authority.
2. **PII Isolation**: Private contact fields (`email`, `phone`) live exclusively in `/users`, `/artistApplications`, `/bookings`, `/inquiries`, and `/messages`. Every `get` and `list` requires ownership (`request.auth.uid`), authorized instructor relationship (bookings), or admin privilege.
3. **Child Safety**: `/kidsEntries` strictly forbids child contact fields, requires `parentalConsent == true`, stores only `childFirstName` (<= 40 chars) and `ageBand`, and requires `status == 'approved'` by an admin before public display.
4. **Atomic Booking Protection**: Creating a booking checks workshop existence and prevents double-booking beyond `capacity` via Firestore transaction (`bookedSeats <= capacity`).
5. **Immutable Ownership & Timestamps**: `ownerId` / `userId` / `guardianUid` / `instructorId` and `createdAt` (`request.time`) are immortal after creation.

## 2. Adversarial "Dirty Dozen" Payloads (All Rejected with PERMISSION_DENIED)
1. **Self-Verify Artist**: `{ ownerId: uid, verified: true, status: 'approved', ... }` on `POST /artists/fake`.
2. **Admin Privilege Escalation**: `{ role: 'admin' }` on `POST /users/{uid}` or `PATCH /users/{uid}`.
3. **Shadow Ghost Field**: `{ title: 'Art', isFeaturedBySystem: true, ... }` on `POST /artworks/a1`.
4. **Cross-User PII Read**: Authenticated non-owner `GET /artistApplications/otherApp` or `LIST /bookings` without owner filter.
5. **Unconsented Kids Submission**: `{ childFirstName: 'Sam', parentalConsent: false, ... }` on `POST /kidsEntries/k1`.
6. **Child Auto-Publish**: `{ status: 'approved', parentalConsent: true, ... }` on `POST /kidsEntries/k2`.
7. **ID Poisoning**: Document ID containing 200 characters or invalid symbols (`../evil`).
8. **Spoofed Email Admin**: Token with `email: 'vj828584@gmail.com'` and `email_verified: false`.
9. **Tampered Booking Owner**: `{ userId: 'victim_uid', ... }` on `POST /bookings/b1`.
10. **Value Poisoning on Update**: Updating `price` to `-500` or `title` to a 5,000-character string.
11. **Non-Admin Coupon Creation**: Regular user calling `SET /coupons/FREE100`.
12. **Client-Spoofed Timestamp**: Sending `createdAt: Timestamp(1999)` instead of `serverTimestamp()`.
