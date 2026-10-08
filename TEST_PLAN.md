# TEST_PLAN.md
## Enterprise Testing & Verification Plan

### Test Strategy & Objectives
To ensure 100% build stability and zero regressions across both the Photo Studio Service Desk and the LIC Premium CRM hub, we perform rigorous verification at every milestone.

---

### Verification Matrix

| Area | Test Type | Method / Tool | Verification Criteria |
| :--- | :--- | :--- | :--- |
| **Authentication** | API Unit & Security | HTTP requests via `server.ts` | Passwords hashed with bcrypt; invalid passwords rejected; valid JWT generated |
| **RBAC Controls** | API Authorization | HTTP calls without bearer token | Unauthenticated requests return `401 Unauthorized` |
| **Database ORM** | Integration | Prisma client queries | Data persists across server restarts; queries respect composite indexes |
| **CRM Management** | End-to-End API | CRUD routes | Customers, activities, and tasks created and updated in PostgreSQL |
| **Knowledge Base** | Multi-Filter Query | Search & Filter API | Queries return correct policy subsets matching age, budget, category, and goal |
| **Premium Engine** | Pluggable Calculation | Actuarial Math Test | Net premium, GST, mode rebate, and cashflows calculated accurately with rate status indicator |
| **AI Advisor** | Gemini Integration | LLM prompt execution | Structured policy recommendation returned with bilingual Tamil/English pitches |
| **Compilation** | Applet Build | `compile_applet` | Vite + esbuild compiles cleanly to `dist/server.cjs` with 0 errors |
