---
name: edgefin-capstone
description: >-
  Specialized workflow skill for the EdgeFin Capstone Project (FPT University Quy Nhon, SEP490 Spring 2027):
  Privacy-First Personal Expense Management via On-Device AI, Event-Driven Notification Parsing,
  Obsidian Liquid-Glass Flutter/Web UI, ROCm GPU LoRA training, ONNX/GGUF quantization, and FastAPI/PostgreSQL MLOps.
  Use whenever developing, training, designing, testing, or documenting any part of EdgeFin.
---

# EdgeFin Capstone Development Skill (`Phamtin147/EdgeFin`)

## 1. Repository & Cross-Platform Team Environment
- **Repo**: `https://github.com/Phamtin147/EdgeFin` (`main`)
- **Portability Rule**: All scripts, tests, and GSD plans run from the repository root using standard virtualenvs and CLI tools (Windows, macOS, and Linux compatible — zero hardcoded personal paths):
  - **Python AI/Backend**: Python 3.12 `.venv` (`python -m pytest`, `ruff check`, PyTorch CUDA/ROCm/CPU, `transformers`, `peft`, `trl`, `optimum-onnx`, `skl2onnx`, `lightgbm`, `fastapi`, `sqlalchemy`, `alembic`).
  - **Mobile**: Flutter 3.x (`flutter pub get`, `flutter analyze`, `flutter test`), Android SDK 36 + NDK r27+.
  - **Web Admin & Infra**: Node.js LTS + `pnpm` (`pnpm install`, `pnpm run build`), PostgreSQL 17 (`docker compose up -d` or local instance).

## 2. Official GSD Execution Loop & Canonical Documentation Map
EdgeFin uses **official Get Shit Done v1.42.3** (`.agent/` + `.planning/`):
1. **Start Every Session with GSD**: Read `.planning/STATE.md` and `.planning/ROADMAP.md` (or run `/gsd-progress`) before coding.
2. **Phase Execution Loop**: `/gsd-discuss-phase <N>` → `/gsd-plan-phase <N>` (generates `.planning/phases/XX-name/{phase}-{plan}-PLAN.md`) → `/gsd-execute-phase <N>` (parallel Wave execution + `{phase}-{plan}-SUMMARY.md`) → `/gsd-verify-work <N>`.
3. **Validate GSD Integrity**: `node .agent/get-shit-done/bin/gsd-tools.cjs roadmap analyze`.
4. **Canonical Technical Docs** (navigate via `graphify-out/` first):
   - `docs/DESIGN.md` — **Obsidian Dark & Porcelain Light Liquid-Glass** design tokens, shader math (with anti-NaN `max(ed, 1e-4)`), V5 logo pack, 4-tab layout, Tier A/B adaptation, and Section 10 Motion Choreography (including Opaque Glass Frost Splash).
   - `docs/KNOWLEDGE_BASE.md` — Full engineering reference (OEM battery survival, GBNF JSON, Hybrid RAG, Argon2id ZK sync, Defense Q&A).
   - `docs/AI_TECHNICAL_SPECIFICATION.md` & `docs/IMPLEMENTATION_PLAN.md` — 4 On-Device AI Modules, dataset schema (`EdgeFin-VN-FinNotif`), and monorepo architecture.

## 3. Core Engineering Workflows

### A. Mobile App (`mobile/` — Flutter + Native Android Kotlin)
1. **Event-Driven Capture**: Implement Android `NotificationListenerService` in Kotlin -> filter by dynamic bank whitelist -> push to durable `WorkManager` queue -> compute `SHA-256(normalized_msg + 120s_bucket)` deduplication -> reconcile internal transfers across user's own accounts.
2. **Zero-PII Storage Split**:
   - Store transactions in `SQLCipher` (AES-256 key wrapped by Android Keystore).
   - Store ONLY `{tx_uuid, embedding[384]}` in `ObjectBox` HNSW (never store merchant names, amounts, or raw text in ObjectBox).
3. **Obsidian Liquid-Glass UI**:
   - Load `assets/backgrounds/bg_liquid_glass_dark.jpg` with `cover: 1.45x`, anchor `(0.22, 0.85)`, `uDim: 1.32`.
   - Use **Phosphor Icons** (`phosphor_flutter`), `Hanken Grotesk` + `Inter` + `JetBrains Mono`, `FontFeature.tabularFigures()`, and VND formatting (`18.450.000 ₫`).
   - Implement **Tier A** (Impeller Fragment Shader + `max(ed, 1e-4)` anti-NaN guard + gyroscope 3D tilt) and **Tier B** (`BackdropFilter` fallback for 4 GB RAM / Helio G99 devices).
   - Enforce all Section 10 motion curves (`480ms easeOutQuart` balance counter, `360ms` sliding dock capsule, `380ms` 3D vault card switch, `200ms` glass press ripple, OCR scan beam, Voice 9-bar waveform, Reduce Motion support).

### B. On-Device AI Pipeline (`ai-pipeline/` — ROCm GPU -> ONNX / GGUF)
1. **Dataset (`EdgeFin-VN-FinNotif`)**: 10,000+ anonymized Vietnamese bank/e-wallet/SMS notifications across 12+ banks + strict unseen-bank holdout split. Never commit real personal account numbers or PII.
2. **Module 1 (Two-Stage IE)**:
   - Train & export Stage 1 Gatekeeper to `INT8 ONNX` (`< 15 ms`, `F1 >= 97%`).
   - Fine-tune `Qwen2.5-0.5B` / `Qwen3-0.6B` with LoRA/QLoRA on RX 6700 XT (BF16/FP16), convert & quantize via `llama.cpp` to `GGUF Q4_K_M`, validate strict JSON output with GBNF grammar; also export `PhoBERT`/`XLM-R INT8` fallback for Tier B.
3. **Module 2 (Offline Hybrid RAG)**: Export `multilingual-e5-small` to `INT8 ONNX`; route numeric aggregation strictly through deterministic SQLite/SQLCipher SQL (never let SLM guess sums); verify 100% operation in Airplane Mode.
4. **Module 3 (Anomaly & Forecast)**: Export Isolation Forest & LightGBM models to `ONNX` via `skl2onnx` / `onnxmltools`; benchmark `F1 >= 85%` and `MAPE <= 12%`.
5. **Module 4 (Multimodal Cash)**: Route `Google ML Kit` OCR & `sherpa-onnx` (`zipformer-vi`) transcripts directly into Module 1.

### C. Backend & Web Admin MLOps (`backend/` + `web-admin/`)
1. **FastAPI + PostgreSQL 17**: Auth (`Email + Password` + optional 6-digit PIN), Zero-Knowledge encrypted blob sync (server validates auth & stores opaque AES-256-GCM ciphertext only), versioned OTA model registry (`SHA-256`, Tier A/B targeting), and dynamic bank notification whitelist/schema registry.
2. **Web Admin (`React + TypeScript + Tailwind`)**: Apply `Obsidian Liquid-Glass` tokens (`tokens.css`), Phosphor icons, zero emojis, and verify every UI change via live browser screenshots.
3. **Core MCP / Plugin Stack (`Context7` + `GitHub` + `Uberdesigner`)**:
   - **Context7 (`context7`)**: Pull live version-specific API docs for Flutter Impeller, Riverpod, FastAPI, SQLAlchemy 2.0, ObjectBox HNSW, `llama.cpp`, ONNX Runtime, and `sherpa-onnx` before coding.
   - **GitHub (`github`)**: Review 3-member PRs, manage Phase issues, and inspect GitHub Actions CI logs directly.
   - **Uberdesigner (`uberdesigner`)**: Leverage `browse_library`, `get_template`, `text_animation`, `image_effect`, `ui_morph`, and `brand_kit` for Liquid-Glass shaders, Porcelain Light surfaces (`paper-widgets`), Glass Frost Splash (`lucid` + `focus-reveal`), Web Admin MLOps components, and defense prototypes. Always clamp `pow(base, exp)` with `max(base, 1e-4)` in GLSL/Impeller shaders.

## 4. Verification & Git Hygiene Checklist
- Run unit tests (`pytest` / `flutter test`) and linters (`ruff` / `dart analyze`).
- For any UI change, capture and inspect rendered screenshots across all 4 tabs and modal sheets (confirm zero `NaN` glass artifacts, zero clipping, crisp Vietnamese diacritics).
- Run `graphify update .` after code changes.
- Verify 0 symlinks and 0 leaked secrets/PII before committing and pushing to `origin main`.
