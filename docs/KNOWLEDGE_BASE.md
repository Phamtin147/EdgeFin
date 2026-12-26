# EdgeFin — Master Engineering Knowledge Base (`KNOWLEDGE_BASE.md`)

> **Đề tài**: `EdgeFin: Privacy-First Personal Expense Management via On-Device AI and Event-Driven Notification Parsing`  
> **Tên tiếng Việt**: `EdgeFin: Hệ thống quản lý chi tiêu cá nhân ưu tiên quyền riêng tư, ứng dụng AI trên thiết bị để phân tích thông báo theo sự kiện`  
> **Đơn vị**: FPT University — Quy Nhon Campus (`SEP490` · Spring 2027 · Specialty: `IS`)  
> **Mục đích tài liệu**: Toàn bộ nền tảng kiến thức kỹ thuật, thuật toán, chuẩn bảo mật, bẫy thực tế (Android OEM, quantization, shader) và quy trình quản trị dự án để 3 thành viên SE làm chủ đồ án từ Sprint 1 đến ngày bảo vệ trước Hội đồng.

---

## 1. Kiến trúc Tổng thể Hệ thống (End-to-End Architecture)

```mermaid
flowchart TD
    A["Bank / E-Wallet / SMS Alert"] --> B["Android NotificationListenerService (Kotlin)"]
    B --> C["Dynamic Bank Whitelist + WorkManager Queue"]
    C --> D["SHA-256 120s Dedup + Internal Transfer Reconciler"]
    D --> E["AI Module 1: Stage 1 Gatekeeper INT8 (< 15ms)"]
    E -->|"Not Financial (OTP/Promo)"| X["Drop Locally"]
    E -->|"Financial Event"| F["AI Module 1: Stage 2 SLM Qwen2.5-0.5B GGUF + GBNF / Tier B PhoBERT"]
    F --> G["SQLCipher AES-256 (Android Keystore TEE)"]
    F --> H["AI Module 2: multilingual-e5-small INT8 -> ObjectBox HNSW (0B PII)"]
    G --> I["AI Module 3: Isolation Forest Anomaly + LightGBM Forecast (ONNX)"]
    G --> J["AI Module 2: Offline Hybrid RAG (SQL Deterministic + Vector HNSW)"]
    H --> J
    K["Cash Input: ML Kit OCR & sherpa-onnx Voice"] --> F
    G -.->|"Optional Zero-Knowledge Sync (Argon2id + AES-256-GCM)"| L["FastAPI + PostgreSQL 17 Backend"]
    M["React/TS Web Admin MLOps"] --> L
    L -.->|"OTA Model SHA-256 + Bank Schema JSON"| C
```

---

## 2. Trụ cột 1 — Mobile & Native Android Engineering (Flutter + Kotlin)

### 2.1 Flutter UI, Impeller & Liquid-Glass Shaders
- **Impeller Rendering Engine**: Là engine mặc định trên Android hiện đại (API 29+ Vulkan), biên dịch shader AOT thay vì JIT như Skia → triệt tiêu hiện tượng giật khung hình lần đầu (*shader compilation jank*), giữ ổn định 60–120fps.
- **Custom Fragment Shader (`FragmentProgram` + `ImageFilter.shader`)**:
  - Khai báo file `.frag` trong `pubspec.yaml` để chạy hiệu ứng **Obsidian Liquid-Glass** (Dark) và **Porcelain Liquid-Glass** (Light) đúng theo [`docs/DESIGN.md`](DESIGN.md).
  - **Quy tắc chống lỗi NaN bắt buộc**: Trong GLSL/Impeller, luôn chặn `max(base, 1e-4)` trước mọi hàm `pow(base, exp)` để tránh driver GPU (ANGLE / Adreno / Mali) trả về `NaN` gây vệt chữ nhật đen ở giữa card lớn.
  - **Phân tầng phần cứng (Hardware Tiering)**:
    - **Tier A (`>= 6 GB RAM`)**: Chạy trực tiếp Impeller Fragment Shader + `RepaintBoundary` cô lập card lớn + cảm biến nghiêng `sensors_plus` (gyroscope 3D Vault Card).
    - **Tier B (`4 GB RAM`, máy yếu như Helio G99 / Snapdragon 680)**: Tự động chuyển sang `ClipRRect` + `BackdropFilter(sigma: 18)` + viền gradient tĩnh, không animate `blur` để giữ mượt 60fps và chừa RAM cho AI On-Device.
- **Kiến trúc Code Flutter**:
  - **Clean Architecture theo Feature** (`features/dashboard`, `features/ledger`, `features/analytics`, `features/offline_rag`, `features/vault_security`).
  - **State Management**: `Riverpod` (khuyên dùng nhờ compile-safe, tách biệt DI/Repository tốt) hoặc `Bloc`.
  - **Native Bridge**: `MethodChannel` (gọi lệnh 1 chiều: check quyền, mở OEM settings, kích hoạt sync) + `EventChannel` (stream sự kiện giao dịch mới từ Kotlin `NotificationListenerService` lên UI Flutter theo thời gian thực).

### 2.2 Native Android `NotificationListenerService` + `WorkManager` + Chống OEM Kill
Đây là điểm kỹ thuật hay bị Hội đồng hỏi xoáy nhất trên Android thực tế:
- **Vì sao listener hay chết ngầm?** Các ROM tùy biến (Xiaomi HyperOS *PowerKeeper*, Samsung One UI *Device Care*, Oppo ColorOS *Athena*) tự kill tiến trình nền sau vài phút tắt màn hình, dẫn đến `onNotificationPosted()` không bắn hoặc lỗi `DeadObjectException`.
- **Chiến lược sống sót 3 lớp (Production Standard 2025/2026)**:
  1. **Event-Driven Queue bằng `WorkManager`**: Khi `onNotificationPosted()` nhận tin từ app thuộc Whitelist, **không chạy AI ngay trên main binder thread** — lập tức đẩy payload vào `OneTimeWorkRequest` có `.setExpedited(OutOfQuotaPolicy.RUN_AS_NON_EXPEDITED_WORK_REQUEST)` để đảm bảo xử lý kể cả khi app bị thu hồi.
  2. **Watchdog & Background Health Check**: Dùng `WorkManager` định kỳ (`ExistingPeriodicWorkPolicy.UPDATE`) kiểm tra trạng thái kết nối của Listener; nếu phát hiện bị OS ngắt, hiển thị banner hướng dẫn 1 chạm trong app.
  3. **OEM Onboarding Wizard theo `Build.MANUFACTURER`**:
     | Hãng máy (ROM) | Cơ chế kill nền | Hành động hướng dẫn user 1 chạm |
     | :--- | :--- | :--- |
     | **Xiaomi / Redmi / POCO** *(MIUI / HyperOS)* | PowerKeeper & chặn Autostart | Bật **Autostart** + đặt Tiết kiệm pin = **Không hạn chế (No restrictions)**. |
     | **Samsung** *(One UI)* | Sleeping / Deep Sleeping Apps | Kiểm tra `PowerManager.isIgnoringBatteryOptimizations()` + thêm vào **Never auto-sleeping apps**. |
     | **Oppo / Realme / OnePlus** *(ColorOS)* | Startup Manager & Sleep Standby | Bật **Cho phép hoạt động nền / Auto-launch** + khóa app ở màn hình Đa nhiệm. |

### 2.3 Khử trùng lặp (Deduplication) & Tự động gộp Chuyển khoản Nội bộ
- **SHA-256 Deduplication Window (`120 giây`)**: Tính `hash = SHA256(package_name + normalized_text + floor(timestamp / 120))`. Chống ghi đúp khi Android gửi lại thông báo sau khi khởi động lại hoặc ngân hàng gửi song song cả App Notification + SMS.
- **Internal Transfer Reconciliation**: Khi trong cửa sổ `<= 120s` xuất hiện cặp giao dịch đối ứng giữa 2 tài khoản cá nhân của cùng người dùng (VD: `VCB -2.000.000 ₫` và `MoMo +2.000.000 ₫`), tự gắn cờ `is_internal_transfer = true` và **loại trừ khỏi tổng chi tiêu / biểu đồ cơ cấu**.

---

## 3. Trụ cột 2 — On-Device AI / ML Pipeline (ROCm GPU → ONNX / GGUF)

### 3.1 Dataset Engineering (`EdgeFin-VN-FinNotif`)
- **Quy mô mục tiêu**: `>= 10.000` mẫu thông báo tài chính Việt Nam từ `>= 12` ngân hàng & ví điện tử (`VCB`, `TCB`, `MB`, `BIDV`, `VietinBank`, `ACB`, `TPBank`, `VPBank`, `Sacombank`, `MoMo`, `ZaloPay`, `ShopeePay`) + SMS biến động số dư + nhiễu (OTP, quảng cáo, thông báo hệ thống).
- **Kỹ thuật làm sạch & chia tập chuẩn học thuật**:
  - **PII Anonymization**: Thay số tài khoản thật, số điện thoại, tên người bằng token giả lập (`1029xx4417`, `NGUYEN VAN A`) trước khi lưu vào dataset.
  - **Unseen-Bank Holdout Split**: Tách riêng 1–2 ngân hàng hoàn toàn chưa xuất hiện trong tập Train để đưa vào tập Test — chứng minh mô hình AI tổng quát hóa được thay vì học vẹt regex!

### 3.2 AI Module 1 — Two-Stage Financial Information Extraction & Categorization
- **Stage 1 — Gatekeeper Classifier (`ONNX INT8`)**:
  - Phân loại nhị phân (`FINANCIAL_TX` vs `NOISE_OTP_PROMO`).
  - Dùng mô hình nhẹ (TF-IDF + Linear/LightGBM ONNX hoặc Distil/MiniLM INT8), độ trễ `< 15 ms`, mục tiêu `F1 >= 97%`. Chỉ thông báo qua cửa Stage 1 mới đánh thức Stage 2 (tiết kiệm > 80% pin & CPU).
- **Stage 2 — Fine-Tuned Compact SLM (`Qwen2.5-0.5B-Instruct` / `Qwen3-0.6B`)**:
  - **Huấn luyện trên PC (AMD Radeon RX 6700 XT 12 GB VRAM)**: Dùng PyTorch ROCm + `peft` (LoRA/QLoRA, BF16/FP16) + `trl` (`SFTTrainer`) fine-tune trên tập JSON chuẩn hóa.
  - **Quantization & Mobile Runtime**: Convert sang **GGUF `Q4_K_M`** (~390–440 MB, RAM runtime ~550–750 MB), biên dịch `llama.cpp` qua **Android NDK r27+** (`-DANDROID_ABI=arm64-v8a`, bật ARM NEON/FP16, 4–6 CPU threads → tốc độ thực tế ~35–55 tokens/s trên máy tầm trung/cận cao cấp).
  - **GBNF (GGML Backus-Naur Form) Grammar-Guided Sampling**: Ép mặt nạ logit ở từng bước sinh token để đầu ra **đạt 100% chuẩn JSON hợp lệ về mặt toán học** (không bao giờ thừa lời giải thích hay gãy cú pháp JSON; chỉ tốn ~8–12% overhead).
  - **Tier B Fallback (4 GB RAM / Helio G99)**: Dùng mô hình NER + Classifier nhẹ (`PhoBERT` / `XLM-R` quantized `INT8 ONNX`, RAM < 220 MB) khi thiết bị không đủ RAM tải SLM.
  - **On-Device Active Learning**: Khi user sửa danh mục 1 chạm trên app, lưu cặp `(normalized_merchant, corrected_category)` vào bộ nhớ thích nghi cục bộ (local prototype memory / few-shot lookup) để lần sau phân loại đúng ngay lập tức mà không cần retrain cloud.

### 3.3 AI Module 2 — Embedded Vector DB & Offline Hybrid RAG
- **Embedding Model**: `intfloat/multilingual-e5-small` xuất sang **ONNX INT8** (vector 384 chiều, hỗ trợ tốt tiếng Việt không dấu/có dấu).
- **Vector Store**: **ObjectBox HNSW** (Hierarchical Navigable Small World) chạy native C++ trên Android, truy vấn Approximate Nearest Neighbor trong vài mili-giây.
- **Kiến trúc Hybrid RAG chống ảo giác số học (Zero Arithmetic Hallucination)**:
  - **Tuyệt đối KHÔNG để SLM tự cộng trừ tiền.**
  - Câu hỏi tài chính tiếng Việt được phân tuyến (intent router):
    1. *Truy vấn định lượng* ("Tháng này tiêu cà phê bao nhiêu?", "So sánh VCB và MoMo") → Sinh truy vấn **SQL xác định trên `SQLCipher`** (`SUM`, `GROUP BY`, `WHERE`) → Lấy con số chính xác 100%.
    2. *Truy vấn ngữ nghĩa* ("Hôm trước mua gì ở gần ĐH FPT?") → Tìm top-k `tx_uuid` trên **ObjectBox HNSW** → Join lại `SQLCipher` lấy chi tiết giao dịch.
    3. SLM cục bộ chỉ làm nhiệm vụ tổng hợp câu trả lời tự nhiên tiếng Việt từ kết quả SQL + trích dẫn giao dịch đã xác thực.

### 3.4 AI Module 3 — Anomaly Detection & Cash-Flow Forecasting
- **Phát hiện bất thường (Anomaly Detection — mục tiêu `F1 >= 85%`)**:
  - **Duplicate Charge Guard**: Kiểm tra cùng `merchant` + cùng `amount` trong cửa sổ `<= 10 phút`.
  - **Rolling Modified Z-Score (60 ngày)** (dùng Median & MAD thay vì Mean/Std để không bị nhiễu bởi outlier): `M_i = 0.6745 * (x_i - median) / MAD`, cảnh báo khi `|M_i| > 3.5`.
  - **Isolation Forest (`scikit-learn` → `skl2onnx` ONNX)**: Bắt các bất thường đa biến (số tiền × khung giờ × danh mục × tần suất).
- **Dự báo dòng tiền (Cash-Flow Forecasting — mục tiêu `MAPE <= 12%`)**:
  - **LightGBM (ONNX)** hoặc **Seasonal Exponential Smoothing (Holt-Winters)** chạy cục bộ trên chuỗi chi tiêu theo ngày → dự báo số dư cuối tháng và tính **ngân sách an toàn mỗi ngày (Daily Safe-to-Spend)**.

### 3.5 AI Module 4 — Multimodal Hybrid Cash Input
- **Receipt OCR**: `Google ML Kit Text Recognition` (nhẹ, sẵn trên Android) hoặc `PaddleOCR-lite` → lấy raw text hóa đơn giấy → đẩy thẳng qua **AI Module 1** trích xuất JSON.
- **Offline Vietnamese Voice-to-Expense**: `sherpa-onnx` với mô hình `zipformer-vi` (INT8, 100% offline không cần mạng) → chuyển giọng nói *"Vừa ăn bún bò 45 nghìn tiền mặt"* thành text → đẩy thẳng qua **AI Module 1**.

---

## 4. Trụ cột 3 — Security, Cryptography & Privacy-by-Design

| Lớp bảo vệ | Công nghệ chuẩn | Cơ chế hoạt động & Lý do chọn |
| :--- | :--- | :--- |
| **Mã hóa CSDL cục bộ** | **SQLCipher (AES-256-CBC + HMAC-SHA512)** | Mã hóa toàn bộ file SQLite sổ chi tiêu trên bộ nhớ máy (encryption at rest). |
| **Bảo vệ khóa phần cứng** | **Android Keystore (TEE / StrongBox)** | Khóa giải mã SQLCipher được bọc bởi chip bảo mật phần cứng, không thể trích xuất kể cả khi đọc bộ nhớ app. |
| **Tách biệt Vector Zero-PII** | **Zero-PII Split (`ObjectBox` vs `SQLCipher`)** | ObjectBox HNSW chỉ lưu `{tx_uuid, float[384]}` — **0 byte PII** (không tên thương hiệu, không số tiền, không nội dung gốc). |
| **Sao lưu Zero-Knowledge** | **Argon2id Dual-Branch + AES-256-GCM** | Tùy chọn khi người dùng bật Sync (đăng nhập Email/Password + tùy chọn PIN 6 số). Trên client, mật khẩu đi qua `Argon2id` tách 2 nhánh độc lập: `auth_key` gửi server xác thực, `enc_key` giữ tuyệt đối trên thiết bị để mã hóa bản backup `AES-256-GCM`. Server chỉ lưu ciphertext mù, không thể đọc chi tiêu cá nhân. |
| **Toàn vẹn mô hình OTA** | **SHA-256 Checksum Verification** | Mọi file `.onnx` / `.gguf` tải từ Backend MLOps phải khớp mã băm `SHA-256` trước khi nạp vào runtime. |

---

## 5. Trụ cột 4 — Backend MLOps & Web Admin Portal

- **Backend (`FastAPI` + `SQLAlchemy 2.0` Async + `Alembic` + `PostgreSQL 17`)**:
  - Auth API (JWT Access/Refresh token, bcrypt/Argon2 password hash).
  - Zero-Knowledge Backup API (`PUT/GET /sync/vault` lưu blob mã hóa theo version + timestamp chống xung đột).
  - **OTA Model Registry API**: Quản lý phiên bản mô hình AI theo `device_tier` (`tier_a_6gb`, `tier_b_4gb`), URL tải, kích thước, mã băm `SHA-256`, rollout percentage.
  - **Dynamic Bank Notification Schema API**: Phân phối danh sách whitelist package name ngân hàng VN (`com.VCB`, `com.mservice.momotransfer`, `com.mbmobile`, ...) và fallback rules dạng JSON mà không cần user cập nhật lại APK trên Play Store.
- **Web Admin MLOps (`React` + `TypeScript` + `Tailwind CSS`)**:
  - Dashboard quản lý phiên bản model OTA, tỉ lệ thiết bị Tier A/B, bảng KPI benchmark ẩn danh (opt-in telemetry), và trình quản lý Bank Whitelist Schema.
  - Áp dụng đúng token **Obsidian Liquid-Glass / Porcelain Light** trong `docs/DESIGN.md` và bộ icon **Phosphor**.
- **DevOps**: `Docker` + `docker-compose` (FastAPI + PostgreSQL 17 + Nginx) + `GitHub Actions` CI/CD (chạy `ruff`, `pytest`, `flutter analyze`, `npm run build` tự động trên mỗi PR).

---

## 6. Trụ cột 5 — KPIs Đo lường & Bộ Câu hỏi Bảo vệ KLTN (Defense Q&A)

### 6.1 Bảng KPI Bắt buộc Chứng minh trong Báo cáo & Demo
| Hạng mục | Chỉ số đo (Metric) | Ngưỡng mục tiêu | Cách chứng minh khi bảo vệ |
| :--- | :--- | :---: | :--- |
| **AI Module 1 — Gatekeeper** | Binary F1-Score & Latency | `F1 >= 97%`, `< 15 ms` | Chạy benchmark script trên 2.000 mẫu test (gồm OTP & promo). |
| **AI Module 1 — IE Parser** | Amount/Direction Exact Match & Category Macro-F1 | `>= 98%` & `>= 88%` | Báo cáo kết quả trên cả tập Test chuẩn lẫn **Unseen-Bank Holdout**. |
| **AI Module 1 — JSON Validity** | Structural JSON Pass Rate | `100%` | Chứng minh bằng GBNF grammar constraints trên `llama.cpp`. |
| **AI Module 2 — Hybrid RAG** | Deterministic SQL Exactness | `>= 95%` | Demo trực tiếp bật **Chế độ Máy bay (Airplane Mode)** hỏi đáp số liệu. |
| **AI Module 3 — Anomaly & Forecast** | Anomaly F1 & Forecast MAPE | `F1 >= 85%`, `MAPE <= 12%` | Đánh giá trên tập synthetic injected anomalies + dữ liệu 90 ngày. |
| **Privacy Guarantee** | External Raw Financial Text Leakage | **`0 bytes`** | Quay log Wireshark / Charles Proxy chứng minh 0 request chứa text ngân hàng. |

### 6.2 Top 6 Câu hỏi Khó từ Hội đồng & Cách Trả lời Chuẩn
1. **"Tại sao không dùng Regex cho nhanh mà phải dùng AI On-Device?"**  
   → Regex gãy ngay khi ngân hàng đổi cú pháp thông báo và **bất lực** trước nội dung chuyển khoản tiếng Việt không dấu/viết tắt (*"ck tien bbh sang nay"*, *"tra tien cf"*) để tự phân loại danh mục. EdgeFin chứng minh bằng tập **Unseen-Bank Holdout** (ngân hàng chưa từng có trong tập train nhưng SLM vẫn trích xuất chính xác).
2. **"Chạy LLM trên điện thoại 4 GB RAM (như Helio G99) có bị lag hay văng app không?"**  
   → Không. EdgeFin có kiến trúc **2 tầng phần cứng**: Stage 1 Gatekeeper INT8 chỉ tốn `< 15 ms` để lọc rác trước; Stage 2 trên máy `>= 6 GB RAM` dùng `Qwen2.5-0.5B Q4_K_M` (~550–750 MB RAM, tự giải phóng sau khi parse), còn máy `4 GB RAM` tự động tải bản **Tier B** (`PhoBERT/XLM-R INT8`, `< 220 MB RAM`) qua OTA Registry.
3. **"Nếu app bị Xiaomi / Samsung kill ngầm thì mất giao dịch sao?"**  
   → EdgeFin dùng `NotificationListenerService` + hàng đợi bền vững `WorkManager` (`setExpedited`) + Watchdog kiểm tra sức khỏe định kỳ + màn hình OEM Onboarding nhận diện `Build.MANUFACTURER` hướng dẫn cấp quyền Autostart / Never-Sleeping chỉ với 1 chạm.
4. **"Làm sao đảm bảo AI RAG không cộng sai tiền của người dùng?"**  
   → Dùng **Hybrid RAG**: mọi phép tính `SUM/COUNT/AVG` đều do **SQL xác định trên `SQLCipher`** thực thi (chính xác tuyệt đối), `ObjectBox HNSW` chỉ tìm ngữ nghĩa, còn SLM cục bộ chỉ diễn đạt câu trả lời tự nhiên từ con số SQL đã tính xong.
5. **"Tại sao lại có Backend nếu bảo là Privacy-First / Offline-First?"**  
   → App chạy **100% không cần đăng nhập và không cần mạng** ngay cả ở Chế độ Máy bay. Backend hoàn toàn tùy chọn và chỉ làm 2 việc an toàn: (1) Lưu bản sao lưu mã hóa đầu cuối **Zero-Knowledge** (`Argon2id + AES-256-GCM`, server chỉ giữ ciphertext mù giúp user đổi điện thoại không mất dữ liệu), và (2) Phân phối OTA file mô hình AI (có kiểm tra `SHA-256`) cùng danh sách whitelist ngân hàng mới.
6. **"Chuyển tiền từ VCB sang MoMo của chính mình thì app có tính nhầm thành chi tiêu không?"**  
   → Không. Bộ **Internal Transfer Reconciler** đối chiếu cặp giao dịch âm/dương khớp số tiền giữa các tài khoản cá nhân trong cửa sổ `120 giây` (kèm cờ từ SLM) để tự đánh dấu `Chuyển nội bộ` và loại khỏi biểu đồ chi tiêu.

---

## 7. Quản trị Dự án AI-Assisted: GSD vs GitHub Spec-Kit vs ECC

| Tiêu chí | **GSD (Get Shit Done)** | **GitHub Spec-Kit (`specify-cli`)** | **ECC (Everything Claude Code)** |
| :--- | :--- | :--- | :--- |
| **Triết lý** | Gọn nhẹ, chống *context rot*, đẩy tốc độ ship code | Chuẩn hóa Spec Markdown độc lập mọi AI IDE | "Phòng kỹ thuật doanh nghiệp" đầy đủ hooks, review, memory |
| **Độ phức tạp** | Thấp (~6 lệnh: `discuss → plan → execute → verify`) | Trung bình (`/specify → /plan → /tasks`) | Rất cao (hàng chục agent, hàng trăm skill, nhiều hooks) |
| **Phù hợp với nhóm 3 SV + Antigravity?** | **Rất hợp cho giai đoạn code từng Sprint** (giữ context sạch) | **Rất hợp nếu muốn tài liệu hóa chuẩn SRS/SDD** ngay trong repo | **Quá cồng kềnh** (trùng lặp với hệ thống skill/rule sẵn có trên Antigravity) |

### Khuyến nghị thực chiến cho EdgeFin (Nhóm 3 thành viên SE)
- **KHÔNG cần cài ECC** (quá nặng, sinh overhead không cần thiết và trùng lặp với 85+ skill + rule + Graphify + subagents đã có sẵn trên Antigravity).
- **KHÔNG bắt buộc cài cả GSD lẫn Spec-Kit**, vì repo `EdgeFin` đã có sẵn bộ Spec nền (`IMPLEMENTATION_PLAN.md`, `AI_TECHNICAL_SPECIFICATION.md`, `DESIGN.md`, `TEAM_WORKLOAD_AND_ROADMAP.md`, `KNOWLEDGE_BASE.md` + `.agents/rules/` + `.agents/skills/edgefin-capstone/`).
- **Nếu muốn nâng cấp quản trị Plan Full-Phase cho cả 3 người dùng nhiều công cụ khác nhau (Antigravity, Cursor, VS Code)**:
  - **Chọn 1 trong 2**:
    1. **Nhẹ & thực dụng nhất (Khuyên dùng)**: Áp dụng **mô hình 3 file trạng thái kiểu GSD** ngay trong `docs/phases/` (`PHASE_PLAN.md`, `TASK_STATE.md`, `VERIFICATION.md`) kết hợp slash command `/plan` + `/goal` có sẵn của Antigravity — **0 phụ thuộc tool ngoài, 0 xung đột rule, chống context rot 100%**.
    2. **Nếu muốn bộ khung Spec chuẩn hóa cho 3 người cùng đọc/review trên GitHub**: Cài nhẹ **`github/spec-kit`** (`uv tool install specify-cli`) để sinh thư mục `.specify/` tách rõ `/specify → /plan → /tasks` cho từng Sprint/Phase.
