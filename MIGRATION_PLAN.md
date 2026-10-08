# MIGRATION_PLAN.md
## In-Memory State to PostgreSQL Database Migration Plan

### Executive Summary
Currently, `server.ts` maintains in-memory global arrays (`LIC_CUSTOMERS`, `BOOKINGS`, `USERS`). This migration plan outlines the zero-downtime transition to Prisma ORM backed by PostgreSQL.

---

### Step-by-Step Data Migration Flow

#### 1. Schema Expansion
Expand `/prisma/schema.prisma` with models:
- `User` (expanded fields)
- `Service`
- `Booking`
- `Appointment`
- `Document`
- `LicCustomer`
- `LicPolicy`
- `LicTask`
- `LicActivity`
- `LicPlan`

#### 2. Synchronization & Seeding
Execute schema push (`npx prisma db push`) to generate PostgreSQL table structures. Create a database seeder that populates `services` and the 32+ `lic_plans` into PostgreSQL on initial startup if empty.

#### 3. Repository Layer Implementation
Refactor Express handlers in `server.ts` from mutating global arrays to invoking Prisma database operations:
- Replace `USERS.find(...)` with `prisma.user.findUnique(...)`
- Replace `LIC_CUSTOMERS.push(...)` with `prisma.licCustomer.create(...)`
- Replace `LIC_CUSTOMERS.find(...)` with `prisma.licCustomer.findMany(...)`

#### 4. Rollback & Fallback Strategy
If database connection is unavailable during development, the system falls back gracefully with logged errors while encouraging database configuration.
