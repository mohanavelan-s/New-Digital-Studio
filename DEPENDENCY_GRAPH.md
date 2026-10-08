# DEPENDENCY_GRAPH.md
## Core Component & Data Flow Dependency Graph

```
                   ┌────────────────────────┐
                   │ Environment & Config   │
                   └───────────┬────────────┘
                               │
                               ▼
                   ┌────────────────────────┐
                   │  Global Express Error  │
                   │   & Middleware Layer   │
                   └───────────┬────────────┘
                               │
                               ▼
                   ┌────────────────────────┐
                   │ Security & JWT / RBAC  │
                   │ Authentication Engine  │
                   └───────────┬────────────┘
                               │
                               ▼
                   ┌────────────────────────┐
                   │ Prisma Database Schema │
                   │  & Repository Models   │
                   └───────────┬────────────┘
                               │
       ┌───────────────────────┼───────────────────────┐
       ▼                       ▼                       ▼
┌──────────────┐       ┌──────────────┐       ┌─────────────────┐
│ LIC CRM Data │       │ LIC Policy   │       │ Studio Booking  │
│  Repository  │       │ Knowledge DB │       │ Data Repository │
└──────┬───────┘       └──────┬───────┘       └────────┬────────┘
       │                      │                        │
       ▼                      ▼                        ▼
┌──────────────┐       ┌──────────────┐       ┌─────────────────┐
│ CRM REST API │       │ Knowledge &  │       │ Studio Service  │
│  Endpoints   │       │ Filter APIs  │       │  REST Endpoints │
└──────┬───────┘       └──────┬───────┘       └────────┬────────┘
       │                      │                        │
       ├──────────────────────┴────────────────────────┘
       │
       ▼
┌────────────────────────┐
│ Pluggable Premium      │
│ Provider & Math Engine │
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│ Gemini AI Sales        │
│ Advisor & Pitch Engine │
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│ React UI Components    │
│ (LIC & Studio Views)   │
└────────────────────────┘
```
