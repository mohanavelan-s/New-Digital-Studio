# LIC Premium CRM - API Specification

## Endpoints Summary

### 1. LIC Knowledge Base (`/api/lic/knowledge`)
- **`GET /api/lic/knowledge`**
  - Query params: `search`, `category`, `status`
  - Returns: List of all matched LIC plans from knowledge base.
- **`POST /api/lic/knowledge`**
  - Request body: `LICPlan` JSON
  - Returns: Saved or updated plan entry.

### 2. Premium Calculation Engine (`/api/lic/calculate-premium`)
- **`POST /api/lic/calculate-premium`**
  - Request body:
    ```json
    {
      "planNo": "733",
      "age": 32,
      "gender": "Male",
      "sumAssured": 1000000,
      "policyTerm": 21,
      "ppt": 15,
      "mode": "Yearly",
      "riders": {
        "addb": true,
        "termRider": false,
        "cir": false,
        "pwb": false
      }
    }
    ```
  - Returns: Instant itemized calculation with base premium, HSA rebate, mode rebate, rider premium, 1st year GST (4.5%), renewal year GST (2.25%), total 1st year premium, total renewal premium, and cashflow projections.

### 3. Plan Comparator (`/api/lic/compare-plans`)
- **`POST /api/lic/compare-plans`**
  - Request body: `{ planNos: ["714", "733", "736"], age: 30, gender: "Male", sumAssured: 1000000, mode: "Yearly" }`
  - Returns: Side-by-side comparative analysis of maturity returns, death benefits, total premium cost, loan availability, and suitability.

### 4. AI Advisory Layer (`/api/lic/ai-recommendation`)
- **`POST /api/lic/ai-recommendation`**
  - Request body: `{ age: 32, annualIncome: 800000, budgetPerYear: 50000, goal: "Child Education", maritalStatus: "Married with 1 child", language: "en" }`
  - Returns: Gemini AI analysis with top 3 matching plans, match scores, recommended sum assured, tax savings projection (Sec 80C & 10(10D)), and bi-lingual agent pitch script.

### 5. CRM Customer Management (`/api/lic/crm/customers`)
- **`GET /api/lic/crm/customers`** - Fetch all leads/clients with filters and summary KPIs.
- **`POST /api/lic/crm/customers`** - Create or update a customer profile.
- **`POST /api/lic/crm/activities`** - Add an interaction note or activity.

### 6. Tasks & Renewal Management (`/api/lic/crm/tasks`)
- **`GET /api/lic/crm/tasks`** - Get pending/today's follow-ups.
- **`POST /api/lic/crm/tasks`** - Add new task or renewal reminder.
- **`PATCH /api/lic/crm/tasks/:id`** - Toggle task completion status.

### 7. Document Importer (`/api/lic/importer/upload`)
- **`POST /api/lic/importer/upload`** - Upload PDF brochure or ANANDA export file to run OCR AI parser.
