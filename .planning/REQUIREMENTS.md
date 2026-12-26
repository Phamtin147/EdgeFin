# Requirements: EdgeFin (v1.0 Capstone Release)

**Defined:** 2026-12-26  
**Core Value:** 100% offline-capable, privacy-first personal expense management on Android with 0 bytes of raw financial text leaked externally.

## v1.0 Requirements

### Event-Driven Capture & Multi-Account Ledger
- [ ] **CAP-01**: Native Android Kotlin `NotificationListenerService` captures banking, e-wallet, and SMS alerts passively via dynamic package whitelist (zero 24/7 polling).
- [ ] **CAP-02**: Durable `WorkManager` (`setExpedited`) queue with timestamp reconciliation and `SHA-256` 120s deduplication prevents data loss or duplicate entries on delayed/replayed alerts.
- [ ] **CAP-03**: Automatic Internal Transfer Reconciler detects matching opposite-sign transactions between user's own accounts within 120s (`is_internal_transfer = true`) and excludes them from spending totals.
- [ ] **CAP-04**: OEM Battery Survival Wizard detects `Build.MANUFACTURER` (Xiaomi HyperOS, Samsung One UI, Oppo ColorOS) and provides 1-tap onboarding + periodic Listener Health Check.

### AI Module 1 — Two-Stage Financial IE & Categorization
- [ ] **AI1-01**: Anonymized Vietnamese Financial Notification dataset (`EdgeFin-VN-FinNotif`, `>= 10,000` samples across `>= 12` banks/e-wallets + unseen-bank holdout split, 0 real PII).
- [ ] **AI1-02**: Stage 1 quantized `INT8 ONNX` Gatekeeper filters financial transactions from OTP/promo noise in `< 15 ms` with `F1 >= 97%`.
- [ ] **AI1-03**: Stage 2 LoRA fine-tuned `Qwen2.5-0.5B`/`Qwen3-0.6B` (`GGUF Q4_K_M` + GBNF JSON via `llama.cpp` NDK r27) for Tier A (`>= 6 GB RAM`) and `PhoBERT`/`XLM-R INT8` fallback for Tier B (`4 GB RAM`), achieving Amount/Direction Exact Match `>= 98%`, Category Macro-F1 `>= 88%`, JSON validity `100%`.
- [ ] **AI1-04**: On-device Active Learning stores 1-tap user category corrections locally to improve subsequent categorization immediately.

### AI Module 2 — Embedded Vector DB & Offline Hybrid RAG
- [ ] **AI2-01**: Quantized `multilingual-e5-small INT8 ONNX` (384-D) indexes transaction embeddings in `ObjectBox HNSW` storing `{tx_uuid, embedding}` ONLY (0 bytes PII).
- [ ] **AI2-02**: Hybrid RAG router executes deterministic SQL aggregations on `SQLCipher` for all numeric queries (zero arithmetic hallucination, `SQL Exactness >= 95%`).
- [ ] **AI2-03**: Vietnamese financial Q&A assistant runs 100% offline in Airplane Mode with transparent latency/SQL trace and clickable source transaction citations.

### AI Module 3 — Anomaly Detection & Cash-Flow Forecasting
- [ ] **AI3-01**: On-device duplicate-charge guard (10 min window) + 60-day Modified Z-Score + `Isolation Forest` (`ONNX`) achieves `Anomaly F1 >= 85%`.
- [ ] **AI3-02**: On-device `LightGBM` / Holt-Winters (`ONNX`) forecasts end-of-month balance and daily safe-to-spend budget with `MAPE <= 12%`.
- [ ] **AI3-03**: Interactive anomaly alerts allow user confirmation/dismissal and live category breakdown excluding internal transfers.

### AI Module 4 — Multimodal Hybrid Cash Input
- [ ] **AI4-01**: On-device Receipt OCR (`Google ML Kit` / `PaddleOCR-lite`) extracts Vietnamese retail receipt totals and routes through AI Module 1 into Cash wallet.
- [ ] **AI4-02**: Offline Vietnamese Voice-to-Expense (`sherpa-onnx` `zipformer-vi` INT8) transcribes spoken cash expenses without internet and routes through AI Module 1.

### Security, Privacy & Zero-Knowledge Sync
- [ ] **SEC-01**: All sensitive financial records stored locally in `SQLCipher (AES-256)` with keys hardware-wrapped in `Android Keystore` (TEE/StrongBox).
- [ ] **SEC-02**: App operates 100% offline without requiring login or network connectivity (`0 bytes` raw financial text leaked externally).
- [ ] **SEC-03**: Optional Zero-Knowledge cloud backup uses client-side `Argon2id` dual-branch key derivation + `AES-256-GCM` ciphertext so FastAPI/PostgreSQL 17 backend stores opaque blobs only.
- [ ] **SEC-04**: All OTA model downloads verified by `SHA-256` checksum before loading into inference runtimes.

### UI/UX & Liquid-Glass Design System
- [ ] **UI-01**: Implements `Obsidian Dark` and `Porcelain Light` Liquid-Glass themes per `docs/DESIGN.md` with V5 logo (Dark/Light), 25 official Phosphor icons, tabular-nums VND formatting, and zero emojis.
- [ ] **UI-02**: Tier A devices render Flutter Impeller `FragmentProgram` Liquid-Glass shaders (with `max(base, 1e-4)` anti-NaN guard); Tier B (4 GB RAM) gracefully degrades to `BackdropFilter` at 60fps.
- [ ] **UI-03**: Implements all 12 motion choreographies including Opaque Glass Frost Launch Splash, 480ms balance counter, sliding spring dock capsule, 3D Vault Card tilt, OCR scanline, and Voice waveform, respecting Reduce Motion.
- [ ] **UI-04**: Fixed 4-tab Floating Dock (`Tổng quan`, `Phân tích`, `Trợ lý AI`, `Bảo mật`) with interactive multi-account Vault Card and AI Parse Inspector bottom sheet.

### Backend MLOps & Web Admin Portal
- [ ] **OPS-01**: FastAPI + SQLAlchemy 2.0 + Alembic + PostgreSQL 17 backend with JWT Auth, Zero-Knowledge Vault Sync API, and Docker Compose + GitHub Actions CI.
- [ ] **OPS-02**: Versioned OTA Model Registry API (Tier A/B targeting, `SHA-256`, rollout metadata) and Dynamic Bank Notification Whitelist Schema JSON API.
- [ ] **OPS-03**: React + TypeScript + Tailwind Web Admin Portal managing OTA models, bank whitelist schemas, and opt-in anonymous benchmark telemetry.

### Verification, Benchmarks & Defense
- [ ] **QA-01**: Automated benchmark suite comparing Regex baseline vs Tier B ONNX vs Tier A GGUF+GBNF across standard and unseen-bank holdout splits.
- [ ] **QA-02**: Real-device profiling (Tier A 8GB+ & Tier B 4GB Helio G99) for RAM, latency, FPS, and 24h battery + Wireshark 0-byte leakage proof.
- [ ] **QA-03**: Complete FPT SEP490 deliverables (`SRS`, `SDD`, `Test Report`, `User Manual`, Defense Slides, 1080p60 backup demo video).

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| CAP-01, SEC-01, AI1-01 (v1), OPS-01 (Auth/CI) | Phase 1 | Pending |
| AI1-01 (full), AI1-02, AI1-03, AI1-04, CAP-02, CAP-03, SEC-04, OPS-02 | Phase 2 | Pending |
| AI2-01, AI2-02, AI2-03, AI3-01, AI3-02, AI3-03, SEC-02, SEC-03 | Phase 3 | Pending |
| AI4-01, AI4-02, CAP-04, UI-01, UI-02, UI-03, UI-04, OPS-03 | Phase 4 | Pending |
| QA-01, QA-02, QA-03 | Phase 5 | Pending |

**Coverage:** 28/28 v1.0 requirements mapped (100%).
