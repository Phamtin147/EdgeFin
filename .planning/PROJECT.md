# EdgeFin

## What This Is

**EdgeFin: Privacy-First Personal Expense Management via On-Device AI and Event-Driven Notification Parsing**  
*(EdgeFin: Hệ thống quản lý chi tiêu cá nhân ưu tiên quyền riêng tư, ứng dụng AI trên thiết bị để phân tích thông báo theo sự kiện)*

FPT University Quy Nhon Capstone Project (`SEP490`, Spring 2027, Specialty: `IS`) built by 3 SE members (Phạm Trung Tín `QE190087`, Phạm Huỳnh Sum `QE190117`, Lê Kiên Cường `HE191111`) under supervisors Lê Văn Khang (`Mr. Khang`) and Nguyễn Đăng Khoa (`Mr. Khoa`).

## Core Value

Zero-friction, 100% offline-capable personal expense tracking across multiple Vietnamese bank accounts, e-wallets, and cash—extracting, categorizing, analyzing, and answering questions about financial transactions entirely on-device with **0 bytes of raw financial text leaked externally**.

## Requirements

### Validated

- ✓ **Architecture & Proposal** — Finalized pure multi-account personal finance scope, 4 On-Device AI modules, measurable KPIs, and SEP490 registration (`docs/CAPSTONE_PROPOSAL_INSIDEUNI.md`, `docs/SEP490_Capstone_Project_Register_EdgeFin.docx`).
- ✓ **Design System & Brand Pack** — Finalized `Obsidian Dark` & `Porcelain Light` Liquid-Glass design tokens, WebGL/Impeller shader spec with `max(ed, 1e-4)` anti-NaN guard, 12 animations, V5 logo (Dark/Light SVG + PNG), and 25 official Phosphor icons (`docs/DESIGN.md`, `assets/`).
- ✓ **Cross-Platform Dev & GPU Toolchain** — Standard local setup using Python 3.12 (`.venv` with PyTorch CUDA/ROCm/CPU), `llama.cpp`, Flutter 3.x, Android SDK 36 + NDK r27, Node.js + `pnpm`, and PostgreSQL 17 (Docker or local).

### Active

See `.planning/REQUIREMENTS.md` for all v1.0 requirements (`CAP-01..04`, `AI1-01..04`, `AI2-01..03`, `AI3-01..03`, `AI4-01..02`, `SEC-01..04`, `UI-01..04`, `OPS-01..03`, `QA-01..03`).

### Out of Scope

- **Shared group wallets / couple budgets / group bill splitting** — Strictly pure multi-account personal finance.
- **Direct Open Banking API scraping or cloud LLM forwarding of raw financial messages** — Violates Privacy-First principle.
- **iOS release** — Android-only (`NotificationListenerService` is Android-native).

## Context

- **Canonical Docs**: `docs/DESIGN.md`, `docs/KNOWLEDGE_BASE.md`, `docs/AI_TECHNICAL_SPECIFICATION.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/TEAM_WORKLOAD_AND_ROADMAP.md`.
- **Hardware Target Tiers**:
  - **Tier A (`>= 6 GB RAM`)**: `Qwen2.5-0.5B` / `Qwen3-0.6B` (`GGUF Q4_K_M` + GBNF JSON via `llama.cpp` NDK) + Flutter Impeller Fragment Shader.
  - **Tier B (`4 GB RAM`, e.g. Helio G99)**: Distilled `PhoBERT`/`XLM-R INT8 ONNX` fallback + `BackdropFilter` UI fallback.

## Constraints

- **Privacy**: 0 bytes of raw bank/SMS financial text sent to cloud; `ObjectBox HNSW` stores `{tx_uuid, embedding[384]}` only (0B PII).
- **Storage & Security**: `SQLCipher AES-256` with `Android Keystore` TEE key wrapping; optional sync uses client-side `Argon2id` dual-branch + `AES-256-GCM` ciphertext only.
- **UI Craft**: Strictly Phosphor Icons, zero emojis, tabular-nums VND formatting, anti-NaN `max(base, 1e-4)` in all shaders.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Pure multi-account personal finance (no group wallets) | Focused capstone scope aligned with bank notification parsing & privacy | ✓ Locked |
| Two-stage On-Device AI (Gatekeeper INT8 -> SLM GGUF+GBNF / Tier B ONNX) | Cuts battery/CPU by >80% and supports 4 GB RAM devices without OOM | ✓ Locked |
| Hybrid RAG (Deterministic SQLCipher SQL + ObjectBox HNSW 0B PII) | Zero arithmetic hallucination while keeping semantic search offline | ✓ Locked |
| Obsidian Dark & Porcelain Light Liquid-Glass + V5 Logo | Distinctive Apple-tier FinTech aesthetic verified via live WebGL prototype | ✓ Locked |
| Optional Zero-Knowledge Cloud Backup (Email/Pass + PIN, Argon2id + AES-256-GCM) | Enables phone migration without losing data while keeping server blind | ✓ Locked |

---
*Last updated: 2026-12-26 after official GSD initialization*
