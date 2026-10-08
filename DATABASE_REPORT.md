# DATABASE_REPORT.md
## PostgreSQL Database Architecture & Schema Audit

**Location in Codebase:** `/prisma/schema.prisma`  
**Database Provider:** PostgreSQL (`env("DATABASE_URL")`)  
**ORM:** Prisma Client (`@prisma/client`)  

---

### 1. Entity-Relationship (ER) Overview

```
 [User] (1) ────< (N) [Booking] (1) ──── (0..1) [Appointment]
   │                      │
   ├───< (N) [Notification]│────< (N) [Document]
   │                      │
   ├───< (N) [Review]     │──── (0..1) [Payment]
   │                      │
   └───< (N) [AuditLog]   └──── (0..1) [Invoice]
                           │
 [Service] (1) ────────────┘
   │
   └───< (N) [Review]
```

---

### 2. Complete Database Table List & Schema Details

| Table Name | Entity Model | Primary Key | Foreign Keys | Constraints & Unique Keys | Enum Fields |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `users` | `User` | `id` (UUID) | None | `email` (UNIQUE) | `role` (`CUSTOMER`, `ADMIN`, `STAFF`) |
| `services` | `Service` | `id` (UUID) | None | None | None |
| `bookings` | `Booking` | `id` (UUID) | `userId` -> `users.id`<br>`serviceId` -> `services.id` | None | `status` (`PENDING`, `DOCUMENTS_REQUIRED`, `IN_PROGRESS`, `SUBMITTED`, `COMPLETED`, `CANCELLED`) |
| `appointments` | `Appointment` | `id` (UUID) | `bookingId` -> `bookings.id`<br>`userId` -> `users.id` | `bookingId` (UNIQUE) | None |
| `documents` | `Document` | `id` (UUID) | `bookingId` -> `bookings.id` | None | None |
| `payments` | `Payment` | `id` (UUID) | `bookingId` -> `bookings.id` | `bookingId` (UNIQUE)<br>`transactionId` (UNIQUE) | `status` (`UNPAID`, `PAID`, `REFUNDED`) |
| `invoices` | `Invoice` | `id` (UUID) | `bookingId` -> `bookings.id` | `invoiceNumber` (UNIQUE)<br>`bookingId` (UNIQUE) | None |
| `notifications` | `Notification` | `id` (UUID) | `userId` -> `users.id` | None | `type` (`EMAIL`, `SMS`, `IN_APP`) |
| `reviews` | `Review` | `id` (UUID) | `userId` -> `users.id`<br>`serviceId` -> `services.id` | None | None |
| `audit_logs` | `AuditLog` | `id` (UUID) | `userId` -> `users.id` | None | None |

---

### 3. Critical Index & Schema Audit Findings

#### Missing Database Indexes (Performance Impact)
To prevent sequential table scans during high-concurrency queries, the following indexes are required but missing in `prisma/schema.prisma`:
1. `bookings(userId)` — Needed when fetching a customer's booking history.
2. `bookings(serviceId)` — Needed when compiling studio sales analytics by service.
3. `bookings(status)` — Needed when filtering bookings on the admin dashboard.
4. `appointments(userId, scheduledDate)` — Needed for checking appointment collisions.
5. `documents(bookingId)` — Needed when loading uploaded documents for a booking.
6. `notifications(userId, isRead)` — Needed when rendering user unread notification counts.

#### Major Architectural Gap: Missing LIC CRM Database Persistence
- **Current State:** The database contains 0 tables for LIC CRM.
- **Impact:** All LIC CRM data (`LIC_CUSTOMERS`, `LIC_PLANS`, `LIC_TASKS`) is stored strictly in Node.js server memory arrays (`server.ts:20-23`).
- **Data Loss Risk:** Whenever the container restarts or re-deploys, all new customer leads, task updates, and policy notes recorded in the LIC CRM are completely lost.
- **Required Resolution:** Create Prisma models for `LicCustomer`, `LicPolicy`, `LicTask`, `LicActivity`, and `LicPlan` and run `npx prisma db push`.
