# ĐỀ CƯƠNG CHI TIẾT KHÓA LUẬN TỐT NGHIỆP (SEP490 — SPRING 2027)

## Thông tin Hành chính Đề tài

| Hạng mục | Thông tin chi tiết |
| :--- | :--- |
| **Tên đề tài (Tiếng Anh)** | **EdgeFin: Privacy-First Personal Expense Management via On-Device AI and Event-Driven Notification Parsing** |
| **Tên đề tài (Tiếng Việt)** | **EdgeFin: Hệ thống quản lý chi tiêu cá nhân ưu tiên quyền riêng tư, ứng dụng AI trên thiết bị để phân tích thông báo theo sự kiện** |
| **Tên viết tắt** | `EdgeFin` |
| **Đơn vị đào tạo** | Trường Đại học FPT — Phân hiệu Quy Nhơn (FUQN) |
| **Học kỳ / Mã môn / Chuyên ngành** | Spring 2027 · `SEP490` · Software Engineering (`SE` — Specialty: `IS`) |
| **Mốc nộp & Hình thức đánh giá** | **08/01/2027** — Đề cương chi tiết *(Hội đồng review nguội)* |
| **Giảng viên hướng dẫn** | 02 Giảng viên hướng dẫn (Khoa Kỹ thuật Phần mềm — FUQN; thông tin liên hệ lưu riêng ngoài repo công khai) |
| **Nhóm thực hiện (03 SV SE)** | 1. **Thành viên 1 (Trưởng nhóm)** — Luồng On-Device AI & Kiến trúc (34%)<br>2. **Thành viên 2** — Luồng Mobile Flutter, Native Android & Multimodal UX (33%)<br>3. **Thành viên 3** — Luồng Backend Zero-Knowledge, Web Admin MLOps & QA (33%) |

---

## 1. BÀI TOÁN & THỰC TRẠNG NGHIÊN CỨU (PROBLEM STATEMENT)

### 1.1 Bối cảnh thực tiễn tại Việt Nam
Sự bùng nổ của thanh toán không tiền mặt (VietQR, ứng dụng ngân hàng số, ví điện tử MoMo/ZaloPay/ShopeePay) khiến mỗi cá nhân tại Việt Nam thường sở hữu đồng thời **3 đến 5 nguồn tiền** (tài khoản ngân hàng, ví điện tử và tiền mặt). Tuy nhiên, việc theo dõi dòng tiền cá nhân vẫn gặp rào cản lớn: hầu hết các ứng dụng quản lý chi tiêu phổ biến đòi hỏi người dùng **nhập tay từng giao dịch**, gây nhàm chán và dẫn đến tỷ lệ bỏ dở cao chỉ sau 2–4 tuần sử dụng.

### 1.2 Bốn điểm nghẽn kỹ thuật của các giải pháp tự động hiện nay
Các giải pháp tự động hóa hiện có trên thị trường vấp phải **04 hạn chế nghiêm trọng** về mặt kỹ thuật, pháp lý và bảo mật:

1. **Rào cản Open Banking API tại Việt Nam:** API ngân hàng mở chính thức chưa mở rộng cho nhà phát triển cá nhân/nhỏ lẻ, khiến các ứng dụng khó đồng bộ giao dịch chính thống trực tiếp từ ngân hàng.
2. **Rủi ro rò rỉ dữ liệu tài chính nhạy cảm lên Cloud:** Nhiều ứng dụng yêu cầu người dùng cung cấp thông tin đăng nhập ngân hàng (credential scraping) hoặc chuyển tiếp nguyên văn tin nhắn biến động số dư lên máy chủ/API LLM đám mây (OpenAI, Gemini Cloud...). *Ví dụ thực tế:* Nếu app đẩy thẳng chuỗi `"SD TK 1029xx4417 +18,500,000 VND luc 09:00. ND: CTY ABC THANH TOAN LUONG T12"` lên Cloud LLM API, toàn bộ mức thu nhập, tên công ty, thói quen chi tiêu và số dư thực của người dùng đều bị lưu nhật ký trên hạ tầng bên thứ ba.
3. **Cơ chế Polling nền gây hao pin & mất giao dịch trên Android OEM:** Các dịch vụ chạy ngầm quét liên tục 24/7 tiêu tốn pin lớn, đồng thời dễ bị các cơ chế tối ưu hóa pin mạnh tay của nhà sản xuất Android thu hồi tiến trình. *Ví dụ thực tế:* Trên điện thoại Xiaomi chạy HyperOS (*PowerKeeper*) hoặc Samsung One UI (*Deep Sleeping Apps*), dịch vụ nền thường bị đóng băng sau 10–15 phút tắt màn hình, khiến giao dịch quét QR ăn tối lúc 18:30 bị trễ hoặc rơi mất hoàn toàn nếu không có hàng đợi bền vững và cơ chế hướng dẫn cấp quyền OEM.
4. **Hạn chế của bộ phân tích quy tắc cứng (Rule-based / Regex):** Các biểu thức chính quy dễ gãy ngay khi ngân hàng thay đổi cú pháp thông báo, không thể tổng quát hóa sang ngân hàng mới (*unseen banks*), bất lực trước nội dung chuyển khoản tiếng Việt không dấu/viết tắt và tính nhầm chuyển khoản nội bộ. *Ví dụ thực tế:*
   - *Viết tắt/không dấu:* Thông báo `"SD TK 1029xx4417 -45,000 VND. ND: ck tien bbh co Ba"` — Regex chỉ tách được số `45,000` nhưng không hiểu `"bbh"` là *"Bún bò Huế"* thuộc danh mục **Ăn uống**.
   - *Gãy khi đổi ngân hàng:* Bộ Regex viết riêng cho Vietcombank (`SD TK ... -(\d+) VND`) sẽ thất bại hoàn toàn khi gặp thông báo TPBank có cấu trúc mới (`TPB: TK xx8812 giam 68.000đ luc 08:12`).
   - *Tính nhầm chi tiêu khi chuyển nội bộ:* Người dùng nạp `2.000.000 ₫` từ tài khoản Vietcombank sang Ví MoMo của chính mình (`VCB -2,000,000` và `MoMo +2,000,000`) nhưng hệ thống đơn giản lại cộng nhầm `2.000.000 ₫` vào tổng chi tiêu tháng.

### 1.3 Câu hỏi kỹ thuật trọng tâm của đề tài
> Làm thế nào để xây dựng một hệ thống quản lý chi tiêu cá nhân đa tài khoản trên Android có khả năng **tự động ghi nhận giao dịch không cần API ngân hàng**, xử lý ngôn ngữ tự nhiên tiếng Việt và hỏi đáp/dự báo thông minh **100% trên thiết bị (kể cả ở Chế độ Máy bay)**, chạy ổn định trên cả thiết bị tầm trung/RAM hạn chế (`4 GB RAM`), đồng thời đảm bảo **0 bytes văn bản tài chính thô rò rỉ ra bên ngoài**?

---

## 2. MỤC TIÊU ĐỀ TÀI (OBJECTIVES)

### 2.1 Mục tiêu tổng quát
Thiết kế, hiện thực hóa và đánh giá thực nghiệm hệ thống **EdgeFin** — nền tảng quản lý chi tiêu cá nhân đa tài khoản ưu tiên quyền riêng tư (*Privacy-First*), kết hợp **thu nhận thông báo theo sự kiện ở tầng hệ điều hành Android (Zero-API Event-Driven Interception)** với **hệ sinh thái 04 mô-đun AI chạy cục bộ trên thiết bị (On-Device AI)** và **cơ sở dữ liệu vector nhúng tách biệt Zero-PII**, đi kèm hạ tầng **Backend Zero-Knowledge Sync & Web Admin MLOps** tối giản.

### 2.2 Mục tiêu cụ thể (SMART Objectives)
1. **Xây dựng bộ dữ liệu ẩn danh chuẩn hóa (`EdgeFin-VN-FinNotif`):** Tổng hợp và tăng cường `>= 10.000` mẫu thông báo giao dịch, tin nhắn SMS và nhiễu (OTP, quảng cáo) từ `>= 12` ngân hàng & ví điện tử tại Việt Nam; áp dụng quy trình xóa PII bắt buộc và tách riêng **02 ngân hàng chưa từng xuất hiện trong tập huấn luyện (`Unseen-Bank Holdout`: Sacombank, TPBank)** để chứng minh năng lực tổng quát hóa vượt trội so với Regex.
2. **Xây dựng kiến trúc thu nhận sự kiện bền bỉ không Polling:** Triển khai `NotificationListenerService` (Kotlin) kết hợp hàng đợi bền vững `WorkManager (setExpedited)`, cơ chế khử trùng lặp `SHA-256` trong cửa sổ `120 giây`, tự động gộp chuyển khoản nội bộ giữa các ví cá nhân, và trình hướng dẫn cấu hình sống sót theo từng hãng OEM (`Xiaomi`, `Samsung`, `Oppo`).
3. **Huấn luyện, lượng tử hóa và triển khai 04 Mô-đun AI On-Device thích ứng phần cứng:**
   - **AI Module 1:** Phân tích & phân loại thông báo 2 tầng (Stage 1 Gatekeeper `INT8 ONNX` `< 15 ms`; Stage 2 LoRA `Qwen2.5-0.5B` / `Qwen3-0.6B` `GGUF Q4_K_M` + **GBNF Grammar** đảm bảo `100%` JSON hợp lệ cho **Tier A >= 6 GB RAM**, và nhánh dự phòng `PhoBERT`/`XLM-R INT8` cho **Tier B 4 GB RAM** + On-Device Active Learning 1 chạm).
   - **AI Module 2:** Trợ lý tài chính tiếng Việt **100% Offline Hybrid RAG** kết hợp `ObjectBox HNSW` (`0B PII`) và truy vấn **SQL xác định trên `SQLCipher`** (loại bỏ hoàn toàn ảo giác cộng trừ số học của LLM).
   - **AI Module 3:** Phát hiện chi tiêu bất thường (`Isolation Forest ONNX` + `Modified Z-Score 60 ngày` + chống trừ tiền trùng `10 phút`) và dự báo số dư cuối tháng / hạn mức chi an toàn mỗi ngày (`LightGBM` / `Holt-Winters ONNX`).
   - **AI Module 4:** Nhập liệu đa phương thức ngoại tuyến cho khoản chi tiền mặt bằng **OCR hóa đơn** (`Google ML Kit`) và **Giọng nói tiếng Việt offline** (`sherpa-onnx zipformer-vi`).
4. **Đảm bảo kiến trúc Privacy-by-Design & Zero-Knowledge Backup:** Lưu trữ cục bộ bằng `SQLCipher (AES-256)` khóa phần cứng qua `Android Keystore (TEE/StrongBox)`, tách vector `0B PII`, hoạt động đầy đủ không cần đăng nhập; cung cấp sao lưu đa thiết bị tùy chọn mã hóa đầu cuối (`Argon2id` dual-branch + `AES-256-GCM`) và cổng **Web Admin MLOps** phân phối model OTA xác thực `SHA-256`.
5. **Hoàn thiện trải nghiệm UI/UX đạt chuẩn sản phẩm:** Triển khai đầy đủ Design System **Obsidian Dark & Porcelain Light Liquid-Glass** (`Flutter Impeller FragmentProgram` cho Tier A và `BackdropFilter` cho Tier B) với 4 tab cốt lõi, Logo V5, 25 Phosphor Icons và hệ thống kiểm định định lượng minh bạch.

---

## 3. PHẠM VI ĐỀ TÀI (PROJECT SCOPE)

### 3.1 Trong phạm vi thực hiện (In-Scope)
- **Nền tảng ứng dụng di động:** Hệ điều hành **Android** (`minSdk 26` / Android 8.0 đến `targetSdk 36` / Android 16), hỗ trợ 2 phân tầng thiết bị **Tier A (`>= 6 GB RAM`)** và **Tier B (`4 GB RAM`, ví dụ Helio G99)**.
- **Nghiệp vụ tài chính cá nhân đa tài khoản:** Quản lý song song nhiều tài khoản ngân hàng cá nhân (`VCB`, `TCB`, `MB`, `BIDV`, `VietinBank`, `ACB`, `TPBank`, `VPBank`, `Sacombank`...), ví điện tử (`MoMo`, `ZaloPay`, `ShopeePay`) và ví `Tiền mặt`; tự động nhận diện và loại trừ **chuyển khoản nội bộ** khỏi tổng chi tiêu; quản lý 12 danh mục chuẩn, ngân sách theo danh mục, hóa đơn định kỳ và mục tiêu tiết kiệm.
- **Hệ thống AI cục bộ & Dữ liệu:** Toàn bộ vòng đời Dataset `EdgeFin-VN-FinNotif`, huấn luyện LoRA/QLoRA, lượng tử hóa `ONNX INT8` / `GGUF Q4_K_M`, biên dịch `llama.cpp` Android NDK r27+ (Arm KleidiAI), tích hợp `ObjectBox HNSW`, `ML Kit OCR` và `sherpa-onnx`.
- **Hạ tầng hỗ trợ (Backend & Web Admin):** Backend `FastAPI + PostgreSQL 17` quản lý tài khoản tùy chọn, lưu trữ blob mã hóa `Zero-Knowledge`, phát hành mô hình AI OTA theo tầng RAM (`SHA-256`) và phân phối danh sách whitelist ngân hàng dạng JSON; Web Admin `React + TypeScript` quản trị OTA, bank schema và telemetry hiệu năng ẩn danh (opt-in).
- **Kiểm thử & Kiểm toán:** Bộ unit/integration/E2E test tự động (CI GitHub Actions), đối chứng thực nghiệm `Regex Baseline` vs `Tier B ONNX` vs `Tier A GGUF+GBNF`, kiểm toán rò rỉ mạng `0 bytes` bằng Wireshark/Proxy và đo RAM/pin trên máy thật.

### 3.2 Ngoài phạm vi thực hiện (Out-of-Scope)
- **KHÔNG làm ví chung, quỹ nhóm, chia tiền nhóm (Group Wallets / Bill Splitting):** Đề tài tập trung 100% vào bài toán chi tiêu cá nhân đa tài khoản nhằm giữ trọn vẹn nguyên tắc *Privacy-First* và tránh phân tán nguồn lực của nhóm 03 thành viên SE.
- **KHÔNG tích hợp trực tiếp Open Banking API, thanh toán chuyển tiền hay đăng nhập hộ ngân hàng:** App chỉ đọc thụ động thông báo do người dùng cấp quyền cục bộ trên Android.
- **KHÔNG phát hành phiên bản iOS:** Do cơ chế `NotificationListenerService` ở tầng hệ điều hành là đặc thù của Android; iOS không cung cấp API cho ứng dụng bên thứ ba đọc thông báo hệ thống của ứng dụng ngân hàng khác.
- **KHÔNG gửi văn bản tài chính thô lên bất kỳ Cloud LLM API nào** (OpenAI, Claude, Gemini API) ở bất kỳ kịch bản vận hành nào.

---

## 4. GIẢI PHÁP DỰ KIẾN (PROPOSED SOLUTION & ARCHITECTURE)

### 4.1 Kiến trúc tổng thể hệ thống

```mermaid
flowchart TD
    SRC["Thong bao Ngan hang / Vi dien tu / SMS"] --> NLS["Android NotificationListenerService (Kotlin)"]
    NLS --> WM["Dynamic Whitelist + WorkManager Queue (setExpedited)"]
    WM --> DEDUP["SHA-256 120s Dedup + Internal Transfer Reconciler"]
    DEDUP --> G1["AI Module 1 - Stage 1: Gatekeeper ONNX INT8 (< 15ms)"]
    G1 -->|"OTP / Quang cao / Nhieu"| DROP["Loai bo cuc bo"]
    G1 -->|"Giao dich tai chinh"| G2["AI Module 1 - Stage 2: Tier A Qwen2.5 GGUF+GBNF / Tier B PhoBERT INT8"]
    CASH["Chi tien mat: ML Kit OCR & sherpa-onnx Voice"] --> G2
    G2 --> DB["SQLCipher AES-256 (Khoa Android Keystore TEE)"]
    G2 --> VEC["AI Module 2: multilingual-e5-small INT8 -> ObjectBox HNSW (0B PII)"]
    DB --> M3["AI Module 3: Isolation Forest Anomaly + LightGBM Forecast (ONNX)"]
    DB --> RAG["AI Module 2: Offline Hybrid RAG (SQL xac dinh + Vector HNSW)"]
    VEC --> RAG
    DB -.->|"Tuy chon Zero-Knowledge Sync (Argon2id + AES-256-GCM)"| BE["FastAPI + PostgreSQL 17 Backend"]
    ADM["Web Admin MLOps (React + TypeScript)"] --> BE
    BE -.->|"OTA Model SHA-256 + Bank Whitelist JSON"| WM
```

### 4.2 Luồng xử lý sự kiện & Kiến trúc Zero-PII

```mermaid
sequenceDiagram
    participant OS as Android OS / Bank App
    participant KT as Kotlin NLS + WorkManager
    participant AI as On-Device AI (ONNX / llama.cpp)
    participant SQL as SQLCipher (AES-256)
    participant OBX as ObjectBox HNSW (0B PII)

    OS->>KT: onNotificationPosted (Bank Alert)
    KT->>KT: Check Package Whitelist & SHA-256 (120s)
    KT->>AI: Stage 1 Gatekeeper INT8 (< 15ms)
    AI-->>KT: is_financial = true
    KT->>AI: Stage 2 SLM Q4_K_M + GBNF Grammar
    AI-->>KT: Strict JSON (amount, direction, merchant, category, internal)
    KT->>SQL: Save Encrypted Transaction & Reconcile Internal Transfer
    KT->>OBX: Index {tx_uuid, embedding[384]} ONLY (0B PII)
```

### 4.3 Chi tiết kỹ thuật các thành phần cốt lõi (Đã đối chiếu chuẩn API mới nhất)

1. **Tầng thu nhận sự kiện Android bền bỉ (`Kotlin`):**
   - `EdgeFinNotificationListener` lọc gói theo `bank_whitelist.json`, lập tức đẩy sang `WorkManager` với `setExpedited(OutOfQuotaPolicy.RUN_AS_NON_EXPEDITED_WORK_REQUEST)` để không chặn binder thread.
   - Cơ chế Watchdog (`ExistingPeriodicWorkPolicy.UPDATE`) kiểm tra kết nối dịch vụ định kỳ và trình hướng dẫn OEM theo `Build.MANUFACTURER` (Xiaomi *Autostart/No restrictions*, Samsung *Never auto-sleeping apps*, Oppo *Auto-launch*).
2. **AI Module 1 — Trích xuất & Phân loại 2 tầng thích ứng RAM:**
   - **Stage 1 Gatekeeper (`ONNX INT8`):** Loại bỏ > 75% thông báo rác/OTP trong `< 15 ms` trước khi đánh thức Stage 2.
   - **Stage 2 Tier A (`>= 6 GB RAM`):** Fine-tune LoRA `Qwen2.5-0.5B-Instruct` / `Qwen3-0.6B` sang `GGUF Q4_K_M` (~390–440 MB), biên dịch `llama.cpp` qua **Android NDK r27+** với cờ chính thức `-DANDROID_ABI=arm64-v8a -DGGML_CPU_KLEIDIAI=ON -DGGML_NATIVE=OFF -DLLAMA_OPENSSL=OFF` (tăng tốc kernel ARM KleidiAI), ràng buộc cấu trúc bằng C API `llama_sampler_init_grammar()` (sinh từ JSON Schema qua `json_schema_to_grammar`) đảm bảo **100% JSON hợp lệ về mặt toán học**.
   - **Stage 2 Tier B (`4 GB RAM`):** Tự động chọn mô hình `PhoBERT` / `XLM-R` lượng tử hóa `INT8 ONNX` (`< 220 MB RAM`) giúp máy yếu như Helio G99 vẫn chạy mượt không bị Android LMK kill.
   - **Active Learning cục bộ:** Chỉnh sửa danh mục 1 chạm của người dùng được lưu vào bảng quy tắc thích nghi cục bộ (`active_learning_rules`) giúp cá nhân hóa tức thì không cần gửi dữ liệu lên server.
3. **AI Module 2 — Embedded Vector DB & Hybrid Offline RAG:**
   - Tách cứng **Zero-PII Split**: `ObjectBox` (`@HnswIndex`, `indexingSearchCount = 128`, `DistanceType.cosine`) chỉ chứa `{tx_uuid, Float32List[384]}` do `multilingual-e5-small INT8 ONNX` tạo ra; mọi thông tin nhạy cảm nằm trọn trong `SQLCipher`.
   - **Chống ảo giác số học:** Bộ định tuyến câu hỏi tách truy vấn định lượng (`SUM`, `GROUP BY`, lọc ngày/tài khoản, loại trừ chuyển nội bộ) sang **SQL xác định trên `SQLCipher`**, kết hợp tìm kiếm ngữ nghĩa HNSW, rồi mới tổng hợp câu trả lời tiếng Việt tự nhiên — chạy hoàn toàn ở **Chế độ Máy bay**.
4. **AI Module 3 — Phát hiện bất thường & Dự báo dòng tiền:**
   - Bất thường 3 lớp: phát hiện trừ tiền trùng `<= 10 phút` + `Rolling Modified Z-Score` 60 ngày (`|M_i| > 3.5`) + `Isolation Forest (ONNX)`.
   - Dự báo số dư cuối tháng và **ngân sách an toàn mỗi ngày** bằng `LightGBM` / `Holt-Winters` xuất sang `ONNX`.
5. **AI Module 4 — Nhập liệu đa phương thức ngoại tuyến cho Tiền mặt:**
   - Quét hóa đơn bán lẻ bằng `Google ML Kit Text Recognition` (kèm bộ hậu xử lý tìm đúng dòng `TỔNG CỘNG / THANH TOÁN`).
   - Nhập giọng nói tiếng Việt offline bằng `sherpa-onnx` (`zipformer-vi INT8`) kèm bộ chuẩn hóa cách nói tự nhiên (*"45 nghìn"*, *"2 triệu rưỡi"*) rồi đưa thẳng vào AI Module 1.
6. **Bảo mật & Sao lưu Zero-Knowledge tùy chọn:**
   - Chế độ mặc định **Offline 100%, không cần đăng nhập**.
   - Khi người dùng bật Sync đa thiết bị (Email/Password + tùy chọn PIN 6 số), client dùng `Argon2id` tách 2 khóa độc lập (`auth_key` xác thực với FastAPI, `enc_key` giữ trên thiết bị để mã hóa snapshot `AES-256-GCM`). PostgreSQL 17 chỉ lưu ciphertext mù (`ciphertext_b64`, `iv_b64`, `salt_b64`, `version`).
7. **Hệ thống giao diện UI/UX (`Obsidian Dark` & `Porcelain Light Liquid-Glass`):**
   - Triển khai theo chuẩn `docs/DESIGN.md` (đã kiểm chứng trên prototype WebGL trực tiếp): tỉ lệ màu `60–28–8–4`, Logo chính thức **V5 (`Architectural Blade E + Emerald Dot`)**, 25 **Phosphor Icons**, 4 tab Floating Dock cố định, Opaque Glass Frost Launch Splash.
   - Trên Flutter, kiểm tra runtime `ui.ImageFilter.isShaderFilterSupported` để chạy **Impeller `FragmentProgram` / `ImageFilter.shader`** (Tier A, bắt buộc chặn cận dưới `max(base, 1e-4)` chống lỗi `NaN` đen lõi card) và tự hạ cấp sang `BackdropFilter` (Tier B 4 GB RAM) giữ mượt 60fps.

### 4.4 Bảng đối chiếu công nghệ lựa chọn (kèm ví dụ thực tiễn)

| Phân hệ | Công nghệ chọn | Phương án loại trừ & Ví dụ thực tiễn chứng minh |
| :--- | :--- | :--- |
| **Mobile App & Native** | Flutter 3.x (Impeller) + Kotlin Android | **Loại trừ thuần Rust UI (`Dioxus`/`Slint`):** Hệ sinh thái UI mobile của Rust thiếu thư viện chuẩn cho `NotificationListenerService`, `WorkManager` và bộ gõ tiếng Việt IME. *Ví dụ thực tiễn:* Với Flutter + Kotlin, nhóm chỉ mất ~1 tuần để dựng cầu nối `EventChannel` từ `NotificationListenerService` lên giao diện Liquid-Glass 60fps cùng `sqflite_sqlcipher` và `objectbox` có sẵn SDK chính chủ, thay vì tự viết FFI/JNI thủ công cho từng thành phần hệ thống. |
| **On-Device SLM Runtime** | `llama.cpp` (NDK r27+, KleidiAI, GBNF) + `ONNX Runtime Mobile` | **Loại trừ Cloud LLM API & Regex thuần:** *Ví dụ thực tiễn:* Với thông báo từ ngân hàng mới chưa có trong tập train `"TPB: TK xx8812 -45.000 VND. ND: ck tra tien bbh sang nay"`, bộ Regex sẽ vỡ cú pháp hoặc gắn nhãn `Khác`; Cloud LLM API sẽ làm lộ số dư lên mạng và chết hoàn toàn khi mất 4G/Wi-Fi. Ngược lại, EdgeFin dùng `Qwen2.5-0.5B Q4_K_M + GBNF` chạy offline trả về đúng JSON `{"amount_vnd": 45000, "direction": "debit", "merchant": "Bún bò Huế", "category": "Ăn uống"}` trong ~650 ms (hoặc `PhoBERT INT8` trong `< 350 ms` trên máy 4 GB RAM). |
| **Local DB & Vector Store** | `SQLCipher (AES-256)` + `ObjectBox HNSW` (Zero-PII Split) | **Loại trừ lưu văn bản thô vào Vector DB:** *Ví dụ thực tiễn:* Nếu lưu trực tiếp text `"Highlands Coffee -65.000 ₫"` vào file Vector DB chưa mã hóa, kẻ tấn công trích xuất bộ nhớ máy có thể đọc sạch lịch sử chi tiêu. Nhờ kiến trúc Zero-PII Split, file `ObjectBox` của EdgeFin chỉ chứa `{tx_uuid: "a91f...", vec: [0.021, -0.14, ...]}` — hoàn toàn vô nghĩa nếu không có khóa giải mã `SQLCipher` được bảo vệ bởi chip phần cứng Android Keystore TEE. |
| **Backend & Web Admin** | `FastAPI` + `SQLAlchemy 2.0` + `PostgreSQL 17` + `React/TS` + `Docker` | **Loại trừ đồng bộ Plaintext hoặc chỉ lưu file thủ công:** *Ví dụ thực tiễn:* Nếu chỉ xuất file backup hoặc cắm dây C-to-C, khi người dùng bị rơi vỡ máy cũ sẽ mất sạch dữ liệu do khóa `Android Keystore` gắn cứng theo thiết bị; còn đồng bộ plaintext thì server đọc được mọi giao dịch. Với FastAPI + Zero-Knowledge Sync, bảng `vault_blobs` trên PostgreSQL chỉ lưu chuỗi mã hóa mù (`ciphertext_b64: "9xK2mP..."`, `iv_b64: "4aQ1..."`); khi đổi máy mới, user chỉ cần đăng nhập Email + Mật khẩu + PIN 6 số để khôi phục 100% dữ liệu. |

---

## 5. SẢN PHẨM ĐẦU RA (DELIVERABLES)

| STT | Nhóm sản phẩm | Mô tả chi tiết bàn giao | Thời điểm hoàn thiện |
| :-: | :--- | :--- | :---: |
| 1 | **Tài liệu kỹ thuật & Báo cáo KLTN** | Đề cương chi tiết; **Report 1** (Project Introduction), **Report 2** (Project Management Plan), **Report 3** (SRS), **Report 4** (SDD tổng thể & chi tiết), **Report 5** (STD + Test Cases + Test Results), **Report 6–7** (Báo cáo KLTN hoàn chỉnh), User Manual, Slide bảo vệ & Báo cáo giải trình HĐ 1.1. | Xuyên suốt (`08/01` → `09/04/2027`) |
| 2 | **Bộ dữ liệu `EdgeFin-VN-FinNotif`** | Tập dữ liệu `>= 10.000` mẫu thông báo tài chính VN đã ẩn danh PII (`train / val / test / unseen_bank_test`), kèm script ẩn danh và bộ benchmark so sánh Regex vs AI. | Review 1 (`22/01`) → Review 2 (`19/02`) |
| 3 | **Bộ mô hình AI lượng tử hóa** | Stage 1 Gatekeeper (`INT8 ONNX`), Stage 2 Tier A (`Qwen2.5-0.5B` / `Qwen3-0.6B` `GGUF Q4_K_M` + `edgefin_tx.gbnf`), Tier B (`PhoBERT/XLM-R INT8 ONNX`), Embedding (`multilingual-e5-small INT8 ONNX`), Anomaly (`Isolation Forest ONNX`), Forecast (`LightGBM ONNX`), Voice (`sherpa-onnx zipformer-vi`). | Review 2 (`19/02`) → HĐ 1.1 (`19/03`) |
| 4 | **Ứng dụng di động Android (`APK Release`)** | File cài đặt Android hoàn chỉnh tích hợp Event-Driven Listener, 4 Mô-đun AI On-Device, SQLCipher + ObjectBox Zero-PII, Obsidian Dark & Porcelain Light Liquid-Glass UI, OEM Wizard và Zero-Knowledge Sync tùy chọn. | Review 2 (`19/02`) → HĐ 1.1 (`19/03`) |
| 5 | **Backend API & Web Admin MLOps** | Source code `FastAPI + PostgreSQL 17` đóng gói `Docker Compose` (JWT Auth, ZK Vault Sync, OTA Model Registry SHA-256, Bank Whitelist Schema, Anonymous Telemetry) và giao diện `React/TS` Web Admin. | Review 2 (`19/02`) → HĐ 1.1 (`19/03`) |
| 6 | **Hồ sơ kiểm thử & Bằng chứng bảo mật** | Bộ unit/integration/E2E tests xanh trên GitHub Actions CI, Báo cáo Benchmark Tier A vs Tier B (`4 GB RAM Helio G99`), log kiểm toán Wireshark `0 bytes` rò rỉ mạng và video demo dự phòng `1080p60`. | HĐ 1.1 (`19/03`) → HĐ 1.2 (`09/04`) |

---

## 6. TIÊU CHÍ NGHIỆM THU (ACCEPTANCE CRITERIA & KPIS)

Hệ thống được nghiệm thu khi đạt đồng thời **100% các tiêu chí định lượng (AI & Hiệu năng)** và **tiêu chí chức năng/bảo mật** sau:

### 6.1 Tiêu chí nghiệm thu AI & Hiệu năng hệ thống (Quantitative KPIs)

| Hạng mục kiểm định | Chỉ số đo (Metric) | Ngưỡng đạt | Phương pháp đo kiểm & Bằng chứng |
| :--- | :--- | :---: | :--- |
| **AI Module 1 — Stage 1 Gatekeeper** | Binary F1-Score & Độ trễ | `F1 >= 97%`, `< 15 ms` | Chạy `benchmark_ie.py` trên tập test chứa cả giao dịch thật và OTP/quảng cáo. |
| **AI Module 1 — Stage 2 Extractor** | Amount & Direction Exact Match | `>= 98%` | Đo trên cả tập Test chuẩn và tập **Unseen-Bank Holdout** (Sacombank, TPBank). |
| **AI Module 1 — Auto-Categorizer** | Category Macro-F1 (12 danh mục) | `>= 88%` | So sánh đối chứng vượt trội so với `Regex Baseline` trên memo không dấu/viết tắt. |
| **AI Module 1 — JSON Reliability** | Structural JSON Validity Rate | **`100%`** | Kiểm chứng qua GBNF grammar constraints (`llama_sampler_init_grammar`). |
| **AI Module 2 — Hybrid Offline RAG** | Deterministic SQL Exactness | `>= 95%` | Chạy 50 câu hỏi tiếng Việt ở **Chế độ Máy bay**; đối chiếu kết quả cộng trừ với DB gốc. |
| **AI Module 3 — Anomaly Detection** | Anomaly F1-Score | `>= 85%` | Đánh giá trên kịch bản trừ tiền trùng 10 phút & đột biến chi tiêu bơm nhân tạo. |
| **AI Module 3 — Cash-Flow Forecast** | Forecast MAPE | `<= 12%` | Đánh giá sai số dự báo số dư cuối tháng trên chuỗi dữ liệu 90 ngày. |
| **Độ trễ suy luận On-Device** | End-to-End Parse Latency | `<= 500 ms` (Tier B) / `<= 1.2 s` (Tier A) | Đo trực tiếp trên thiết bị Android thật (`4 GB RAM Helio G99` và `8 GB+ RAM`). |
| **Tiêu thụ Pin & Độ ổn định nền** | Pin 24h & Tỷ lệ rớt/trùng giao dịch | `< 1.5%/ngày`, `0` ghi đúp | Đo bằng Android Battery Historian; bắn trùng thông báo trong 120s không sinh bản ghi kép. |
| **Độ mượt UI/UX** | Frame Rate & Zero Shader Artifacts | `60 fps`, `0` lỗi NaN / tràn chữ | Kiểm tra Impeller Tier A & `BackdropFilter` Tier B ở cả Obsidian Dark & Porcelain Light. |

### 6.2 Tiêu chí nghiệm thu Quyền riêng tư & An toàn thông tin (Zero-Tolerance)
1. **Rò rỉ dữ liệu tài chính thô = `0 bytes`:** Kiểm toán bắt gói tin bằng Wireshark / Charles Proxy trong suốt phiên hoạt động Offline khẳng định không có bất kỳ request nào chứa nội dung tin nhắn ngân hàng rời khỏi thiết bị.
2. **Hoạt động 100% ở Chế độ Máy bay:** Ghi nhận giao dịch mô phỏng, OCR hóa đơn, nhập giọng nói `sherpa-onnx`, xem phân tích và hỏi đáp Trợ lý AI hoạt động đầy đủ khi tắt hoàn toàn Wi-Fi/4G và chưa đăng nhập.
3. **Zero-PII Vector Split:** Mở kiểm tra thực thể `ObjectBox` khẳng định chỉ chứa `{tx_uuid, Float32List[384]}` — hoàn toàn không chứa tên thương hiệu, số tiền hay văn bản gốc.
4. **Zero-Knowledge Cloud Backup:** Kiểm tra trực tiếp bảng `vault_blobs` trên `PostgreSQL 17` chỉ chứa ciphertext `AES-256-GCM`; sửa 1 byte ciphertext làm giải mã báo lỗi xác thực tag ngay lập tức; đổi sang máy thứ 2 khôi phục lại đủ 100% dữ liệu khi nhập đúng mật khẩu.
5. **Toàn vẹn OTA:** File model `.onnx` / `.gguf` bị sửa đổi 1 bit sai mã `SHA-256` phải bị ứng dụng tự động từ chối nạp.

---

## 7. KẾ HOẠCH THỰC HIỆN (EXECUTION PLAN — KHỚP CHẶT TIMELINE KLTN SP27)

Dự án được quản trị chuyên nghiệp bằng quy trình **Spec-Driven Development (Get Shit Done — GSD v1.42.3)** chia thành **05 Phase** (14 Plans chạy song song theo Wave), ánh xạ trực tiếp vào **05 mốc cứng của Khoa SE — FUQN kỳ SP27**:

```mermaid
flowchart LR
    M1["08/01/2027: De cuong chi tiet (HD review nguoi)"] --> M2["22/01/2027: Review 1 (Phase 1 - Reports 1-4)"]
    M2 --> M3["19/02/2027: Review 2 (Phase 2 & 3 - Core AI, RAG, Sync, STD)"]
    M3 --> M4["19/03/2027: Hoi dong 1.1 (Phase 4 & 5 - Full App, Reports 1-7, Slides)"]
    M4 --> M5["09/04/2027: Hoi dong 1.2 (Chinh sua, Giai trinh & Bao ve chinh thuc)"]
```

### 7.1 Bảng tiến độ chi tiết theo 5 Mốc cứng SP27

| Mốc cứng FPT | Hạn nộp | Phase GSD | Nội dung công việc chính | Sản phẩm bàn giao tại mốc | Hình thức Review |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **Mốc 1: Đề cương chi tiết** | **08/01/2027** | Pre-Phase 1 | Chốt bài toán, mục tiêu, phạm vi (0 ví nhóm), kiến trúc 4 AI modules, Design System Dark/Light, tiêu chí nghiệm thu KPI và phân công 3 thành viên. | Tài liệu **Đề cương chi tiết** hoàn chỉnh + Repo nền tảng (`DESIGN.md`, `KNOWLEDGE_BASE.md`, GSD `.planning/`). | HĐ review nguội |
| **Mốc 2: Review 1** | **22/01/2027** | **Phase 1** *(Plans `01-01` → `01-03`)* | Dựng khung 4 phân hệ monorepo; hoàn thiện **Dataset v1 (`>= 5.000` mẫu sạch)** + PII scrubber + unseen-bank holdout + harness; dựng `SQLCipher` + Android Keystore + Kotlin `NotificationListenerService` + `WorkManager`; dựng FastAPI + PostgreSQL 17 JWT Auth + Docker + CI; viết đầy đủ tài liệu nền. | - **Report 1** (Project Introduction)<br>- **Report 2** (PMP Baseline)<br>- **Report 3** (SRS)<br>- **Report 4** (SDD — thiết kế tổng thể)<br>- Demo bắt noti lưu mã hóa SQLCipher. | HĐ review trực tiếp |
| **Mốc 3: Review 2** | **19/02/2027** | **Phase 2 & Phase 3** *(Plans `02-01` → `03-03`)* | Mở rộng Dataset `>= 10.000` mẫu; huấn luyện & xuất **AI Module 1** (Gatekeeper INT8, LoRA `Qwen2.5` GGUF+GBNF, Tier B PhoBERT); tích hợp ONNX/`llama.cpp` NDK + `SHA-256` 120s dedup + gộp nội bộ + Active Learning; hoàn thiện **AI Module 2** (ObjectBox 0B PII + Offline Hybrid RAG) & **AI Module 3** (Anomaly + Forecast); hoàn thiện OTA Registry API, Bank Schema API & Zero-Knowledge Sync API; viết SDD chi tiết & STD. | - **Report 1–3** cập nhật<br>- **Report 4** (SDD — thiết kế chi tiết)<br>- **Report 5** (STD: kế hoạch kiểm thử, test cases, kết quả ban đầu)<br>- **Source Code** tích hợp lõi AI + Mobile + Backend<br>- Báo cáo tiến độ thực tế vs PMP. | HĐ review trực tiếp |
| **Mốc 4: Hội đồng 1.1** | **19/03/2027** | **Phase 4 & Phase 5 (`05-01`)** *(Plans `04-01` → `05-01`)* | Hoàn thiện **AI Module 4** (ML Kit OCR + `sherpa-onnx` Voice VN); hoàn thiện toàn bộ giao diện **Obsidian Dark & Porcelain Light Liquid-Glass** (Impeller shader + Tier B fallback, Glass Frost Splash, 12 animations, OEM Battery Wizard); hoàn thiện Web Admin MLOps + Playwright E2E; chạy Full Benchmark (Regex vs Tier B vs Tier A) + đo máy thật 4GB/8GB + kiểm toán Wireshark `0B`. | - **Sản phẩm hoàn thiện** đúng phạm vi<br>- **Source Code & Software Package** (`APK Release` + Docker)<br>- **Báo cáo KLTN đầy đủ (Report 1–7)**<br>- Kết quả kiểm thử hệ thống & Benchmark KPI<br>- **Slide bảo vệ**. | HĐ review trực tiếp |
| **Mốc 5: Hội đồng 1.2** | **09/04/2027** | **Phase 5 (`05-02`)** | Tiếp thu và chỉnh sửa toàn bộ góp ý kỹ thuật/tài liệu từ Hội đồng 1.1; kiểm thử hồi quy toàn diện; quay video dự phòng `1080p60` Chế độ Máy bay; diễn tập demo 10 phút + Q&A 15 phút; gắn tag `v1.0.0-defense`. | - **Sản phẩm & Báo cáo KLTN hoàn chỉnh** sau chỉnh sửa<br>- **Báo cáo giải trình** các nội dung đã chỉnh sửa<br>- **Hồ sơ nộp & Slide bảo vệ chính thức**. | HĐ review trực tiếp |

### 7.2 Quản trị rủi ro kỹ thuật trọng yếu (kèm tình huống thực tiễn)

| Rủi ro | Mức độ | Tình huống thực tiễn (Ví dụ) & Phương án phòng ngừa |
| :--- | :---: | :--- |
| **Tràn RAM / Crash SLM trên máy 4 GB RAM (Helio G99)** | Cao | *Ví dụ thực tiễn:* Điện thoại phổ thông 4 GB RAM (Redmi Note 13 / Helio G99) khi chạy nền Zalo + trình duyệt + app ngân hàng chỉ còn trống ~520 MB RAM; nếu ép nạp SLM 0.5B (~650 MB working set) sẽ bị Android `lmkd` ép đóng app ngay lập tức.<br>*Giải pháp:* Kiến trúc 2 tầng `DeviceTierSelector`: máy `< 6 GB RAM` tự động tải Tier B (`PhoBERT/XLM-R INT8`, `< 220 MB RAM`) và giải phóng session ngay sau khi parse xong. |
| **Android OEM (Xiaomi/Samsung/Oppo) kill dịch vụ bắt thông báo** | Cao | *Ví dụ thực tiễn:* Trên Xiaomi HyperOS, dịch vụ `PowerKeeper` tự tắt tiến trình nền sau 10 phút khóa màn hình, khiến thông báo thanh toán WinMart `-185.000 ₫` lúc 18:30 bị trì hoãn tới 19:15 mới tới app hoặc rơi mất.<br>*Giải pháp:* Dùng `WorkManager (setExpedited)` kết hợp đối chiếu dấu thời gian gốc `postTime` (`18:30`), Watchdog định kỳ và màn hình OEM Onboarding nhận diện `Build.MANUFACTURER` hướng dẫn bật *Autostart / Không hạn chế pin* 1 chạm. |
| **SLM nhỏ (< 1B) sinh sai cú pháp JSON hoặc cộng sai tiền** | Trung bình | *Ví dụ thực tiễn:* Khi không có GBNF, mô hình 0.5B dễ trả lời thừa chữ như `"Đây là kết quả: {amount: 65k}"` làm lỗi `jsonDecode`; hoặc khi hỏi *"Tháng 12 tiêu bao nhiêu tiền cà phê?"* trên 14 hóa đơn, LLM thuần hay cộng nhầm `890.000 ₫` thay vì `925.000 ₫`.<br>*Giải pháp:* Ép ngữ pháp cứng **GBNF (`llama_sampler_init_grammar`)** cho 100% JSON hợp lệ và giao toàn bộ phép tính `SUM/GROUP BY` cho **SQL xác định trên `SQLCipher`** (chính xác tuyệt đối `925.000 ₫`). |
| **Lệch chuẩn dữ liệu & xung đột khi ghép nối 3 thành viên** | Trung bình | *Ví dụ thực tiễn:* Luồng AI xuất trường `amount` kiểu chuỗi `"65000"` trong khi luồng Mobile mong đợi `amount_vnd` kiểu số nguyên `65000`, gây lỗi crash hàng loạt sát ngày Review 2.<br>*Giải pháp:* Khóa cứng JSON Schema (`ai-pipeline/configs/schema.json`) và OpenAPI contract ngay Phase 1; tách 3 luồng thư mục độc lập (`ai-pipeline/`, `mobile/`, `backend/ + web-admin/`) có kiểm thử tự động trên GitHub Actions ở mỗi PR. |

---

## 8. PHÂN CÔNG THÀNH VIÊN (TEAM WORKLOAD & RACI MATRIX)

Nhóm gồm **03 sinh viên ngành Kỹ thuật Phần mềm (SE)**, chia tải cân bằng (`34% / 33% / 33%`) theo **03 luồng độc lập** trong Phase 1–4 (tránh xung đột mã nguồn) và hợp nhất trong Phase 5 để kiểm định và bảo vệ:

### 8.1 Bảng phân công nhiệm vụ cụ thể

| Thành viên | Vai trò & Luồng sở hữu | Hạng mục công việc chịu trách nhiệm chính | Tỉ trọng |
| :--- | :--- | :--- | :---: |
| **Thành viên 1** *(Trưởng nhóm)* | **Trưởng nhóm**<br>Luồng `XX-01`: **On-Device AI Pipeline & Kiến trúc hệ thống** (`ai-pipeline/`) | - Quản trị tiến độ GSD, điều phối tích hợp & viết kiến trúc tổng thể (`Report 1`, `Report 2`, chương AI/Kiến trúc trong `SRS/SDD`).<br>- Xây dựng, ẩn danh PII và mở rộng bộ dữ liệu `EdgeFin-VN-FinNotif` (`>= 10.000` mẫu + Unseen-Bank Holdout).<br>- Huấn luyện, fine-tune LoRA, lượng tử hóa (`ONNX INT8` / `GGUF Q4_K_M` + GBNF) cho **AI Module 1** (Tier A & Tier B), **AI Module 2** (`e5-small` + Hybrid SQL RAG router), **AI Module 3** (`Isolation Forest` + `LightGBM` ONNX) và hậu xử lý **AI Module 4** (OCR/Voice VN).<br>- Xây dựng và chạy toàn bộ bộ Benchmark định lượng (so sánh Regex vs Tier B vs Tier A). | **34%** |
| **Thành viên 2** | **Thành viên**<br>Luồng `XX-02`: **Mobile Flutter, Native Android & Multimodal UX** (`mobile/`) | - Triển khai ứng dụng Flutter Clean Architecture theo `DESIGN.md` (**Obsidian Dark & Porcelain Light Liquid-Glass**, Impeller shader + Tier B fallback, Glass Frost Splash, 12 animations, Logo V5, 25 Phosphor Icons).<br>- Lập trình tầng Native Kotlin: `NotificationListenerService`, hàng đợi `WorkManager`, `SHA-256` 120s dedup, tự gộp chuyển khoản nội bộ, `EventChannel/MethodChannel` và OEM Battery Onboarding Wizard.<br>- Tích hợp `SQLCipher` + `Android Keystore TEE`, `ObjectBox HNSW (0B PII)`, cầu nối suy luận `ONNX Runtime Mobile` / `llama.cpp` NDK, Active Learning 1 chạm, `Google ML Kit OCR`, `sherpa-onnx` Voice và mã hóa client `Argon2id + AES-256-GCM`.<br>- Đo pin/RAM/FPS trên thiết bị Android thật (Tier A & Tier B) và đóng gói `APK Release`. | **33%** |
| **Thành viên 3** | **Thành viên**<br>Luồng `XX-03`: **Backend Zero-Knowledge Sync, Web Admin MLOps & QA** (`backend/`, `web-admin/`) | - Thiết kế và lập trình Backend `FastAPI + SQLAlchemy 2.0 + Alembic + PostgreSQL 17`: JWT Auth, Zero-Knowledge Vault Sync API (optimistic locking), OTA Model Registry API (`SHA-256` theo RAM tier), Dynamic Bank Whitelist Schema API và Opt-in Anonymous Telemetry API.<br>- Xây dựng cổng **Web Admin MLOps** (`React + TypeScript + Tailwind`) quản trị model OTA, bank whitelist và biểu đồ telemetry (Dark & Light theme).<br>- Thiết lập `Docker Compose`, `GitHub Actions CI/CD`, sở hữu **Report 5 (STD)**, bộ kiểm thử tự động (Unit/Integration/Playwright E2E) và thực hiện **Kiểm toán quyền riêng tư Wireshark `0 bytes` rò rỉ mạng**. | **33%** |

### 8.2 Ma trận trách nhiệm RACI theo từng nhóm sản phẩm
*(**R** = Responsible / Trực tiếp làm · **A** = Accountable / Chịu trách nhiệm duyệt cuối · **C** = Consulted / Phối hợp kỹ thuật · **I** = Informed)*

| Hạng mục / Deliverable | Thành viên 1 (AI & Arch) | Thành viên 2 (Mobile & Native) | Thành viên 3 (Backend & QA) |
| :--- | :---: | :---: | :---: |
| **Đề cương chi tiết & Report 1–2 (Intro, PMP)** | **R / A** | C | C |
| **Report 3–4 (SRS & SDD Tổng thể / Chi tiết)** | **A / R** *(AI & Arch)* | **R** *(Mobile & DB)* | **R** *(Backend & Web)* |
| **Dataset `EdgeFin-VN-FinNotif` & AI Modules 1–3** | **R / A** | C | I |
| **Mobile Flutter UI, Kotlin Listener, SQLCipher, ObjectBox, AI Module 4** | C | **R / A** | C |
| **Backend FastAPI, PostgreSQL 17, ZK Sync, OTA & Web Admin MLOps** | C | C | **R / A** |
| **Report 5 (STD), CI/CD, Security & Wireshark 0B Privacy Audit** | C | C | **R / A** |
| **Benchmark KPI, Báo cáo KLTN (Report 1–7) & Slide Bảo vệ** | **R / A** | **R** | **R** |
