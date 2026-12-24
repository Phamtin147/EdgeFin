# EdgeFin — 03-Member Team Workload & Spring 2027 Roadmap

> **Team Size**: 03 Software Engineering Students (FPT University — Quy Nhon Campus)  
> **Duration**: 14 Weeks (Spring 2027 Capstone Semester)  
> **Review Milestones**: Review 1 (Week 4) -> Review 2 (Week 8) -> Review 3 (Week 12) -> Final Capstone Defense (Week 14)

---

## 1. Balanced 03-Member Ownership Matrix

To ensure a 03-member SE team delivers 100% of both the **Software Engineering architecture** and the **4 On-Device AI modules** without bottlenecks, responsibilities are partitioned along clean domain boundaries with clear integration contracts:

| Member & ID | Primary Track | Owned Modules & Concrete Deliverables | Effort Share |
| :--- | :--- | :--- | :-: |
| **Phạm Trung Tín** (`QE190087`) — *Team Leader* | **On-Device AI, NLP, Vector RAG & ML Forecasting** | - Curate, anonymize & augment `EdgeFin-VN-FinNotif` dataset (10,000+ samples + unseen-bank holdout)<br>- Train, fine-tune (LoRA/QLoRA), quantize (`Q4_K_M` / `INT8`) & benchmark **AI Module 1** (Gatekeeper + SLM / Distilled Encoder)<br>- Build **AI Module 2** (Embedded `ObjectBox` HNSW + Hybrid SQL-Vector Offline RAG)<br>- Build **AI Module 3** (Isolation Forest Anomaly Detection + LightGBM / Holt-Winters Cash-Flow Forecast)<br>- Lead system architecture, AI evaluation reports & capstone documentation | **34%** |
| **Phạm Huỳnh Sum** (`QE190117`) | **Mobile Engineering, Native OS Interception & Multimodal AI** | - Design & build Flutter Mobile App UI/UX (*Celestial Vault*: Dashboard, Multi-Account Wallets, Ledger, Budgets & Savings Goals, Offline AI Chat UI)<br>- Implement Native Android Kotlin `NotificationListenerService`, `WorkManager` durable queue, timestamp reconciliation & SHA-256 deduplication<br>- Integrate **AI Module 4** (On-Device Receipt OCR layout parser + `sherpa_onnx` Vietnamese Voice-to-Transaction flow) and Human-in-the-Loop Active Learning UX<br>- Manage `SQLCipher` encrypted local storage, FFI bindings & battery/RAM profiling | **33%** |
| **Lê Kiên Cường** (`HE191111`) | **Backend Zero-Knowledge Sync, Bank/OTA Registry, Web Admin MLOps & QA** | - Develop Backend API (`FastAPI` + `PostgreSQL 17` + `Docker`): Account Auth, Zero-Knowledge `AES-256-GCM` E2E encrypted multi-device sync (`Argon2id` PIN/password key derivation) & LWW conflict resolution<br>- Implement Dynamic Bank Whitelist & Fallback Notification Schema Registry APIs<br>- Build React + TypeScript **Web Admin & MLOps Portal**: Model Registry, SHA-256 OTA package rollout by RAM tier, fallback bank schemas & benchmark evaluation dashboards<br>- Own CI/CD pipelines, automated test suites (Unit/Integration/E2E) & MitM zero-leakage privacy audit | **33%** |

---

## 2. Capstone Milestone Flow (Spring 2027)

```mermaid
flowchart LR
    P1["Weeks 1-4: Architecture, Dataset & Review 1"]
    P2["Weeks 5-8: Core On-Device AI, Native Capture & Review 2"]
    P3["Weeks 9-12: Hybrid RAG, Forecast, Sync, MLOps & Review 3"]
    P4["Weeks 13-14: Hardening, Benchmarks & Final Defense"]

    P1 --> P2 --> P3 --> P4
```

---

## 3. Detailed 14-Week Execution Schedule

| Phase & Weeks | Milestone | Phạm Trung Tín (AI & Arch) | Phạm Huỳnh Sum (Mobile & Native) | Lê Kiên Cường (Backend, MLOps & QA) | Exit Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Phase 1: Weeks 1–2** | Foundation & Spec Freeze | Finalize SRS/SDD AI sections; define JSON schemas; build PII anonymizer & initial 5,000-sample VN notification dataset | Finalize Figma UI/UX design system; scaffold Flutter app + `SQLCipher` schema; prototype Kotlin `NotificationListenerService` | Scaffold Backend API + PostgreSQL + Docker Compose; scaffold React/TS Admin Portal; setup CI/CD | Approved SRS/SDD & working notification capture prototype |
| **Phase 2: Weeks 3–4** | **Review 1** | Complete 10,000+ dataset + Unseen-Bank Holdout; implement Regex baseline & train Stage 1 Gatekeeper (`INT8 ONNX`) + initial Stage 2 baseline | Implement durable `WorkManager` queue, deduplication, core Wallet/Transaction CRUD screens & local DB encryption | Build Auth, E2E Encrypted Sync API contracts & Web Admin Model Registry schema (versioning + SHA-256) | **Review 1 Demo**: Live zero-API notification capture + Gatekeeper benchmark vs Regex |
| **Phase 3: Weeks 5–6** | On-Device AI Core | Fine-tune Tier A SLM (`Q4_K_M`) & Tier B Distilled Encoder (`INT8`); integrate local embedding model & `ObjectBox` HNSW (Zero-PII split) | Integrate ONNX/llama.cpp inference bridge in Flutter; implement Active Learning correction UX & category/budget dashboards | Build OTA Model Distribution API + Admin upload/verify UI; build Bank Whitelist & Fallback Schema Registry APIs | Quantized AI Module 1 running end-to-end on real Android hardware (`<= 1.2 s`) |
| **Phase 4: Weeks 7–8** | **Review 2** | Complete **AI Module 2** (Hybrid SQL + Vector Offline RAG Assistant) + 200-query VN finance QA evaluation | Integrate **AI Module 4** (On-Device Receipt OCR + Vietnamese Voice-to-Expense) & interactive Offline AI Chat UI | Connect Flutter client to Account Zero-Knowledge E2E Sync (`Argon2id` PIN/password + `AES-256-GCM`); integrate Admin fallback schema manager | **Review 2 Demo**: Airplane-Mode end-to-end parsing + Offline RAG Q&A + Receipt OCR |
| **Phase 5: Weeks 9–10** | Intelligence & Analytics | Build & quantize **AI Module 3** (Isolation Forest Anomaly Detection + LightGBM/Holt-Winters Cash-Flow Forecast) | Build Analytics & Forecast charts, Anomaly Alert cards, Recurring Bills & Savings Goals UX | Build Admin Benchmark Visualization dashboard; write automated integration & E2E test suites | All 4 AI modules operational & verified against target KPIs |
| **Phase 6: Weeks 11–12** | **Review 3** | Run full ablation benchmarks (Regex vs Tier B vs Tier A + Active Learning) & optimize RAM/latency | Execute Android Battery Historian (< 1.5%/day) & OEM delay stress tests (Xiaomi/Samsung/Pixel) | Run MitM zero-PII network security audit, E2E sync conflict tests & production Docker deployment | **Review 3 Demo**: Feature-complete system with full KPI & privacy verification |
| **Phase 7: Weeks 13–14** | **Final Defense** | Finalize Capstone Report, AI Evaluation Chapter, Defense Slides & live Airplane-Mode demo script | Polish UI/UX responsiveness, bug fixes, record fallback demo video | Final QA regression sign-off, release packaging & deployment verification | **100% Defense Readiness** |
