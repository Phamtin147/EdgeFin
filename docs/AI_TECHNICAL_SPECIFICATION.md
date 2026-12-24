# EdgeFin — On-Device AI Technical Specification

> **Document Scope**: Detailed machine learning, NLP, vector retrieval, time-series forecasting, multimodal OCR/ASR, benchmarking, and privacy engineering specification for the **EdgeFin** Capstone Project (Spring 2027, FPT University — Quy Nhon Campus).

---

## 1. End-to-End On-Device AI Pipeline Overview

EdgeFin's core thesis is that **high-accuracy personal financial intelligence does not require sacrificing user privacy to cloud LLM providers or bank API aggregators**. All four AI modules execute locally on the user's smartphone with strict memory, latency, and privacy budgets.

```mermaid
sequenceDiagram
    participant OS as Android NotificationListener
    participant Q as Durable Queue & Dedup
    participant G as AI-1A Gatekeeper (INT8)
    participant E as AI-1B Extractor (Q4_K_M / INT8)
    participant V as Local Vector DB (HNSW)
    participant DB as SQLCipher Ledger
    participant M as AI-3 Anomaly & Forecast

    OS->>Q: Push notification event (pkg, title, text, timestamp)
    Q->>Q: Compute SHA-256 fingerprint + 120s dedup window
    Q->>G: Send normalized text payload
    alt Non-Financial (OTP / Promo / System)
        G-->>Q: Label = NOISE (discard locally, <15 ms)
    else Financial Transaction Event
        G->>E: Route financial payload
        E->>V: Query top-3 similar user-corrected memos (Active Learning)
        V-->>E: Return few-shot local examples
        E->>E: Extract strict JSON (amount, direction, merchant, category, confidence)
        E->>DB: Persist encrypted structured transaction
        E->>V: Index transaction semantic embedding
        DB->>M: Trigger incremental anomaly & burn-rate check
        M-->>DB: Flag anomaly or proactive budget alert if threshold exceeded
    end
```

---

## 2. Dataset Engineering & Privacy Protocol (`EdgeFin-VN-FinNotif`)

A major technical contribution of EdgeFin is curating a structured, clean, anonymized Vietnamese financial notification benchmark (`EdgeFin-VN-FinNotif`) covering **12+ major banks and e-wallets**:

- **Supported Institution Families**: Vietcombank (VCB), Techcombank (TCB), MB Bank, BIDV, VietinBank, ACB, TPBank, VPBank, Sacombank, MoMo, ZaloPay, ShopeePay, plus telco SMS banking formats.
- **Target Dataset Scale**: **10,000 – 15,000 labeled records**, split rigorously:
  - **70% Train** (stratified across banks, categories, and noise classes)
  - **15% Validation** (hyperparameter & threshold tuning)
  - **10% In-Domain Test** (known bank families, unseen transfer descriptions)
  - **5% Unseen-Bank Holdout Test** (2 banks completely excluded from training templates to prove AI generalization over Regex)
- **Strict Zero-PII Anonymization Pipeline**:
  - Regex & NER pre-scrubber masks personal bank account numbers (`<ACCT_XXXX>`), phone numbers (`<PHONE>`), personal full names (`<PERSON>`), and real transaction reference hashes (`<REF_ID>`) prior to dataset storage.
- **Label Schema (Strict JSON Target)**:

```json
{
  "is_financial": true,
  "direction": "DEBIT",
  "amount_vnd": 65000,
  "balance_after_vnd": 4235000,
  "institution": "Vietcombank",
  "merchant_normalized": "Highlands Coffee",
  "category": "Food & Beverage",
  "is_internal_transfer": false,
  "confidence": 0.96
}
```

- **Standardized 12-Category Taxonomy**: `Food & Beverage`, `Groceries`, `Transport & Fuel`, `Housing & Utilities`, `Shopping`, `Entertainment`, `Health & Medical`, `Education`, `Subscriptions & Digital`, `Gifts & Social`, `Income / Salary`, `Internal Transfer / Other`.

---

## 3. Detailed Specification of the 4 AI Modules

### AI Module 1 — Two-Stage On-Device Vietnamese Financial IE & Categorization

| Component | Model Candidates & Architecture | Quantization & Runtime | Target Latency / Size |
| :--- | :--- | :--- | :--- |
| **Stage 1: Gatekeeper** | Distilled Multilingual Encoder (`MiniLM` / `PhoBERT-mini` / `Distil-XLM-R`) binary classifier | `INT8` Dynamic/Static Quantization (`ONNX Runtime Mobile`) | `<= 15 ms` / `<= 35 MB` |
| **Stage 2 (Tier A — High-RAM >= 6 GB)** | Fine-tuned Compact SLM (`Qwen2.5-0.5B-Instruct` or `Qwen3-0.6B`) trained with LoRA/QLoRA + GBNF JSON grammar constraint | `GGUF Q4_K_M` (`llama.cpp` mobile FFI) | `<= 1.2 s` / `~380–450 MB` |
| **Stage 2 (Tier B — Low-RAM < 6 GB)** | Fine-tuned Multitask Token-NER + Sequence Classifier (`PhoBERT-base` / `XLM-R-base` distilled) | `INT8 ONNX` (`ONNX Runtime Mobile`) | `<= 450 ms` / `<= 85 MB` |
| **Active Learning Memory** | On-device kNN lookup over user-corrected memo embeddings (cosine similarity `>= 0.85`) | Embedded `ObjectBox` HNSW (`UUID + Float32` only) | `<= 10 ms` / `< 5 MB` |

- **Scientific Baseline Comparison**: We explicitly benchmark **Regex-Only Baseline** vs. **Distilled Encoder (Tier B)** vs. **Fine-Tuned SLM (Tier A)** vs. **Active-Learning Enhanced Pipeline** on both In-Domain and Unseen-Bank Holdout sets.

### AI Module 2 — Embedded Local Vector Database & Hybrid Offline Financial RAG

Pure vector RAG notoriously fails at numerical queries over financial ledgers (*"Tổng tiền ăn uống tháng 11 là bao nhiêu?"*). EdgeFin solves this via a **Hybrid Structured-SQL + Semantic-Vector RAG architecture**:

1. **Query Intent & Slot Router**: Lightweight classifier / SLM tool-caller extracts intent (`AGGREGATE_SUM`, `COMPARE_PERIOD`, `LIST_SEMANTIC`, `TOP_MERCHANTS`, `BUDGET_ADVICE`) and temporal bounds (`this_month`, `last_7_days`, explicit dates).
2. **Semantic Candidate Expansion (Vector DB)**: User concept phrases (e.g., `"cà phê"`, `"đi lại"`, `"mua sắm online"`) are embedded via quantized `multilingual-e5-small` (`INT8 ONNX`, 384-dim) and matched against transaction embeddings in `ObjectBox` HNSW (`UUID + Float32[384]`, 0 bytes PII).
3. **Deterministic SQL Aggregation**: Exact sums, counts, percentages, and period deltas are executed directly on `SQLCipher` over the matched transaction IDs — guaranteeing **100% arithmetic fidelity**.
4. **Grounded Local Synthesis**: Compact SLM (or structured template composer in Tier B) formats the exact SQL facts and top retrieved transactions into concise, natural Vietnamese insights — **zero external API calls, works fully in Airplane Mode**.

### AI Module 3 — Real-Time Spending Anomaly Detection & Cash-Flow Forecasting

- **Anomaly Detection Engine (Dual-Layer)**:
  - *Layer 1 — Statistical Behavioral Baseline*: Rolling 60-day per-category median & MAD (**Modified Z-Score** `|M_i| > 3.5`) plus duplicate-charge detector (same merchant + same amount within 10 minutes).
  - *Layer 2 — Multivariate ML Detector*: Lightweight **Isolation Forest** exported via `ONNX` using 8 engineered features (`log_amount`, `category_zscore`, `hour_of_day`, `day_of_week`, `days_since_last_merchant_tx`, `ratio_to_monthly_budget`, `is_weekend`, `rolling_7d_velocity`).
  - *Cold-Start Strategy*: During the first 14 days of a new user, falls back gracefully to deterministic threshold & duplicate-charge rules before enabling personalized Isolation Forest scoring.
- **Cash-Flow & Budget Burn-Rate Forecasting**:
  - Aggregates daily net outflow series + detected recurring obligations (rent, internet, subscriptions).
  - Applies **Seasonal Exponential Smoothing (Holt-Winters)** and/or lightweight **LightGBM** regressor (`ONNX`) to forecast end-of-month total spending, remaining safe daily allowance, and predicted budget overshoot date with confidence bands.

### AI Module 4 — Multimodal Hybrid Input AI (Cash Transactions)

- **Receipt OCR Pipeline**:
  - Image preprocessing (auto-crop, perspective/contrast enhancement) -> On-device OCR (`Google ML Kit Text Recognition` / `PaddleOCR-lite` Vietnamese model) -> Bounding-box horizontal line reconstruction -> Routed into **AI Module 1** extractor to output `merchant`, `date`, `line_items`, and `total_vnd`.
- **Vietnamese Voice-to-Expense Pipeline**:
  - On-device offline streaming Vietnamese ASR (`sherpa_onnx` with `sherpa-onnx-zipformer-vi`, optional Android `SpeechRecognizer` fallback) -> Text routed to **AI Module 1** to extract `amount`, `category`, `wallet=Cash`, and `note` from casual Vietnamese speech (*"Trưa nay mua cơm tấm 35k với trà đá 5k"*).

---

## 4. Adaptive Device-Tier & OTA MLOps Governance

| Device Profile | RAM Budget | Deployed AI Bundle | Delivery Mechanism |
| :--- | :--- | :--- | :--- |
| **Tier A (Mid-High Android)** | `>= 6 GB RAM` | Gatekeeper INT8 + Fine-Tuned SLM (`Q4_K_M`) + Multilingual Embedding INT8 + Anomaly/Forecast ONNX | On-demand Wi-Fi download via Web Admin Model Registry (SHA-256 verified) |
| **Tier B (Entry / Low-RAM Android)** | `< 6 GB RAM` | Gatekeeper INT8 + Distilled Multitask Encoder (`INT8`) + Multilingual Embedding INT8 + Anomaly/Forecast ONNX | Compact default bundle (`< 140 MB` total), zero OOM crashes |

- **OTA Integrity & Rollback**: Every model artifact in the Web Admin Portal carries semantic version metadata (`model_id`, `version`, `tier`, `sha256`, `min_app_version`, `eval_f1_score`). The mobile client verifies checksums before hot-swapping and automatically rolls back if inference sanity tests fail.

---

## 5. Privacy-by-Design & Security Threat Model

1. **Zero Raw Notification Exfiltration**: Raw banking notifications, SMS bodies, and OCR receipt texts NEVER leave the user's device. Verified via MitM proxy inspection during QA testing.
2. **Encrypted Data at Rest (Zero-PII Split Architecture)**: 100% of structured transaction tables and raw text reside inside `SQLCipher` (`AES-256`) protected by keys stored in Android Keystore / hardware-backed TEE; the companion `ObjectBox` HNSW index stores only `{tx_uuid, embedding[384]}` (0 bytes of PII).
3. **Zero-Knowledge Account Backup & Multi-Device Sync**: App operates 100% offline by default without requiring login. When users enable multi-device backup/restore via their account (`Email + Password` + optional `6-digit Backup PIN`), client-side `Argon2id` dual-branch key derivation isolates the authentication hash from the local encryption key, encrypting records with `AES-256-GCM` before upload so PostgreSQL stores opaque ciphertext blobs only (no raw hashes or manual backup files for users to manage).
