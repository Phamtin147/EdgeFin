# EdgeFin — Master Step-by-Step Implementation Plan (Spring 2027)

> **Project**: `EdgeFin: Privacy-First Personal Expense Management via On-Device AI and Event-Driven Notification Parsing`  
> **Institution**: FPT University — Quy Nhon Campus (`Software Engineering`, 03 Members)  
> **Status**: Unassigned Master Technical Blueprint (`WS-01` → `WS-10`) — dùng làm khung kỹ thuật chuẩn để nhóm thống nhất phân chia task chi tiết sau.

---

## 1. Technical Research Synthesis (Verified Architecture Decisions)

Trước khi triển khai, các quyết định kỹ thuật rủi ro cao nhất của EdgeFin đã được kiểm chứng với hệ sinh thái Android 14–16 / Flutter / On-Device AI hiện hành:

| Hạng mục kỹ thuật | Rủi ro thực tế | Giải pháp tối ưu khuyến nghị cho EdgeFin |
| :--- | :--- | :--- |
| **Encrypted DB + Vector Search trên Flutter Android** | Ghép `SQLCipher` + `sqlite-vec` (custom C extension) vào cùng một bản build Android đòi hỏi tự biên dịch CMake/NDK amalgamation phức tạp, dễ gãy build khi nâng cấp Flutter/NDK. | **Kiến trúc tách lớp Zero-PII**: Dùng `SQLCipher` (`sqflite_sqlcipher` hoặc `drift` + `sqlcipher_flutter_libs`) lưu 100% dữ liệu giao dịch & văn bản nhạy cảm (AES-256); dùng **ObjectBox** (native HNSW `PropertyType.floatVector`) chỉ lưu `{tx_uuid, embedding[384]}` — tuyệt đối không lưu raw text/số tiền trong ObjectBox. Đạt tốc độ tìm kiếm `< 1 ms` mà không phải tự build CMake `sqlite-vec`. |
| **On-Device SLM (`llama.cpp` GGUF `Q4_K_M`)** | Model sub-1B (`Qwen2.5-0.5B` / `Qwen3-0.6B`) tiêu thụ ~350–450 MB RAM nhưng zero-shot JSON tiếng Việt chỉ đạt ~65–75% đúng cú pháp và dễ dịch key JSON sang tiếng Việt. Android 15+ cũng bắt buộc thư viện `.so` hỗ trợ **16 KB page size** (NDK r27+). | Bắt buộc dùng **LoRA/QLoRA fine-tuning** kết hợp **GBNF Grammar Constraint** trong `llama.cpp` (ép 100% đầu ra đúng JSON schema) + dùng plugin/FFI (`flutter_llama` / Dart FFI) build với Android NDK r27+ và cờ Vulkan GPU offload cho Tier A (`>= 6 GB RAM`). Tier B (`< 6 GB RAM`) dùng Distilled Encoder `INT8 ONNX` (`<= 85 MB`). |
| **Android 14 / 15 / 16 `NotificationListenerService`** | (1) App cài bằng file `.apk` (sideload khi demo) bị chặn bởi **Restricted Settings**. (2) Android 15/16 có thể ẩn nội dung thông báo nhạy cảm (OTP/banking). (3) OEM Xiaomi/Samsung kill service nền sau vài giờ. | (1) Thiết kế màn hình Onboarding hướng dẫn bật *"Allow restricted settings"* trong App Info. (2) Code Kotlin xử lý null-safe khi text bị ẩn + tích hợp **Notification Replay Simulator** trong Debug Mode để demo/test AI ổn định 100%. (3) Dùng `WorkManager` với `ExistingWorkPolicy` + kiểm tra `isIgnoringBatteryOptimizations` + hướng dẫn whitelist OEM. |
| **On-Device Vietnamese OCR & Speech-to-Text** | `whisper.cpp` nặng RAM và độ trễ cao cho nhập liệu giọng nói ngắn trên máy tầm trung; `PaddleOCR` phức tạp hơn ML Kit khi tích hợp Flutter. | **OCR**: Dùng `google_mlkit_text_recognition` (Latin script đọc tốt dấu tiếng Việt, 100% offline, tích hợp nhanh) + thuật toán gom dòng theo bounding box (`y-center` clustering); chỉ fallback sang `PaddleOCR-lite ONNX` nếu hóa đơn in nhiệt mờ. **Voice STT**: Dùng `sherpa_onnx` (`pub.dev`) với model `sherpa-onnx-zipformer-vi` hỗ trợ streaming tiếng Việt offline cực nhẹ. |

---

## 2. Key Architecture Choices (Finalized Before Coding)

- [x] **Product Scope**: **100% Pure Personal Multi-Account Expense Management** (theo dõi nhiều tài khoản ngân hàng, ví điện tử và tiền mặt cá nhân, tự khử trùng chuyển khoản nội bộ; **loại bỏ** tính năng ví nhóm/quỹ chung nhiều người dùng để giữ tuyệt đối trọng tâm *Personal* và *Privacy-First*).
- [x] **Backend Stack**: **FastAPI (Python 3.12+) + PostgreSQL 17 + SQLAlchemy 2.0 + Alembic + Docker** (đồng bộ ngôn ngữ Python với pipeline AI/MLOps).
- [x] **Local Vector DB**: **Zero-PII Split Architecture** — `SQLCipher` (Ledger AES-256 + Android Keystore) + `ObjectBox HNSW` (chỉ lưu `tx_uuid` + `Float32[384]`, 0 bytes PII).
- [x] **Zero-Knowledge Sync UX**: Chạy Offline mặc định không cần tài khoản; khi bật sao lưu/đổi máy dùng **Email + Password** (kèm tùy chọn **Mã PIN 6 số** giống Zalo/WhatsApp/Bitwarden) với `Argon2id` dual-branch key derivation + `AES-256-GCM` — người dùng không bao giờ phải giữ file thủ công hay ghi nhớ chuỗi hash.
- [ ] **Phân công Task**: Sau khi 2 GVHD chốt tên đề tài và đề cương, nhóm điền cột `Assigned Tasks` trong `README.md` và xác nhận phân bổ `WS-01` → `WS-10` trong [TEAM_WORKLOAD_AND_ROADMAP.md](TEAM_WORKLOAD_AND_ROADMAP.md).

---

## 3. Workstream Dependency Graph & Monorepo Structure

Toàn bộ khối lượng công việc được chia thành **10 Workstreams độc lập theo miền kỹ thuật** (chưa gán tên thành viên) để dễ chạy song song và dễ phân công:

```mermaid
flowchart TD
    WS01["WS-01: Monorepo, Contracts & Docs Freeze"]
    WS02["WS-02: Dataset EdgeFin-VN-FinNotif & PII Scrubber"]
    WS03["WS-03: AI Module 1 (Gatekeeper + SLM/NER + Active Learning)"]
    WS04["WS-04: Native Android OS Capture (NLS + WorkManager + Dedup)"]
    WS05["WS-05: Flutter Core App, UI/UX & SQLCipher/ObjectBox"]
    WS06["WS-06: AI Module 2 (Hybrid SQL + Vector Offline RAG)"]
    WS07["WS-07: AI Module 3 (Anomaly Detection & Cash-Flow Forecast)"]
    WS08["WS-08: AI Module 4 (Receipt OCR & Vietnamese Voice STT)"]
    WS09["WS-09: Backend Zero-Knowledge Sync, Bank Registry & Web Admin MLOps"]
    WS10["WS-10: Benchmarks, Privacy Audit, CI/CD & Defense Packaging"]

    WS01 --> WS02
    WS01 --> WS04
    WS01 --> WS05
    WS01 --> WS09

    WS02 --> WS03
    WS03 --> WS06
    WS03 --> WS08
    WS04 --> WS05
    WS05 --> WS06
    WS05 --> WS07
    WS05 --> WS08
    WS05 --> WS09

    WS06 --> WS10
    WS07 --> WS10
    WS08 --> WS10
    WS09 --> WS10
```

### Target Monorepo Structure

```text
EdgeFin/
├── README.md
├── docs/                       # SRS, SDD, API Contracts, JSON Schemas, Evaluation Reports
│   ├── contracts/              # Shared JSON schemas (transaction, ota_manifest, e2e_sync_envelope)
│   └── ...
├── ai-pipeline/                # Python (uv): dataset scrubber, training, quantization, ONNX/GGUF export, eval
│   ├── dataset/                # Raw (gitignored) & anonymized EdgeFin-VN-FinNotif splits
│   ├── module1_ie/             # Gatekeeper INT8 + LoRA Qwen2.5/Qwen3 GGUF + PhoBERT/XLM-R Tier B
│   ├── module2_rag/            # Embedding export (multilingual-e5-small INT8) + 200-query VN eval suite
│   ├── module3_ts/             # Isolation Forest ONNX + Holt-Winters / LightGBM forecast
│   └── benchmarks/             # Regex baseline vs Tier B vs Tier A ablation scripts
├── mobile/                     # Flutter (Dart) + Native Android Kotlin
│   ├── android/app/src/main/kotlin/.../
│   │   ├── notification/       # NotificationListenerService, WorkManager, SHA-256 Dedup
│   │   └── native_ai/          # NDK/FFI hooks
│   └── lib/
│       ├── core/               # Theme (Material 3), SQLCipher, ObjectBox, Crypto (AES-256-GCM/Argon2id)
│       ├── features/           # home, transactions, wallets, budgets_goals, ai_chat, ocr_voice, sync_settings
│       └── ai_engine/          # DeviceTierDetector, GatekeeperRunner, SlmRunner, RagEngine, AnomalyEngine
├── backend/                    # FastAPI + SQLAlchemy 2.0 + Alembic + PostgreSQL 17 + Docker
│   ├── app/api/                # auth, e2e_sync, bank_schemas, model_registry (OTA)
│   └── tests/
├── web-admin/                  # React + TypeScript + Vite + Tailwind CSS (MLOps Model Registry & Benchmarks)
└── .github/workflows/          # CI/CD: lint, unit test, Flutter build APK, Docker build
```

---

## 4. Detailed Step-by-Step Execution Plan (`WS-01` → `WS-10`)

### WS-01: Monorepo Setup, Shared Contracts & Spec Freeze
**Mục tiêu**: Khóa toàn bộ hợp đồng dữ liệu trước khi code để Mobile, AI và Backend ghép nối không xung đột.

- [ ] **Step 1.1 — Khởi tạo Monorepo & Git Workflow**: Tạo cấu trúc thư mục chuẩn (`ai-pipeline/`, `mobile/`, `backend/`, `web-admin/`, `docs/contracts/`), thiết lập `.gitignore` chặt chẽ (chặn `.gguf`, `.onnx`, raw bank logs, `.env`, keystores), quy ước branch (`main`, `dev`, `feat/*`, `fix/*`) và Conventional Commits.
- [ ] **Step 1.2 — Khóa JSON Contract dùng chung (`docs/contracts/`)**:
  - `raw_notification_event.schema.json`: `{event_id, package_name, title, body, posted_at_ms, received_at_ms, sha256_hash}`.
  - `parsed_transaction.schema.json`: `{is_financial, direction, amount_vnd, balance_after_vnd, institution, merchant_normalized, category, is_internal_transfer, confidence, model_version}`.
  - `ota_manifest.schema.json`: `{model_id, version, tier, format, file_size_bytes, sha256, min_app_version, eval_f1, download_url}`.
  - `e2e_sync_envelope.schema.json`: `{record_id, entity_type, updated_at_ms, logical_clock, nonce_b64, ciphertext_b64, auth_tag_b64, deleted}`.
- [ ] **Step 1.3 — Khóa Taxonomy 12 danh mục & Schema SQLCipher**: Chốt bảng `wallets`, `transactions`, `categories`, `budgets`, `savings_goals`, `recurring_rules`, `pending_notifications`, `active_learning_corrections`, `anomaly_alerts`, `sync_checkpoints`.
- [ ] **Step 1.4 — Chuẩn hóa tài liệu SRS & SDD**: Viết khung SRS (Use Cases, Functional/Non-Functional Requirements) và SDD (Sequence, ERD, Deployment Diagram) theo mẫu FPT Capstone.

**Definition of Done (DoD)**: Toàn bộ JSON Schema hợp lệ, ERD SQLCipher được chốt, repo build được skeleton cho cả 4 thư mục.

---

### WS-02: Dataset Engineering (`EdgeFin-VN-FinNotif`) & Zero-PII Pipeline
**Mục tiêu**: Xây dựng bộ dữ liệu 10.000–15.000 mẫu thông báo ngân hàng/ví điện tử Việt Nam sạch, ẩn danh tuyệt đối, có tập Unseen-Bank Holdout để chứng minh AI vượt trội Regex.

- [ ] **Step 2.1 — Xây dựng PII Anonymizer (`ai-pipeline/dataset/pii_scrubber.py`)**:
  - Viết bộ lọc Regex + Vietnamese NER ẩn danh số tài khoản (`<ACCT_XXXX>`), số thẻ, SĐT (`<PHONE>`), tên người (`<PERSON>`), mã giao dịch thật (`<REF_ID>`).
  - Viết unit test kiểm chứng **0% rò rỉ PII** trên 500 mẫu kiểm thử.
- [ ] **Step 2.2 — Thu thập Seed Templates từ 12+ tổ chức tài chính VN**:
  - Ngân hàng: VCB, TCB, MB Bank, BIDV, VietinBank, ACB, TPBank, VPBank, Sacombank.
  - Ví điện tử & SMS: MoMo, ZaloPay, ShopeePay, SMS Banking.
  - Bao phủ 4 nhóm: OTP, Quảng cáo khuyến mãi/hoàn tiền, Thông báo hệ thống/bảo trì, Biến động số dư thật (`DEBIT` / `CREDIT` / `Internal Transfer`).
- [ ] **Step 2.3 — Sinh dữ liệu có kiểm soát & Gán nhãn bán tự động (10.000–15.000 mẫu)**:
  - Sinh biến thể nội dung chuyển khoản thực tế không dấu, viết tắt, sai chính tả (`CK tien nha T12`, `TT QR HIGHLANDS`, `tra tien an trua`, `MOMO chuyen tien cafe`).
  - Áp dụng **Strict Split**: `70% Train` / `15% Val` / `10% In-Domain Test` / `5% Unseen-Bank Holdout` (tách riêng hoàn toàn 2 ngân hàng khỏi tập Train để chứng minh khả năng tổng quát hóa).
- [ ] **Step 2.4 — Xây dựng Regex-Only Baseline**:
  - Viết parser Regex truyền thống cho 10 ngân hàng trong tập Train, chạy chấm điểm trên cả In-Domain và Unseen-Bank Holdout làm mốc so sánh khoa học (Ablation Study).

**DoD**: Dataset đạt `>= 10.000` mẫu JSON hợp lệ theo schema, qua kiểm tra PII scrubber 100%, có báo cáo baseline của Regex.

---

### WS-03: AI Module 1 — Two-Stage Vietnamese Financial IE & Active Learning
**Mục tiêu**: Huấn luyện, lượng tử hóa và xuất model chạy thực tế trên Android cho cả Tier A và Tier B.

- [ ] **Step 3.1 — Stage 1: Fast Transaction Gatekeeper (`INT8 ONNX`)**:
  - Fine-tune encoder nhỏ (`paraphrase-multilingual-MiniLM-L12-v2` hoặc `PhoBERT-mini` / `Distil-XLM-R`) phân loại nhị phân `FINANCIAL_TX` vs `NOISE`.
  - Xuất ONNX và chạy Static/Dynamic `INT8` quantization. Mục tiêu: Size `<= 35 MB`, Latency `<= 15 ms`, F1 `>= 97.0%`.
- [ ] **Step 3.2 — Stage 2 (Tier A — RAM `>= 6 GB`): Fine-tuned SLM (`GGUF Q4_K_M`)**:
  - Fine-tune `Qwen2.5-0.5B-Instruct` và `Qwen3-0.6B` bằng LoRA/QLoRA trên `EdgeFin-VN-FinNotif`.
  - Merge LoRA weights → Convert sang `GGUF` → Quantize `Q4_K_M` bằng `llama.cpp`.
  - Viết file **GBNF Grammar (`transaction.gbnf`)** ép output 100% đúng JSON schema, không bao giờ lỗi cú pháp.
- [ ] **Step 3.3 — Stage 2 (Tier B — RAM `< 6 GB`): Distilled Multitask Encoder (`INT8 ONNX`)**:
  - Fine-tune `PhoBERT` / `XLM-R` distilled với 2 head song song: Token NER (trích xuất `amount`, `balance`, `merchant`) + Sequence Classifier (`direction`, `category`, `is_internal_transfer`).
  - Export & quantize `INT8 ONNX`. Mục tiêu: Size `<= 85 MB`, Latency `<= 450 ms`.
- [ ] **Step 3.4 — Active Learning Few-Shot Memory**:
  - Khi user sửa category/merchant của 1 giao dịch, lưu `{normalized_memo, corrected_merchant, corrected_category, embedding[384]}` vào Vector DB.
  - Trước khi chạy Stage 2, truy vấn Top-3 mẫu đã sửa có `cosine_similarity >= 0.85`: nếu khớp rất cao (`>= 0.93`) thì auto-override category; nếu `0.85–0.93` thì chèn vào few-shot prompt của SLM.
- [ ] **Step 3.5 — Chạy Ablation Benchmark**: So sánh Regex vs Tier B vs Tier A vs Tier A + Active Learning trên In-Domain & Unseen-Bank Holdout.

**DoD**: File `.onnx` và `.gguf` kèm `.gbnf` chạy pass test suite Python, đạt Amount/Direction Exact Match `>= 98%`, Category Macro-F1 `>= 88%` (`>= 93%` sau Active Learning).

---

### WS-04: Native Android Event-Driven Notification Interception (Kotlin)
**Mục tiêu**: Bắt thông báo ngân hàng/ví/SMS ở tầng OS không polling 24/24, không mất giao dịch khi máy ngủ/OEM delay, không trùng lặp.

- [ ] **Step 4.1 — Whitelist Package & `NotificationListenerService`**:
  - Khai báo `EdgeFinNotificationListenerService` trong `AndroidManifest.xml` với `BIND_NOTIFICATION_LISTENER_SERVICE`.
  - Lọc nhanh theo whitelist package name của 12+ ngân hàng/ví VN + ứng dụng SMS mặc định (bỏ qua ngay mọi app khác như Facebook/Zalo chat để tiết kiệm CPU/pin).
  - Xử lý null-safe cho Android 15/16 (`Sensitive notification content hidden`).
- [ ] **Step 4.2 — SHA-256 Deduplication & Timestamp Reconciliation**:
  - Tính `sha256(packageName + "|" + normalizedTitle + "|" + normalizedBody + "|" + timeBucket120s)`.
  - Lưu sự kiện thô vào hàng đợi bền vững cục bộ (Room/SQLite queue) ngay lập tức trong `onNotificationPosted()` để không block main thread.
- [ ] **Step 4.3 — `WorkManager` Durable Queue & Flutter Bridge**:
  - Kích hoạt `OneTimeWorkRequest` (`NetworkType.NOT_REQUIRED`) để đánh thức pipeline AI xử lý hàng đợi ngay cả khi app đang đóng.
  - Xây dựng `MethodChannel` / `EventChannel` giao tiếp với Flutter để đồng bộ trạng thái quyền, số sự kiện chờ xử lý và kết quả parse.
- [ ] **Step 4.4 — Android 14/15/16 Permission & OEM Resilience UX**:
  - Kiểm tra `enabled_notification_listeners` và `PowerManager.isIgnoringBatteryOptimizations`.
  - Viết màn hình hướng dẫn trực quan cách mở **Allow restricted settings** (Android 13–16 sideload) và tắt tối ưu pin trên Xiaomi/Samsung/OPPO.
- [ ] **Step 4.5 — Debug Notification Replay Simulator**:
  - Tạo công cụ bắn mock notification (từ tập test `EdgeFin-VN-FinNotif`) ngay trong app (chỉ bật ở build `debug`/`profile`) để test và demo trực tiếp trước hội đồng mà không cần chuyển tiền thật.

**DoD**: Nhận thông báo ngân hàng thật/mock trong `< 200 ms`, không duplicate khi bắn liên tiếp trong 120s, sống sót qua Doze mode và app kill.

---

### WS-05: Flutter Core Application, UI/UX & Local Encrypted Storage
**Mục tiêu**: Xây dựng ứng dụng di động chuẩn Material 3, bảo mật dữ liệu tại chỗ bằng `SQLCipher` + Android Keystore và tích hợp cầu nối chạy AI On-Device.

- [ ] **Step 5.1 — Thiết kế Design System & Navigation (theo [DESIGN.md](DESIGN.md))**:
  - Áp dụng **Titanium Noir: Celestial Vault** (High-Contrast Obsidian Dark & Seraphic Porcelain Light, Frosted Glass, *Wealth Steps* background), `go_router`, state management (`Riverpod`).
  - 5 vị trí điều hướng chuẩn Money Lover + AI On-Device: **Tổng quan (`Home` — Hero Vault Card, Multi-Account Wallets, Báo cáo nhanh)**, **Sổ chi tiêu (`Ledger` — lọc tháng, hàng đợi duyệt AI Active Learning)**, **Nút `+` nổi trung tâm (`Quick Add FAB` — Nhập tay / Quét hóa đơn OCR / Giọng nói Offline)**, **Ngân sách & Dự báo (`Budgets & Forecast` — mục tiêu tiết kiệm, burn-rate, cảnh báo bất thường)**, **AI Offline (`Hybrid RAG` Chat)**; mục **Cài đặt (`Settings` — Device Tier, OTA Models, Account E2E Sync, Privacy Audit)** đặt gọn ở thanh header.
- [ ] **Step 5.2 — Encrypted Local Storage (`SQLCipher` + `ObjectBox`)**:
  - Sinh DB encryption key 256-bit lưu an toàn trong **Android Keystore** (`flutter_secure_storage`).
  - Triển khai tầng Repository trên `SQLCipher` cho toàn bộ 10 bảng nghiệp vụ.
  - Triển khai `ObjectBox` HNSW Store chỉ chứa `{tx_uuid, embedding[384], is_correction_anchor}` (0 bytes PII).
- [ ] **Step 5.3 — On-Device AI Runtime Bridge & Device-Tier Detector**:
  - Viết `DeviceTierDetector` đọc tổng RAM máy (`ActivityManager.MemoryInfo`) để tự chọn Tier A (`>= 6 GB`) hoặc Tier B (`< 6 GB`) kèm nút cho phép user/reviewer chuyển thủ công khi test.
  - Tích hợp `onnxruntime` (cho Gatekeeper, Embedding, Tier B NER, Isolation Forest) và `llama.cpp` FFI (`flutter_llama` + GBNF grammar) chạy trong Dart **Isolate** riêng để không bao giờ giật UI (60 FPS).
- [ ] **Step 5.4 — Core Expense Management & Active Learning UX**:
  - CRUD đa ví (Tiền mặt, Ngân hàng, Ví điện tử), giao dịch, lọc/tìm kiếm, ngân sách theo danh mục, mục tiêu tiết kiệm.
  - Màn hình xác nhận nhanh giao dịch có `confidence < 0.85`: khi user sửa danh mục/thương hiệu → tự động cập nhật bảng correction & index vector mới ngay lập tức.

**DoD**: App chạy mượt 60 FPS, file DB đọc bằng SQLite viewer ngoài bị mã hóa hoàn toàn, AI Module 1 chạy end-to-end trên máy Android thật trong Isolate.

---

### WS-06: AI Module 2 — Embedded Vector DB & Hybrid Offline Financial RAG
**Mục tiêu**: Trợ lý hỏi đáp tài chính tiếng Việt chạy **100% Offline (kể cả Airplane Mode)**, tuyệt đối **không ảo giác số học**.

- [ ] **Step 6.1 — Export & Tích hợp Local Embedding Model**:
  - Xuất `intfloat/multilingual-e5-small` sang `INT8 ONNX` (384-dim, ~110 MB) kèm tokenizer thuần Dart/Rust FFI (SentencePiece/WordPiece).
  - Tự động tính và lưu vector mỗi khi giao dịch mới được ghi vào `SQLCipher`.
- [ ] **Step 6.2 — Query Intent & Time-Range Router**:
  - Xây dựng router (SLM + GBNF JSON hoặc rule-assisted classifier cho Tier B) trích xuất:
    - `intent`: `AGGREGATE_SUM`, `COMPARE_PERIOD`, `LIST_SEMANTIC`, `TOP_MERCHANTS`, `BUDGET_STATUS`.
    - `date_from`, `date_to` (tự quy đổi *"tháng trước"*, *"7 ngày qua"*, *"tuần này"*).
    - `semantic_query` (ví dụ: `"cà phê"`, `"ăn vặt"`, `"đi lại"`).
    - `category_filter` (nếu có).
- [ ] **Step 6.3 — Hybrid Retrieval Engine (ObjectBox HNSW + Deterministic SQLCipher)**:
  - Nếu có `semantic_query`: truy vấn ObjectBox HNSW lấy danh sách `tx_uuid` có `cosine_similarity >= threshold` (ví dụ `"cà phê"` khớp `Highlands`, `Phuc Long`, `Katinat`, `cf sang`).
  - Chạy câu lệnh **SQL xác định** trên `SQLCipher` (`SELECT SUM(amount_vnd), COUNT(*), AVG(...) WHERE uuid IN (...) AND date BETWEEN ...`) để lấy con số chính xác 100%.
- [ ] **Step 6.4 — Grounded Vietnamese Response Synthesis & Chat UI**:
  - Tier A: Đưa JSON kết quả SQL + Top-5 giao dịch tiêu biểu vào SLM cục bộ để sinh câu trả lời tiếng Việt tự nhiên, kèm thẻ trích dẫn giao dịch gốc (bấm vào xem chi tiết).
  - Tier B: Dùng bộ sinh câu trả lời có cấu trúc (Grounded Template Composer) kèm biểu đồ mini.
- [ ] **Step 6.5 — Kiểm chứng bộ 200 câu hỏi tài chính tiếng Việt**: Đạt `>= 95%` chính xác số học và `>= 90%` groundedness.

**DoD**: Bật Airplane Mode, hỏi *"Tháng này tôi tốn bao nhiêu tiền cà phê và so với tháng trước thế nào?"* → trả về đúng từng đồng khớp SQL + danh sách giao dịch dẫn chứng.

---

### WS-07: AI Module 3 — Real-Time Spending Anomaly Detection & Cash-Flow Forecasting
**Mục tiêu**: Cảnh báo chi tiêu bất thường theo thời gian thực và dự báo dòng tiền / ngày vỡ ngân sách cuối tháng hoàn toàn on-device.

- [ ] **Step 7.1 — Dual-Layer Anomaly Detection**:
  - *Layer 1 (Statistical)*: Tính Rolling 60-day Median & MAD theo từng danh mục/thương hiệu → **Modified Z-Score** (`|M_i| > 3.5`); kèm bộ phát hiện **trừ tiền trùng lặp** (cùng thương hiệu + cùng số tiền trong vòng 10 phút).
  - *Layer 2 (ML — Isolation Forest ONNX)*: Huấn luyện Isolation Forest trên 8 đặc trưng (`log_amount`, `category_zscore`, `hour_of_day`, `day_of_week`, `days_since_last_merchant_tx`, `ratio_to_monthly_budget`, `is_weekend`, `rolling_7d_velocity`), export sang `ONNX` (`skl2onnx`).
  - *Cold-Start*: 14 ngày đầu chỉ dùng Layer 1 & duplicate detector, tránh cảnh báo giả.
- [ ] **Step 7.2 — Recurring Bill Detector & Cash-Flow Forecast**:
  - Tự động nhận diện giao dịch định kỳ (tiền nhà, điện nước, Netflix, 4G) theo chu kỳ ~28–31 ngày.
  - Triển khai **Seasonal Exponential Smoothing (Holt-Winters)** thuần Dart + **LightGBM Regressor (`ONNX`)** dự báo: Tổng chi cuối tháng, Hạn mức chi an toàn mỗi ngày còn lại, và Ngày dự kiến vượt ngân sách.
- [ ] **Step 7.3 — Analytics Dashboard & Proactive Alert Cards**:
  - Vẽ biểu đồ đường dự báo dòng tiền (kèm dải tin cậy), thẻ cảnh báo giao dịch bất thường có nút *"Đây là tôi chi tiêu"* (feedback giảm false positive) hoặc *"Đánh dấu trùng lặp"*.

**DoD**: Anomaly F1 `>= 85%` trên bộ dữ liệu bơm nhiễu nhân tạo; Forecast MAPE `<= 12%` trên rolling temporal split; chạy `< 50 ms` trên mobile.

---

### WS-08: AI Module 4 — Multimodal Hybrid Input (Receipt OCR & Vietnamese Voice)
**Mục tiêu**: Giải quyết điểm mù giao dịch tiền mặt (quán ăn, chợ, tạp hóa, cafe) trong 1 chạm, 100% offline.

- [ ] **Step 8.1 — On-Device Receipt OCR Pipeline**:
  - Tích hợp camera chụp/chọn ảnh hóa đơn + tiền xử lý ảnh (tăng tương phản, xoay thẳng).
  - Chạy **`google_mlkit_text_recognition`** (Latin script offline) lấy danh sách `TextElement` + tọa độ bounding box.
  - Viết thuật toán **Horizontal Line Reconstruction** (gom các block cùng tọa độ `y` thành từng dòng `Tên món ... Giá tiền`).
  - Đẩy văn bản đã tái cấu trúc vào **AI Module 1** (SLM/Encoder) để trích xuất `merchant`, `date`, `line_items`, `total_vnd`, `category` và hiển thị form xác nhận 1 chạm.
- [ ] **Step 8.2 — Offline Vietnamese Voice-to-Expense Pipeline**:
  - Tích hợp **`sherpa_onnx`** (`sherpa-onnx-zipformer-vi` streaming model) cho nhận dạng giọng nói tiếng Việt 100% offline (kèm nút fallback Android `SpeechRecognizer` nếu user chưa tải voice pack).
  - Câu nói tự nhiên (*"Sáng nay ăn phở bò 45 nghìn với trà đá 5 nghìn tiền mặt"*) → Text → **AI Module 1** trích xuất JSON → điền sẵn form giao dịch ví Tiền mặt.
- [ ] **Step 8.3 — Kiểm chứng thực tế**: Chấm điểm trên 300 hóa đơn bán lẻ/F&B Việt Nam thật (mục tiêu Total Amount Accuracy `>= 92%`) và 100 mẫu ghi âm giọng 3 miền Bắc–Trung–Nam.

**DoD**: Chụp hóa đơn siêu thị/cafe và nói câu tiếng Việt ở chế độ Airplane Mode đều tạo ra giao dịch chuẩn xác trong `< 2 giây`.

---

### WS-09: Backend Zero-Knowledge E2E Sync, Bank Schema Registry & Web Admin MLOps Portal
**Mục tiêu**: Xây dựng hạ tầng đám mây tối giản, Zero-Knowledge (server không đọc được dữ liệu chi tiêu cá nhân), cho phép đổi máy mượt mà chỉ bằng tài khoản + PIN/mật khẩu, quản lý whitelist/cấu trúc ngân hàng fallback và cập nhật model AI qua OTA.

- [ ] **Step 9.1 — Backend Core (`FastAPI` + `PostgreSQL 17` + `Docker Compose`)**:
  - Authentication (Email + Password, JWT Access/Refresh Token, `Argon2id` password hashing, quản lý thiết bị đăng nhập), Alembic migrations.
- [ ] **Step 9.2 — Zero-Knowledge E2E Encrypted Account Backup & Multi-Device Sync**:
  - Trên Flutter: từ Mật khẩu đăng nhập + tùy chọn **Mã PIN 6 số sao lưu** của user (trải nghiệm thân thiện giống Zalo/WhatsApp/Bitwarden, không bắt user nhớ chuỗi hash hay copy file thủ công), dùng **`Argon2id` dual-branch key derivation** sinh khóa mã hóa cục bộ (không gửi lên server), mã hóa từng bản ghi giao dịch bằng **`AES-256-GCM`** trước khi đồng bộ.
  - Trên Backend: API `POST /sync/push` và `GET /sync/pull?since_cursor=...` chỉ lưu và trả về `ciphertext_b64` + `nonce_b64` + `logical_clock`. Giải quyết xung đột bằng Last-Write-Wins (LWW) + tombstone soft-delete; hỗ trợ đổi PIN/mật khẩu (re-wrap key) và quản lý phiên thiết bị.
- [ ] **Step 9.3 — Dynamic Bank Whitelist & Fallback Notification Schema Registry**:
  - API `GET /bank-schemas/latest` và trang quản trị danh sách package name của 12+ ngân hàng/ví VN, mẫu nhận diện fallback và metadata thương hiệu/danh mục để app tự cập nhật khi ngân hàng đổi cấu trúc thông báo mà không cần build/phát hành lại APK.
- [ ] **Step 9.4 — Web Admin & MLOps OTA Model Registry (`React + TypeScript + Vite + Tailwind`)**:
  - Trang quản lý Model Artifacts: upload file `.onnx` / `.gguf` (lưu local volume / S3-compatible), tự động tính `SHA-256`, khai báo `version`, `device_tier` (`A`/`B`), `min_app_version`, `benchmark_metrics`, bật/tắt trạng thái `STABLE / CANARY / ROLLBACK`.
  - API `GET /models/manifest?tier=A&app_version=1.0.0` cho mobile kiểm tra cập nhật Wi-Fi.
  - Dashboard trực quan hiển thị biểu đồ benchmark (F1, Latency, RAM, MAPE) giữa các phiên bản model & Regex baseline.
- [ ] **Step 9.5 — Mobile OTA Downloader & Rollback**:
  - Flutter tải model mới qua Wi-Fi, kiểm tra khớp 100% `SHA-256`, chạy 3 mẫu **Inference Sanity Check** trước khi hot-swap; nếu lỗi tự động rollback về bản cũ.

**DoD**: Inspect database PostgreSQL trên server xác nhận chỉ có ciphertext; đăng nhập trên thiết bị Android thứ 2 khôi phục toàn bộ sổ chi tiêu bằng mật khẩu/PIN thành công; cập nhật 1 phiên bản model từ Web Admin → Mobile nhận thông báo, tải về, verify SHA-256 và đổi model thành công.

---

### WS-10: Testing, Security/Privacy Audit, CI/CD & FPT Defense Readiness
**Mục tiêu**: Đạt toàn bộ 8 KPI định lượng, bằng chứng bảo mật tuyệt đối và sẵn sàng bảo vệ qua 3 mốc Review + Final Defense (Spring 2027).

- [ ] **Step 10.1 — CI/CD (`GitHub Actions`)**:
  - Pipeline tự động: `pytest` (Backend & AI pipeline), `flutter analyze` + `flutter test` + build APK, `npm run build` + `vitest` (Web Admin), Docker image build check.
- [ ] **Step 10.2 — MitM Zero-PII Network Privacy Audit**:
  - Dùng `mitmproxy` / Charles Proxy bắt toàn bộ traffic của điện thoại Android trong 30 phút sử dụng (nhận thông báo ngân hàng, quét hóa đơn, hỏi AI Chat, bật E2E Sync).
  - Chứng minh và chụp bằng chứng: **0 bytes** raw SMS/notification/receipt text đi ra ngoài; gói tin Sync 100% là AES-256-GCM ciphertext.
- [ ] **Step 10.3 — Edge Performance & Battery Profiling**:
  - Đo bằng **Android Studio Profiler** trên máy Android tầm trung (6 GB / 8 GB RAM): Peak RAM `< 650 MB`, Latency Tier B `<= 500 ms`, Tier A `<= 1.2 s`.
  - Đo bằng **Android Battery Historian** trong 24 giờ thực tế: tiêu thụ pin `< 1.5% / 24h`.
- [ ] **Step 10.4 — FPT Capstone Milestones Mapping**:
  - **Review 1 (Tuần 4)**: Hoàn thành `WS-01`, `WS-02`, `WS-04` (capture live), Stage 1 Gatekeeper (`WS-03`) & khung Backend/Web Admin.
  - **Review 2 (Tuần 8)**: Hoàn thành `WS-03` (Full Tier A/B), `WS-05`, `WS-06` (Offline Hybrid RAG), `WS-08` (OCR + Voice) — Demo **Airplane Mode** lần 1.
  - **Review 3 (Tuần 12)**: Hoàn thành `WS-07` (Anomaly + Forecast), `WS-09` (Account Zero-Knowledge E2E Sync + Bank Schema Registry + OTA Model Registry), chạy trọn bộ benchmark & Privacy Audit.
  - **Final Defense (Tuần 14)**: Hoàn thiện Báo cáo KLTN, Slide bảo vệ, Kịch bản Demo Live (bật Airplane Mode ngay trên sân khấu) + Video dự phòng.

---

## 5. Verification Checklist

### Automated Tests
- **AI Pipeline**: `uv run pytest ai-pipeline/tests` & `python ai-pipeline/benchmarks/run_ablation.py --split unseen_bank`
- **Mobile Flutter**: `flutter analyze && flutter test --coverage`
- **Native Android Kotlin**: `cd mobile/android && ./gradlew testDebugUnitTest`
- **Backend FastAPI**: `uv run pytest backend/tests -v`
- **Web Admin**: `cd web-admin && npm run lint && npm run test && npm run build`

### Manual & Security Verification
1. **Airplane Mode Test**: Tắt Wi-Fi & 4G → bắn mock bank notification → chụp hóa đơn → nói giao dịch tiền mặt → hỏi đáp Offline RAG → xác nhận toàn bộ pipeline hoạt động không cần mạng.
2. **Zero-PII MitM Audit**: Bắt gói tin qua `mitmproxy` và xuất log chứng minh 0 bytes plaintext PII rời thiết bị.
3. **Database Encryption Check**: Pull file `.db` từ thiết bị bằng `adb` và mở bằng `sqlite3` thường → bắt buộc báo `file is not a database`.
4. **OTA Tamper Test**: Sửa 1 byte file model trên server mà không đổi SHA-256 → xác nhận Mobile từ chối cài đặt và giữ nguyên model cũ.
