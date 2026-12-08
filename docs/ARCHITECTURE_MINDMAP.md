# VU PrepHub — Development Architecture Mind Map

*(Kept intentionally separate from the step-by-step implementation plan so architecture topology stays clear at a glance.)*

---

## 1. System Boundary Map (Zero Mixed Concerns)

```mermaid
flowchart TD
    subgraph L0["Layer 0: Raw Local Sources (Read-Only, Never Deployed)"]
        RAW_PDF["course_catalog_data/<CODE>/{handout,midterm,final}/*.pdf"]
        RAW_OCW["course_catalog_data/ocw_official_modules.json"]
    end

    subgraph L1["Layer 1: Canonical Verified Course Data (data/courses/<CODE>/)"]
        D_META["meta.json (Identity + 1 Public Sample MCQ)"]
        D_PLAN["study_plan.json (Midterm Weeks 1-8 | Final Weeks 9-16)"]
        D_MOD["modules.json (5-Slot Pedagogy: Base -> Mechanism -> Visual -> Example -> Trap)"]
        D_MM["mindmap.json (4-Level Pure Concept Tree)"]
        D_MCQ["mcqs.json (>=20/phase, Midterm/Final, Topic-Ordered, Real Explanations)"]
        D_SUB["subjectives.json (>=5/phase, Step-by-Step Numerical & Model Answers)"]
        D_GLOS["glossary.json + sources.json (Abbreviation Dictionary + Official OCW)"]
    end

    subgraph L2["Layer 2: Automated Quality & Publishing Pipeline (pipeline/)"]
        P_EXT["extract-raw-pdfs.py"]
        P_VAL["validate-data.js<br/>(Purity + Abbr + No-Junk + >=20 MCQ / >=5 Subj Gate)"]
        P_PUB["build-public-catalog.js<br/>(Public Identity ONLY — Zero Private Links)"]
        P_SEED["seed-firestore.js"]
        P_DEV["dev-api-server.js<br/>(Local 127.0.0.1:8080 Mirror)"]
    end

    subgraph L3["Layer 3: Authoritative Backend & Security (functions/ + *.rules)"]
        B_AUTH["auth-guard.js<br/>(Owner=Jamalullah830 | Verified Paid Student)"]
        B_JC["jazzcash.js<br/>(MWALLET v2.0 + HMAC timingSafeEqual + PaymentInquiry + Replay Lock)"]
        B_API["content-api.js<br/>(Study Plan, Modules, MindMap, Answer-Stripped Exam, Server Grading)"]
        B_DB["Firestore + Storage Rules<br/>(Zero Client Entitlement/Order Writes)"]
    end

    subgraph L4["Layer 4: Minimal Public Frontend + Empty Workspace Shell (web/)"]
        W_PUB["Public Funnel: / (Minimal + Interactive Explorer), /catalog (Clean Names), /pricing"]
        W_ONB["Sequential Onboarding: /login (Split Glass) -> /checkout (JazzCash MPIN)"]
        W_APP["Single Authenticated Shell: /workspace (4 Flat Tabs — Zero Static Paid Data)"]
    end

    RAW_PDF --> P_EXT --> L1
    RAW_OCW --> L1
    L1 --> P_VAL
    P_VAL -->|"PASS (0 errors)"| P_PUB --> W_PUB
    P_VAL -->|"PASS (0 errors)"| P_SEED --> B_DB
    P_VAL -->|"PASS (0 errors)"| P_DEV -.->|"Offline Study (CS401 & All 18)"| W_APP
    B_DB <--> B_API
    B_AUTH --> B_API
    B_JC --> B_DB
    W_ONB <--> B_JC
    W_APP <-->|"Authenticated JSON API Only"| B_API
```

---

## 2. Clean 4-Tab Student Workspace Map (`/workspace` — Zero Complex Sitemap)

```mermaid
flowchart LR
    WS["/workspace<br/>(Topbar: Course Switcher + Midterm / Final Toggle + Theme)"]
    WS --> T1["1. Study Plan (Guided Loop)<br/>Phase -> Learn (5-Slot) -> 20 MCQs -> 5 Subjectives -> Tick ✓"]
    WS --> T2["2. Mind Map (Separate)<br/>4-Level Expandable Visual Concept Tree"]
    WS --> T3["3. Exam Portal (Separate)<br/>Midterm vs Final · Topic-Sequence vs Random · 1-50m Slider · Submit & Grade"]
    WS --> T4["4. Glossary & Sources<br/>Abbreviation Dictionary + Official VU OCW Lectures"]
```
