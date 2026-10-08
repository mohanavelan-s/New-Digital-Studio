# Aura Service Commerce Core - Technical Architecture

This document provides a highly detailed systems-architecture summary for Aura Digital Services to guide future production deployments, backend database migration, and microservices setup.

---

## 1. High-Level Architecture Map

Aura Digital Services is designed as a **Full-Stack SaaS commerce application** featuring a high-performance frontend decoupled from background microservices, backed by a persistent relational database and an external storage layer.

```
       ▲  HTTPS (Port 443)
       │
┌──────┴──────────────┐
│  Client Viewport  │ (Vite / Next.js Front-end SPA, framed with Motion)
└──────┬──────────────┘
       │
       ├─────────────────────────────────┐
       ▼ REST APIs                       ▼ WebSockets (Port 3000)
┌──────────────────────┐          ┌────────────────────────────────┐
│   Node.js Server     │◄────────►│ AI Assistant (Live Socket)    │ 
│  (Express Engine)    │          └────────────────────────────────┘
└──────┬───────────────┘
       │
  Prisma ORM Client
       │
       ├─────────────────────────┬─────────────────────────┐
       ▼                         ▼                         ▼
┌──────────────┐          ┌──────────────┐          ┌──────────────┐
│  PostgreSQL  │          │    Redis     │          │  Cloudinary  │
│ (Neon Cloud) │          │ (Rate-Limits)│          │ (Doc Bucket) │
└──────────────┘          └──────────────┘          └──────────────┘
```

---

## 2. Infrastructure Components

### A. Core Relational Database (PostgreSQL)
- **Engine**: PostgreSQL 16+ (Hosted on Neon or AWS Aurora Serverless).
- **ORM Schema Mapper**: Prisma (client mappings defined in `/prisma/schema.prisma`).
- **Optimization Strategy**: Row pooling inside Connection Managers to maintain ultra-fast cold start times in serverless environments.

### B. Distributed Caching (Redis)
- **Role**: Rate-limiting (to prevent API token abuse and upload denial-of-service), temporary session caching, and pre-computed analytics cache.
- **Provider**: Redis Labs or Upstash (Serverless Redis).

### C. Binary Document Bucket (Cloudinary / S3)
- **Role**: Secure document upload storage (PDF, JPG, PNG) supporting identity update files.
- **Security Provision**: Uploaded documents are signed with cryptographic timestamp tokens. Direct access links expire in 15 minutes.

---

## 3. JWT & Role-Based Access Control (RBAC) Flow

Our authentication structure adheres to zero-trust stateless secure validation logic:

1. **Sign-In Action**: Client submits matching credentials to `/api/auth/login`.
2. **Double Token Emission**:
   - **Access Token**: Short-lived (15 minutes), emitted in the HTTP response body. Contains payload `{ userId: String, role: "CUSTOMER" | "ADMIN" }`.
   - **Refresh Token**: Long-lived (7 days), stored securely inside client browser as an **HttpOnly, SameSite=Strict, Secure** cookie.
3. **Route Guards**:
   - Customer dashboard fetches route relies on user extraction from standard Bearer headers.
   - Admin routes require secondary checking middleware verifying the encrypted `Role` claims are exactly `ADMIN`.

---

## 4. REST API Endpoint Specifications

| Element | HTTP Method | Path | Request Body / Claims | Expected Response (Success) |
| :--- | :--- | :--- | :--- | :--- |
| **Services Catalogue** | `GET` | `/api/services` | None | `Array<Service>` |
| **All Customer Bookings** | `GET` | `/api/bookings` | None | `Array<Booking>` |
| **Request Secure Booking** | `POST` | `/api/bookings` | `{ serviceId, date, timeSlot, ... }` | `{ success: true, booking: Booking }` |
| **Upload Identity Files** | `POST` | `/api/bookings/:id/documents` | `{ fileData: Base64, size: String }` | `{ success: true, file: Document }` |
| **AI Assistant Query** | `POST` | `/api/gemini/chat` | `{ message: String, history: Array }` | `{ text: String }` |
| **AI Smart Search** | `POST` | `/api/gemini/search` | `{ query: String }` | `Array<{ serviceId, matchPercentage }>` |

---

## 5. Deployment Playbook

To launch the system into production:

### Step 1: Environment Variables
Create a production `.env` pointing to your managed cloud resources:
```env
DATABASE_URL="postgresql://user:pass@ep-neon-db-123456.us-east-2.aws.neon.tech/aura"
REDIS_URL="redis://default:token@us1-upstash-redis-98765.upstash.io:3000"
CLOUDINARY_URL="cloudinary://api_key:api_secret@aura-cloud"
GEMINI_API_KEY="AIzaSy...YourOfficialKey"
JWT_ACCESS_SECRET="Sec-Key-9876543"
```

### Step 2: Database Migration
Deploy database mappings:
```bash
npx prisma db push
```

### Step 3: Production Builds & Launch
Compile client assets + bundle backend server:
```bash
npm run build
npm run start
```
The compiled self-contained bundle will load on Port 3000 automatically.
