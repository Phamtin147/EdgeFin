# Roadmap: EdgeFin (v1.0 Capstone Release)

## Overview

Build **EdgeFin** from greenfield monorepo to defense-ready FPT University Capstone (`SEP490`, Spring 2027) in 5 sequential phases: (1) Monorepo foundation, encrypted local storage, native listener base, dataset v1, and FastAPI Auth; (2) Two-stage On-Device AI Module 1 (Gatekeeper INT8 + LoRA Qwen2.5 GGUF/GBNF + Tier B PhoBERT), deduplication, internal transfer reconciliation, and OTA model registry; (3) Offline Hybrid RAG (ObjectBox HNSW 0B PII + deterministic SQLCipher SQL), Anomaly Detection & Cash-Flow Forecasting, and Zero-Knowledge cloud backup; (4) Multimodal cash input (ML Kit OCR + sherpa-onnx Voice), full Obsidian Dark & Porcelain Light Liquid-Glass Flutter UI + 12 animations, OEM Battery Wizard, and React Web Admin MLOps; (5) Full Tier A/B benchmarks, Wireshark 0B leakage audit, thesis report, and defense rehearsal.

## Official FPT SP27 KLTN Deadlines (Hard Gates)

| FPT Milestone | Deadline | Deliverables | Mapped GSD Phases |
| :--- | :---: | :--- | :--- |
| **Đề cương chi tiết** *(HĐ review nguội)* | **08/01/2027** | Đề cương chi tiết (bài toán, mục tiêu, phạm vi, giải pháp, đầu ra, tiêu chí nghiệm thu, kế hoạch & phân công) | Pre-Phase 1 / Docs |
| **Review 1** *(HĐ review trực tiếp)* | **22/01/2027** | Report 1 (Intro), Report 2 (PMP Baseline), Report 3 (SRS), Report 4 (SDD thiết kế tổng thể) | **Phase 1** |
| **Review 2** *(HĐ review trực tiếp)* | **19/02/2027** | Report 1–3 cập nhật, Report 4 (SDD chi tiết), Report 5 (STD + test cases), Source Code & lõi tích hợp, báo cáo tiến độ vs PMP | **Phase 2 + Phase 3** |
| **Hội đồng 1.1** *(HĐ review trực tiếp)* | **19/03/2027** | Sản phẩm hoàn thiện, Source Code & Package, Báo cáo KLTN đầy đủ (Report 1–7), kết quả kiểm thử hệ thống, Slide bảo vệ | **Phase 4 + Phase 5 (`05-01`)** |
| **Hội đồng 1.2** *(HĐ review trực tiếp)* | **09/04/2027** | Sản phẩm & báo cáo hoàn chỉnh sau sửa theo HĐ 1.1, báo cáo giải trình chỉnh sửa, hồ sơ & slide bảo vệ chính thức | **Phase 5 (`05-02` + Final Polish)** |

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3, 4, 5): Planned milestone work
- Decimal phases (e.g., 2.1): Urgent insertions (marked with INSERTED)

- [ ] **Phase 1: Foundation & Core Data Pipeline** — Monorepo scaffold, `EdgeFin-VN-FinNotif` dataset v1, `SQLCipher` + Kotlin `NotificationListenerService` base, FastAPI/PostgreSQL 17 Auth & CI.
- [ ] **Phase 2: AI Module 1 (Two-Stage IE), Dedup & OTA Registry** — Gatekeeper INT8, LoRA `Qwen2.5-0.5B` GGUF+GBNF + Tier B PhoBERT, `SHA-256` 120s dedup, internal transfer reconciler, Active Learning & OTA API.
- [ ] **Phase 3: Offline Hybrid RAG, Anomaly/Forecast & Zero-Knowledge Sync** — `ObjectBox HNSW` (0B PII) + deterministic SQL RAG, Isolation Forest & LightGBM ONNX, and `Argon2id + AES-256-GCM` sync.
- [ ] **Phase 4: Multimodal Input, Full Liquid-Glass UI & Web Admin** — ML Kit OCR, `sherpa-onnx` Voice, Obsidian/Porcelain Liquid-Glass Flutter UI + 12 animations, OEM Battery Wizard & React MLOps Portal.
- [ ] **Phase 5: Benchmarks, Privacy Audit & Capstone Defense** — Tier A/B profiling, Regex vs AI unseen-bank evaluation, Wireshark 0B leakage proof, FPT reports & defense rehearsal.

## Phase Details

### Phase 1: Foundation & Core Data Pipeline
**Goal**: Establish all 4 monorepo modules, anonymized dataset v1 (`>= 5,000` samples), hardware-keyed `SQLCipher` storage, Kotlin `NotificationListenerService` + `WorkManager` capture pipeline, and FastAPI + PostgreSQL 17 Auth with green CI.
**Depends on**: Nothing (first phase)
**Requirements**: [CAP-01, SEC-01, AI1-01, OPS-01]
**Success Criteria** (what must be TRUE):
  1. Android app captures a test bank notification via `NotificationListenerService` -> `WorkManager`, persists it encrypted in `SQLCipher` (Android Keystore), and displays it in the 4-tab Flutter shell.
  2. `ai-pipeline/data/` contains `>= 5,000` anonymized Vietnamese financial notifications with 0 real PII and an unseen-bank holdout split, plus a working `benchmark_ie.py` harness.
  3. FastAPI + PostgreSQL 17 starts via `docker-compose`, passes 100% of Auth JWT `pytest` tests, and GitHub Actions CI passes across Python, Flutter, and Web Admin.
**Plans**: 3 plans

Plans:
- [ ] 01-01: AI pipeline scaffold, `EdgeFin-VN-FinNotif` v1 dataset + PII scrubber + benchmark harness (Member 1 — AI & Arch)
- [ ] 01-02: Flutter Clean Architecture scaffold, `SQLCipher` + Keystore, Kotlin `NotificationListenerService` + `WorkManager`, Design tokens (Member 2 — Mobile & Native)
- [ ] 01-03: FastAPI + PostgreSQL 17 + Alembic Auth API, Docker Compose, GitHub Actions CI & Web Admin shell (Member 3 — Backend & MLOps)

### Phase 2: AI Module 1 (Two-Stage IE), Dedup & OTA Registry
**Goal**: Deliver production on-device transaction extraction & categorization (Tier A GGUF+GBNF & Tier B ONNX), deduplication, automatic internal transfer reconciliation, 1-tap Active Learning, and SHA-256 verified OTA model delivery.
**Depends on**: Phase 1
**Requirements**: [AI1-01, AI1-02, AI1-03, AI1-04, CAP-02, CAP-03, SEC-04, OPS-02]
**Success Criteria** (what must be TRUE):
  1. Stage 1 Gatekeeper INT8 achieves `F1 >= 97%` in `< 15 ms`; Stage 2 achieves Amount/Direction `>= 98%`, Category Macro-F1 `>= 88%`, and `100%` GBNF JSON validity on standard and unseen-bank splits.
  2. Duplicate alerts within 120s are dropped via `SHA-256`; opposite-sign personal transfers (e.g. VCB -> MoMo) auto-reconcile as `Chuyển nội bộ` and are excluded from spending totals.
  3. Mobile app downloads Tier A/B models and bank whitelist schemas from FastAPI OTA Registry, verifies `SHA-256`, and rejects tampered binaries.
**Plans**: 3 plans

Plans:
- [ ] 02-01: Expand dataset to 10k+, train/export Gatekeeper INT8, LoRA Qwen2.5-0.5B GGUF Q4_K_M + GBNF, and Tier B PhoBERT ONNX (Member 1 — AI & Arch)
- [ ] 02-02: Integrate `ONNX Runtime Mobile` + `llama.cpp` NDK r27, SHA-256 dedup, internal transfer reconciler, Active Learning & OTA verifier (Member 2 — Mobile & Native)
- [ ] 02-03: Build OTA Model Registry API, Dynamic Bank Notification Schema API & Web Admin management views (Member 3 — Backend & MLOps)

### Phase 3: Offline Hybrid RAG, Anomaly/Forecast & Zero-Knowledge Sync
**Goal**: Deliver 100% Airplane-Mode Vietnamese financial Q&A with zero arithmetic hallucination, on-device anomaly detection & cash-flow forecasting, and optional end-to-end encrypted Zero-Knowledge cross-device backup.
**Depends on**: Phase 2
**Requirements**: [AI2-01, AI2-02, AI2-03, AI3-01, AI3-02, AI3-03, SEC-02, SEC-03]
**Success Criteria** (what must be TRUE):
  1. In Airplane Mode, the `Trợ lý AI` tab answers 20 Vietnamese spending/comparison queries with `SQL Exactness >= 95%`, showing latency trace and clickable transaction citations, while `ObjectBox` contains 0 bytes of PII.
  2. `Phân tích` tab flags duplicate charges (10m) and abnormal spikes (`Anomaly F1 >= 85%`) and displays end-of-month forecast (`MAPE <= 12%`) and daily safe-to-spend budget.
  3. Enabling optional Sync backs up AES-256-GCM ciphertext (`Argon2id` dual-branch) to PostgreSQL 17 and restores cleanly on a second device with zero plaintext stored on server.
**Plans**: 3 plans

Plans:
- [ ] 03-01: Export `multilingual-e5-small` INT8, Hybrid RAG SQL router, and Isolation Forest + LightGBM ONNX models (Member 1 — AI & Arch)
- [ ] 03-02: Integrate `ObjectBox HNSW` (0B PII), Offline Hybrid RAG UI, Analytics/Anomaly UI & client-side `Argon2id + AES-256-GCM` crypto (Member 2 — Mobile & Native)
- [ ] 03-03: Build Zero-Knowledge Vault Sync API, opt-in anonymous telemetry API & security test suite (Member 3 — Backend & MLOps)

### Phase 4: Multimodal Input, Full Liquid-Glass UI & Web Admin
**Goal**: Complete cash expense capture (OCR + offline Vietnamese Voice), full `Obsidian Dark` & `Porcelain Light` Liquid-Glass UI with all 12 motion choreographies, OEM Battery Survival Wizard, and production Web Admin MLOps portal.
**Depends on**: Phase 3
**Requirements**: [AI4-01, AI4-02, CAP-04, UI-01, UI-02, UI-03, UI-04, OPS-03]
**Success Criteria** (what must be TRUE):
  1. Scanning a Vietnamese paper receipt (ML Kit OCR) or speaking a cash expense in Airplane Mode (`sherpa-onnx`) accurately logs the transaction into the Cash wallet via AI Module 1.
  2. All 4 tabs, Glass Frost Launch Splash, and Bottom Sheets render cleanly in both Obsidian Dark & Porcelain Light (V5 logo, 25 Phosphor icons, zero emojis, zero NaN glass artifacts) at 60fps on Tier A & Tier B.
  3. OEM Battery Wizard detects Xiaomi/Samsung/Oppo and guides 1-tap background whitelisting; Web Admin MLOps dashboard displays live OTA, bank schemas, and telemetry.
**Plans**: 3 plans

Plans:
- [ ] 04-01: Tune OCR receipt post-processing, `sherpa-onnx` Vietnamese voice normalization & RAM/thermal profiling (Member 1 — AI & Arch)
- [ ] 04-02: Implement Impeller Liquid-Glass shader + Tier B fallback, 12 animations, Glass Frost Splash, OCR/Voice sheets & OEM Wizard (Member 2 — Mobile & Native)
- [ ] 04-03: Finalize React/TS Web Admin MLOps dashboard, E2E integration tests & Docker production deployment guide (Member 3 — Backend & MLOps)

### Phase 5: Benchmarks, Privacy Audit & Capstone Defense
**Goal**: Produce reproducible KPI benchmarks across Tier A & Tier B devices, verify 0-byte network privacy leakage via Wireshark, finalize FPT SEP490 documentation, and rehearse live Airplane-Mode defense demo.
**Depends on**: Phase 4
**Requirements**: [QA-01, QA-02, QA-03]
**Success Criteria** (what must be TRUE):
  1. Reproducible evaluation scripts prove all KPI targets (Gatekeeper `>= 97%`, Amount/Dir `>= 98%`, Category `>= 88%`, RAG SQL `>= 95%`, Anomaly `>= 85%`, Forecast `MAPE <= 12%`) and outperform Regex baseline on unseen banks.
  2. Wireshark/Proxy audit confirms 0 bytes of raw financial text transmitted externally; 24h battery & RAM profiling passes on 4 GB RAM Helio G99 and 8 GB+ devices.
  3. All FPT SEP490 deliverables (`SRS`, `SDD`, `Test Report`, `User Manual`, Slides, 1080p60 backup demo) are finalized and tagged `v1.0.0-defense`.
**Plans**: 2 plans

Plans:
- [ ] 05-01: Full KPI benchmark suite, real-device Tier A/B profiling & Wireshark 0B privacy audit (Member 1, Member 2, Member 3)
- [ ] 05-02: Final FPT SEP490 reports, defense slides, 1080p60 backup demo & `v1.0.0-defense` release tag (All)

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation & Core Data Pipeline | 0/3 | Not started | - |
| 2. AI Module 1 (Two-Stage IE), Dedup & OTA Registry | 0/3 | Not started | - |
| 3. Offline Hybrid RAG, Anomaly/Forecast & ZK Sync | 0/3 | Not started | - |
| 4. Multimodal Input, Full Liquid-Glass UI & Web Admin | 0/3 | Not started | - |
| 5. Benchmarks, Privacy Audit & Capstone Defense | 0/2 | Not started | - |
