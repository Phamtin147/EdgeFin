---
trigger: always_on
---

# EdgeFin Capstone Project — Mandatory Workspace Rules (`SEP490` · Spring 2027)

Applies automatically to every code, AI/ML, UI/UX, backend, testing, and documentation task in `Phamtin147/EdgeFin`.

## 1. Non-Negotiable Product Scope & Privacy Guarantees
- **100% Pure Multi-Account Personal Finance on Android**: Track multiple personal bank accounts, e-wallets, and cash (`Vietcombank`, `MoMo`, `MB Bank`, `Techcombank`, `Cash`, etc.) with automatic internal-transfer reconciliation (`SHA-256` 120s window). **NEVER** add shared group wallets, couple budgets, or group bill splitting.
- **Privacy-First & Zero-PII Architecture**:
  - Default mode is **100% Offline** (fully functional in Airplane Mode without login; **0 bytes** of raw bank/SMS financial text ever sent to external APIs).
  - **Strict Storage Split**: `SQLCipher (AES-256 + Android Keystore)` stores all sensitive ledger records; `ObjectBox HNSW` stores `{tx_uuid, embedding[384]}` ONLY (**0 bytes PII**).
  - **Optional Zero-Knowledge Sync**: User account (`Email + Password` + optional 6-digit PIN) using client-side `Argon2id` dual-branch key derivation + `AES-256-GCM`; FastAPI + PostgreSQL 17 backend stores opaque ciphertext only.

## 2. Four Core On-Device AI Modules & Measurable KPIs
1. **Zero-API Event-Driven Capture**: Native Android Kotlin `NotificationListenerService` + durable `WorkManager` queue + timestamp reconciliation + SHA-256 120s deduplication (zero 24/7 polling).
2. **AI Module 1 — Two-Stage Vietnamese Financial IE & Categorization**:
   - Stage 1: Quantized `INT8 ONNX` Gatekeeper Classifier (`< 15 ms`, target `F1 >= 97%`).
   - Stage 2: LoRA fine-tuned `Qwen2.5-0.5B` / `Qwen3-0.6B` (`GGUF Q4_K_M` + GBNF JSON constraints) for **Tier A (`>= 6 GB RAM`)**, with distilled `PhoBERT`/`XLM-R INT8` fallback for **Tier B (`4 GB RAM` / Helio G99)**; target Amount/Direction Exact Match `>= 98%`, Category Macro-F1 `>= 88%`, plus on-device Active Learning.
3. **AI Module 2 — Embedded Vector DB & Offline Hybrid RAG**:
   - `multilingual-e5-small INT8 ONNX` + `ObjectBox HNSW` + deterministic `SQLCipher` SQL aggregation (zero arithmetic hallucination; target SQL Exactness `>= 95%`).
4. **AI Module 3 — Anomaly Detection & Cash-Flow Forecasting**:
   - On-device Isolation Forest (`ONNX`) + 60-day Modified Z-Score + 10-minute duplicate charge guard (target `F1 >= 85%`) and LightGBM / Holt-Winters forecast (target `MAPE <= 12%`).
5. **AI Module 4 — Multimodal Cash Input**:
   - On-device Receipt OCR (`Google ML Kit` / `PaddleOCR-lite`) + offline Vietnamese Voice-to-Expense (`sherpa_onnx` `zipformer-vi`) routed through AI Module 1.

## 3. UI/UX Design System — `Obsidian Dark & Porcelain Light Liquid-Glass` (`docs/DESIGN.md`)
- **Source of Truth**: Always follow `docs/DESIGN.md`, `docs/KNOWLEDGE_BASE.md`, and use the official backdrop asset `assets/backgrounds/bg_liquid_glass_dark.jpg` + V5 brand pack (`assets/brand/logo_mark.svg`, `logo_mark_light.svg`).
- **Uberdesigner MCP (`uberdesigner`) Mandatory for Visual Craft & Motion**: Proactively use the installed **Uberdesigner MCP** (`browse_library`, `get_template`, `text_animation`, `image_effect`, `ui_morph`, `brand_kit`) when designing or refining Liquid-Glass shaders, Glass Frost Splash (`lucid` + `focus-reveal`), Porcelain Light surfaces (`paper-widgets`), Web Admin MLOps components, or defense demos.
- **Color Ratio (`60 – 28 – 8 – 4`)**: Dark Void `#07080A`/`#090A0D` & Light Paper `#E7E5E0`/`#F8F7F4` (60%), Liquid-Glass Frosted Surfaces (28%), Neutral Ink `#F7F8FA` / `#141416` (8%), Semantic Accents `#7DD3FC`/`#0284C7`, `#34D399`/`#059669`, `#FB7185`/`#DC2626` (4%).
- **Typography & Icons**: `Hanken Grotesk` (display/numbers, `tabular-nums`) + `Inter` (Vietnamese body) + `JetBrains Mono` (AI/SQL traces). Icons: **25 Official Phosphor Icons** (`assets/icons/`, `phosphor_flutter`, `@phosphor-icons/react`) only. **Zero emojis** in UI or technical docs.
- **Shader & Hardware Tiering**:
  - Always guard GLSL/Impeller `pow(base, exp)` calls with `max(base, 1e-4)` to prevent `NaN` black inner rectangles on large cards.
  - **Tier A (`>= 6 GB RAM`)**: Flutter Impeller Fragment Shader + `RepaintBoundary` + gyroscope 3D Vault Card tilt.
  - **Tier B (`4 GB RAM`)**: Lightweight `BackdropFilter(sigma: 18)` + rim gradient (zero frame drop).
- **4-Tab Floating Dock**: Strictly 4 tabs (`Tổng quan`, `Phân tích`, `Trợ lý AI`, `Bảo mật`) with sliding spring indicator, Opaque Glass Frost Launch Splash, and Reduce Motion compliance.

## 4. Official GSD Workflow (`.agent/` + `.planning/`) — Mandatory Execution Discipline
- **Single Source of Truth**: This repository runs official **Get Shit Done v1.42.3** (`--antigravity --local --profile=standard`). Always read `.planning/STATE.md` and `.planning/ROADMAP.md` before starting any implementation session.
- **Strict Phase Loop**: Follow `/gsd-progress` → `/gsd-discuss-phase <N>` → `/gsd-plan-phase <N>` → `/gsd-execute-phase <N>` → `/gsd-verify-work <N>`. Every plan lives in `.planning/phases/XX-name/{phase}-{plan}-PLAN.md` and produces `{phase}-{plan}-SUMMARY.md` upon completion.
- **Validation**: Verify roadmap/state integrity via `node .agent/get-shit-done/bin/gsd-tools.cjs roadmap analyze` after planning or phase transitions.

## 5. Team, Supervisors & Environment Conventions
- **University**: FPT University — Quy Nhon Campus (`SEP490`, `Spring 2027`, Specialty: `IS`).
- **Supervisors**: Lê Văn Khang (`khanglv4@fpt.edu.vn`, `0342611386`, `Mr. Khang`) & Nguyễn Đăng Khoa (`khoand96@fe.edu.vn`, `0984290981`, `Mr. Khoa`).
- **Team (03 SE Members)**:
  - Phạm Trung Tín (`QE190087`, `0395469889`, `huhume147@gmail.com`) — Leader, AI/ML Pipeline & Architecture (34%)
  - Phạm Huỳnh Sum (`QE190117`, `0337246416`, `sumhoathanh@gmail.com`) — Flutter UI/UX, Kotlin Listener, OCR/Voice, SQLCipher (33%)
  - Lê Kiên Cường (`HE191111`, `0899291352`, `cuongttgl1975@gmail.com`) — FastAPI + PostgreSQL 17, Web Admin MLOps, Security/QA (33%)
- **Team Git & Cross-OS Portability**:
  - **Zero Hardcoded Local Paths**: NEVER commit personal absolute paths (`D:\Dev\...`, `C:\Users\<name>\...`, `/home/<user>/...`) or machine-specific GPU names into repo code, plans, scripts, or docs. Always use repo-relative paths and standard CLI tools (`python`, `pytest`, `ruff`, `flutter`, `pnpm`, `docker compose`).
  - **Professional Branching & QA**: Develop each GSD plan on a dedicated feature branch (`feat/p{phase}-{plan}-<slug>`), pass all unit/integration/lint checks locally and in GitHub Actions CI before merging to `main`, and update `graphify` (`graphify update .`) after code changes.
