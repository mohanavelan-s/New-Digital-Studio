# New Digital Studio — AWS App Runner & Aurora PostgreSQL Deployment Guide

This guide details the deployment architecture, configuration steps, and operational procedures for deploying New Digital Studio on AWS App Runner with Aurora PostgreSQL Serverless v2.

---

## 1. Architecture Overview

- **Compute**: AWS App Runner (`1 vCPU`, `2 GB RAM`, Node.js 22 container runtime)
- **Database**: AWS Aurora PostgreSQL Serverless v2 (Cluster: `cluster-VIUPQUYRR5ZG4CKY3DXPO4FIL4`, Region: `us-east-1`)
- **Database Authentication**: Dynamic IAM authentication (`@aws-sdk/rds-signer`, 15-minute token TTL) with strict TLS (`sslmode=verify-full`, AWS RDS Global Root CA bundle)
- **Session Storage**: Persistent PostgreSQL sessions (`connect-pg-simple`, table `sessions`)
- **Secret Management**: AWS Secrets Manager
- **Identity & Ingestion**:
  - Web Client 1: Google Sign-In (OIDC / OAuth 2.0 PKCE) for customer and staff identity
  - Web Client 2: Gmail Business OAuth (least-privileged `gmail.readonly`) for studio inbox order ingestion

---

## 2. AWS Aurora PostgreSQL IAM Authentication Setup

### Step A: Grant Database Permissions to IAM User
In the Aurora PostgreSQL database (`postgres`):
```sql
-- Create database user for the application
CREATE USER new_digital_studio_app;

-- Grant AWS IAM authentication role
GRANT rds_iam TO new_digital_studio_app;

-- Grant schema and table permissions
GRANT CONNECT ON DATABASE postgres TO new_digital_studio_app;
GRANT USAGE, CREATE ON SCHEMA public TO new_digital_studio_app;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO new_digital_studio_app;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO new_digital_studio_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO new_digital_studio_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO new_digital_studio_app;
```

### Step B: Configure IAM Policy (`NewDigitalStudioAuroraConnect`)
Attach this IAM policy to the App Runner instance role (`NewDigitalStudioAppRunnerInstanceRole`):
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowAuroraIamConnect",
      "Effect": "Allow",
      "Action": [
        "rds-db:connect"
      ],
      "Resource": "arn:aws:rds-db:us-east-1:879955401342:dbuser:cluster-VIUPQUYRR5ZG4CKY3DXPO4FIL4/new_digital_studio_app"
    }
  ]
}
```

---

## 3. AWS Secrets Manager Schema

Store the production configuration under secret name `new-digital-studio/production`:

```json
{
  "SESSION_SECRET": "<high-entropy-random-32-byte-hex-string>",
  "JWT_SECRET": "<high-entropy-random-32-byte-hex-string>",
  "AURORA_IAM_AUTH": "true",
  "AURORA_ENDPOINT": "<aurora-cluster-endpoint>.cluster-xxxxxx.us-east-1.rds.amazonaws.com",
  "AURORA_PORT": "5432",
  "AURORA_USER": "new_digital_studio_app",
  "AURORA_DATABASE": "postgres",
  "AWS_REGION": "us-east-1",
  "DB_POOL_MAX": "20",
  "RDS_CA_BUNDLE_PATH": "certs/global-bundle.pem",
  "GOOGLE_CLIENT_ID": "xxxxxx.apps.googleusercontent.com",
  "GOOGLE_CLIENT_SECRET": "xxxxxx",
  "GOOGLE_CALLBACK_URL": "https://<app-runner-service>.awsapprunner.com/api/auth/google/callback",
  "GMAIL_CLIENT_ID": "yyyyyy.apps.googleusercontent.com",
  "GMAIL_CLIENT_SECRET": "yyyyyy",
  "GMAIL_REDIRECT_URI": "https://<app-runner-service>.awsapprunner.com/api/emails/integration/connect/callback",
  "GMAIL_TOKEN_ENCRYPTION_KEY": "<high-entropy-random-32-byte-hex-string>",
  "GEMINI_API_KEY": "<your-gemini-api-key>"
}
```

---

## 4. Google Cloud Console Configuration

Two separate OAuth 2.0 Web Client credentials must be configured:

### Client 1: Website Customer & Staff Google Sign-In
- **Type**: Web application
- **Client Name**: `New Digital Studio — Web Auth`
- **Authorized JavaScript origins**:
  - `https://<your-service>.awsapprunner.com`
  - `http://localhost:3000` (for local dev)
- **Authorized redirect URIs**:
  - `https://<your-service>.awsapprunner.com/api/auth/google/callback`
  - `http://localhost:3000/api/auth/google/callback`

### Client 2: Studio Business Gmail Inbox Integration
- **Type**: Web application
- **Client Name**: `New Digital Studio — Business Inbox Integration`
- **Scopes Requested**: `https://www.googleapis.com/auth/gmail.readonly`
- **Authorized JavaScript origins**:
  - `https://<your-service>.awsapprunner.com`
  - `http://localhost:3000`
- **Authorized redirect URIs**:
  - `https://<your-service>.awsapprunner.com/api/emails/integration/connect/callback`
  - `http://localhost:3000/api/emails/integration/connect/callback`

---

## 5. Migration Execution & Initial Bootstrapping

### Running Migrations Against Aurora via IAM
Deploy the schema migration using the dynamic IAM migration runner:
```bash
AURORA_IAM_AUTH="true" \
AURORA_ENDPOINT="<cluster-endpoint>" \
AWS_REGION="us-east-1" \
npm run db:migrate:iam
```

### Seeding Catalog Data (Services & LIC Plans)
Run the idempotent seed script:
```bash
npm run db:seed
```

### Provisioning the Initial Administrator
Provision the initial studio manager account with a strong password (minimum 8 characters):
```bash
ADMIN_EMAIL="admin@newdigitalphotos.com" \
ADMIN_PASSWORD="<YourSecureAdminPassword123!>" \
npm run db:seed:admin
```

---

## 6. Health Checks & App Runner Liveness Probes

- **Liveness Probe**: `GET /health` -> Returns `200 OK` `{ status: "ok" }`.
- **Readiness Probe**: `GET /ready` -> Executes `SELECT 1` ping against PostgreSQL; returns `200 OK` if healthy, `503 Service Unavailable` if database is down.
- **Graceful Shutdown**: Listens for `SIGTERM` and `SIGINT`, ceases accepting HTTP traffic, drains connection pools, and disconnects Prisma cleanly within 10 seconds.
