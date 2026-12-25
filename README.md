# <img src="assets/icons/layers.svg" width="28" height="28" alt="EdgeFin" /> EdgeFin: Privacy-First Personal Expense Management via On-Device AI and Event-Driven Notification Parsing

> **Vietnamese Title**: EdgeFin: Hệ thống quản lý chi tiêu cá nhân ưu tiên quyền riêng tư, ứng dụng AI trên thiết bị để phân tích thông báo theo sự kiện  
> **Abbreviation**: `EdgeFin`  
> **Institution**: FPT University — Quy Nhon Campus (`Software Engineering`)  
> **Program**: Capstone Project (Khóa luận Tốt nghiệp — KLTN), Semester **Spring 2027**  
> **Repository**: [https://github.com/Phamtin147/EdgeFin](https://github.com/Phamtin147/EdgeFin)

---

## <img src="assets/icons/badge.svg" width="20" height="20" alt="team" /> Capstone Team (03 Members — Software Engineering)

| No. | Full Name | Student ID | Email | Role | Assigned Tasks |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | **Phạm Trung Tín** | `QE190087` | `huhume147@gmail.com` | **Team Leader** | *TBD* |
| 2 | **Phạm Huỳnh Sum** | `QE190117` | `sumhoathanh@gmail.com` | **Member** | *TBD* |
| 3 | **Lê Kiên Cường** | `HE191111` | `cuongttgl1975@gmail.com` | **Member** | *TBD* |

---

## <img src="assets/icons/magnifying-glass.svg" width="20" height="20" alt="problem" /> Problem Statement

Personal expense tracking apps in Vietnam suffer from four structural bottlenecks:

1. **Manual Entry Drop-Off**: Users quickly abandon budgeting apps when forced to type every coffee, meal, and QR transfer manually.
2. **Restricted Open Banking & Privacy Risks**: Official Open Banking APIs in Vietnam are inaccessible to individual developers, while third-party cloud credential scraping or uploading raw bank SMS/notifications to external LLM APIs exposes sensitive financial identities, balances, and behavior.
3. **Battery Drain & Missed Transactions**: Naive 24/7 background polling drains mobile batteries, and aggressive Android OEM power managers delay or batch banking notifications, causing missed or duplicated entries.
4. **Fragility of Rule-Based / Regex Parsers**: Hardcoded regex rules break whenever Vietnamese banks or e-wallets alter notification templates, cannot distinguish promotional alerts from true debit/credit events reliably, and fail to semantically categorize noisy, diacritic-free transfer memos (e.g., `CK tien nha T12`, `TT QR HIGHLANDS`, `tra tien an trua`).

---

## <img src="assets/icons/lightning-bolt.svg" width="20" height="20" alt="ai-pillars" /> Core On-Device AI & Engineering Pillars

EdgeFin combines **Event-Driven Native Mobile Systems** with **four verifiable, privacy-preserving On-Device AI modules** executed locally on the user's smartphone (capable of operating 100% offline, even in Airplane Mode):

### 1. Two-Stage On-Device Vietnamese Financial IE & Auto-Categorization
- **Stage 1 — Fast Transaction Gatekeeper**: A lightweight quantized encoder (`ONNX Runtime` / `LiteRT`, < 15 ms latency) classifies raw notifications into `FINANCIAL_TX` vs. `OTP / PROMO / SYSTEM_NOISE`.
- **Stage 2 — Structured Extractor & Semantic Categorizer**: A LoRA/QLoRA fine-tuned compact SLM (`Qwen2.5-0.5B-Instruct` / `Qwen3-0.6B` quantized to `GGUF Q4_K_M` via `llama.cpp`) benchmarked against a distilled `PhoBERT / XLM-R` multitask NER+Classifier baseline (used as an adaptive low-RAM fallback tier). Extracts strict JSON (`amount`, `direction`, `balance_after`, `merchant_normalized`, `category`, `is_internal_transfer`, `confidence`).
- **On-Device Human-in-the-Loop Active Learning**: User corrections to categories or merchants are immediately embedded into the local Vector DB so future similar memos auto-correct via few-shot nearest-neighbor retrieval with zero cloud retraining.

### 2. Embedded Local Vector Database & Hybrid Offline Financial RAG Assistant
- **Local Encrypted Vector Store (Zero-PII Split Architecture)**: Quantized multilingual/Vietnamese embeddings (`multilingual-e5-small` INT8 ONNX, 384-dim) indexed in **`ObjectBox` HNSW** (storing only `{tx_uuid, embedding}` with 0 bytes of PII), paired with **`SQLCipher` (AES-256)** protected by Android Keystore for 100% of sensitive transaction data.
- **Hybrid SQL + Vector RAG (Zero Arithmetic Hallucination)**: Combines deterministic local SQL aggregation (exact sums, date ranges, averages) with HNSW semantic search (e.g., matching `"cà phê"` to `Highlands`, `Phuc Long`, `Katinat`, `"cf sang"`) and on-device SLM natural Vietnamese Q&A synthesis.

### 3. Real-Time Spending Anomaly Detection & Cash-Flow Forecasting
- **Behavioral Anomaly Detection**: On-device **Isolation Forest** + rolling category/merchant **Modified Z-Score** detects sudden overspending spikes, unexpected recurring charges, and suspected duplicate bank debits in real time.
- **Cash-Flow & Budget Burn-Rate Forecasting**: Lightweight time-series forecasting (**LightGBM / Seasonal Exponential Smoothing** exported to ONNX/local runtime) predicts end-of-month balance, days-to-budget-depletion, and upcoming recurring bill pressure.

### 4. Multimodal Hybrid Input AI (Receipt OCR & Vietnamese Voice-to-Expense)
- **On-Device Receipt OCR + Structured Parsing**: Captures cash receipts (supermarkets, cafes, convenience stores) via local OCR (`Google ML Kit` / `PaddleOCR-lite`) with layout-aware line grouping, routed into AI Module 1 to extract merchant, date, line items, and total.
- **Voice-to-Transaction Parsing**: Natural Vietnamese speech (*"Sáng nay ăn phở bò 45 nghìn tiền mặt"*) transcribed and parsed into structured cash transactions in one tap.

### 5. Zero-API Event-Driven Capture, E2E Encrypted Sync & MLOps OTA Portal
- **Zero-API Event-Driven Capture**: Native Android `NotificationListenerService` (Kotlin) + durable `WorkManager` local queue + timestamp reconciliation + SHA-256 deduplication window for delayed/OS-throttled alerts across multiple personal bank accounts and e-wallets (with automatic internal-transfer detection between the user's own accounts).
- **Zero-Knowledge Account Backup & Multi-Device Sync**: Offline-first by default; optional cross-device sync via standard user account (`Email + Password` + optional `6-digit Backup PIN`) with client-side `Argon2id` dual-branch key derivation and `AES-256-GCM` encryption (no raw hashes or manual backup files for users to manage; server stores ciphertext only).
- **Web Admin & MLOps Portal**: Model Registry for versioned quantized artifacts (`ONNX / GGUF`), SHA-256 checksum verification, device-tier OTA delivery, bank notification whitelist/fallback schema registry, and anonymized benchmark analytics.

---

## <img src="assets/icons/cube.svg" width="20" height="20" alt="architecture" /> System & AI Pipeline Architecture

```mermaid
flowchart TD
    subgraph Sources["Input Sources (Zero Banking API)"]
        S1["Bank / E-Wallet / SMS Notifications"]
        S2["Camera Receipt Image (Cash)"]
        S3["Vietnamese Voice / Quick Manual"]
    end

    subgraph EdgeCapture["Native OS Event & Multimodal Layer"]
        C1["Android NotificationListenerService (Kotlin)"]
        C2["Durable Local Queue + Deduplication"]
        C3["On-Device OCR & Speech-to-Text"]
    end

    subgraph OnDeviceAI["On-Device AI Engine (100% Privacy-First)"]
        A1["AI Module 1A: Gatekeeper Classifier (INT8 ONNX)"]
        A2["AI Module 1B: Fine-Tuned SLM / NER Extractor (Q4_K_M / INT8)"]
        A3["Active Learning Vector Correction Memory"]
        A4["AI Module 2: Hybrid SQL + HNSW Vector RAG Assistant"]
        A5["AI Module 3: Isolation Forest Anomaly & Cash-Flow Forecast"]
    end

    subgraph LocalData["Encrypted On-Device Storage (Zero-PII Split)"]
        D1["SQLCipher Structured Ledger (AES-256 + Keystore)"]
        D2["ObjectBox HNSW Vector Index (UUID + Float32 Only)"]
    end

    subgraph CloudMLOps["Minimal E2E Sync & Web Admin MLOps"]
        B1["FastAPI + PostgreSQL 17 (Docker)"]
        B2["Account Auth & Client-Side AES-256-GCM Zero-Knowledge Sync"]
        B3["React/TS Web Admin: OTA Model & Bank Schema Registry"]
    end

    S1 --> C1 --> C2 --> A1
    S2 --> C3 --> A2
    S3 --> C3
    A1 -->|"Financial Event"| A2
    A1 -->|"OTP / Promo Noise"| DROP["Discard Locally"]
    A2 <--> A3
    A2 --> D1
    A2 --> D2
    D1 --> A4
    D2 --> A4
    D1 --> A5
    D1 <-->|"Zero-Knowledge Ciphertext"| B2
    B2 <--> B1
    B3 -->|"Signed OTA Model Updates (SHA-256)"| OnDeviceAI
```

---

## <img src="assets/icons/check-circled.svg" width="20" height="20" alt="kpis" /> Quantifiable AI & System Evaluation Targets

| Evaluation Dimension | Metric | Target Benchmark | Verification Method |
| :--- | :--- | :--- | :--- |
| **AI Module 1A (Gatekeeper)** | Transaction vs. Noise F1-Score | `>= 97.0%` | Stratified holdout across 12+ VN banks/e-wallets |
| **AI Module 1B (IE Extraction)** | Amount & Direction Exact Match | `>= 98.0%` | Test set including unseen bank template holdout |
| **AI Module 1B (Categorization)** | 12-Category Macro-F1 (Zero-Shot / Fine-Tuned) | `>= 88.0%` (`>= 93%` after active learning) | Anonymized VN transfer memo benchmark |
| **AI Module 2 (Hybrid Offline RAG)** | Numerical Query Exactness / Groundedness | `>= 95.0%` SQL exact / `>= 90.0%` grounded | 200-query Vietnamese personal finance QA test suite |
| **AI Module 3 (Anomaly & Forecast)** | Anomaly F1 / 30-Day Forecast MAPE | Anomaly F1 `>= 85%` / MAPE `<= 12%` | Synthetic anomaly injection + rolling temporal split |
| **AI Module 4 (Receipt OCR)** | Total Amount Extraction Accuracy | `>= 92.0%` | 300 real Vietnamese retail & F&B receipts |
| **Edge Runtime Performance** | End-to-End Parsing Latency & RAM | `<= 500 ms` (Tier B) / `<= 1.2 s` (Tier A), `< 650 MB` RAM | Android Profiler on mid-range Snapdragon device |
| **Privacy & Energy Discipline** | Raw PII Cloud Leakage / Daily Battery | `0 bytes` raw text sent / `< 1.5%` battery per 24h | MitM network traffic audit + Android Battery Historian |

---

## <img src="assets/icons/code.svg" width="20" height="20" alt="tech-stack" /> Technology Stack

| Layer | Technologies & Tools |
| :--- | :--- |
| **Mobile & Native OS Layer** | Flutter (Dart), Native Android Kotlin (`NotificationListenerService`, `WorkManager`), Material 3 |
| **AI Training & Quantization** | Python, PyTorch, Hugging Face Transformers, PEFT (LoRA/QLoRA), `llama.cpp` (GGUF Q4_K_M), ONNX Runtime / LiteRT quantization, scikit-learn / LightGBM |
| **On-Device AI Runtime** | `ONNX Runtime Mobile`, `llama.cpp` FFI (NDK r27+, 16 KB page size), `Google ML Kit` / `PaddleOCR-lite`, `sherpa_onnx` (`zipformer-vi`), `multilingual-e5-small` INT8 |
| **Local Encrypted & Vector DB** | Zero-PII Split: `SQLCipher` (AES-256 encrypted SQLite + Android Keystore) + `ObjectBox` HNSW Vector Index (`UUID + Float32[384]` only) |
| **Backend & Web Admin (MLOps)** | FastAPI (Python 3.12+), PostgreSQL 17, SQLAlchemy 2.0, Alembic, Docker, React + TypeScript + Vite + Tailwind CSS, GitHub Actions CI/CD |

---

## <img src="assets/icons/file-text.svg" width="20" height="20" alt="docs" /> Project Documentation

- [IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) — Detailed step-by-step Master Implementation Plan (`WS-01` → `WS-10`, unassigned) with verified 2026 on-device AI/Android architecture, monorepo layout, contracts, and verification checklist.
- [DESIGN.md](docs/DESIGN.md) — Master UI/UX Design System (**Titanium Noir: Celestial Vault** — High-Contrast Dark & Seraphic Porcelain Light, Frosted Glass, *Wealth Steps* background philosophy, Logo & Money Lover-inspired UX flow) + [Interactive HTML Prototype](docs/prototype/edgefin_ui_prototype.html).
- [SEP490_Capstone_Project_Register_EdgeFin.docx](docs/SEP490_Capstone_Project_Register_EdgeFin.docx) — Official FPT University SEP490 Capstone Project Register form (filled with 2 mentors, 3 SE members, 04 On-Device AI modules, and 14-week Spring 2027 schedule).
- [CAPSTONE_PROPOSAL_INSIDEUNI.md](docs/CAPSTONE_PROPOSAL_INSIDEUNI.md) — Official upgraded proposal ready for `insideuni.fpt.edu.vn` submission, 10 project tags, and defense Q&A brief.
- [AI_TECHNICAL_SPECIFICATION.md](docs/AI_TECHNICAL_SPECIFICATION.md) — Detailed technical blueprint for all 4 On-Device AI modules, Vietnamese financial dataset design, adaptive device-tier fallback, benchmarking, and privacy threat model.
- [TEAM_WORKLOAD_AND_ROADMAP.md](docs/TEAM_WORKLOAD_AND_ROADMAP.md) — 03-member SE responsibility matrix and 14-week Spring 2027 schedule aligned to FPT Review 1, 2, 3, and Final Defense.
- [EMAIL_REPLY_FUQN_SPRING2027.md](docs/EMAIL_REPLY_FUQN_SPRING2027.md) — Strategy analysis and ready-to-send Vietnamese reply email to FUQN Academic Affairs (`daotao.fuqn@fe.edu.vn`) before the 16/12/2026 deadline.
- [insideuni_topic_v1_2026-12-10.jpg](docs/archive/insideuni_topic_v1_2026-12-10.jpg) — Archived Ver 1 registration snapshot on `insideuni.fpt.edu.vn` (10/12/2026).

---

## <img src="assets/icons/bookmark.svg" width="20" height="20" alt="license" /> License

Distributed under the MIT License. See [LICENSE](LICENSE) for full details.
