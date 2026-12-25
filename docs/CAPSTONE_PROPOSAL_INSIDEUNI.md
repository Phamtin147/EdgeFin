# EdgeFin — Official Capstone Proposal (Spring 2027 — FPT University Quy Nhon)

> **Purpose**: Ready-to-submit Capstone Project registration package for `insideuni.fpt.edu.vn` and formal technical supplement for the Department of Software Engineering & Academic Affairs Office (Phòng Tổ chức & Quản lý Đào tạo — FUQN).  
> **Revision Note**: Upgraded with explicit, verifiable On-Device AI architecture, dataset curation, evaluation benchmarks, and balanced 03-member SE ownership to satisfy the faculty requirement for substantive AI integration in a 03-member SE team.

---

## 1. English Title

```text
EdgeFin: Privacy-First Personal Expense Management via On-Device AI and Event-Driven Notification Parsing
```

## 2. Abbreviations for Title

*(7 characters — complies with the `< 20` character limit)*

```text
EdgeFin
```

## 3. Vietnamese Title

```text
EdgeFin: Hệ thống quản lý chi tiêu cá nhân ưu tiên quyền riêng tư, ứng dụng AI trên thiết bị để phân tích thông báo theo sự kiện
```

## 4. Description (Copy-Paste Ready for `insideuni.fpt.edu.vn`)

```text
1. Problem Statement
Personal expense management applications in Vietnam suffer from high user abandonment due to tedious manual data entry. Existing automated alternatives face four critical technical barriers: (a) official Open Banking APIs are restricted or unavailable to individual developers; (b) cloud-based credential scraping or forwarding raw bank messages to third-party LLM APIs creates severe financial privacy and security risks; (c) continuous 24/7 background polling drains device batteries and drops transactions when Android OEM power managers throttle or delay notifications; and (d) rigid rule-based/regex parsers break whenever banks change notification formats and fail to semantically categorize noisy, diacritic-free Vietnamese transfer memos.

2. Proposed Solution
EdgeFin is a privacy-first, automated personal expense management system integrating event-driven native OS notification interception with a four-module On-Device AI engine and an embedded local Vector Database. Rather than depending on banking APIs or sending raw financial texts to cloud AI providers, EdgeFin passively captures banking, e-wallet, and SMS alerts via native OS events, buffers and deduplicates delayed alerts reliably, processes them locally through fine-tuned and quantized NLP/SLM and ML models, indexes transaction embeddings inside an encrypted on-device vector store, and delivers offline semantic RAG Q&A, real-time anomaly detection, and cash-flow forecasting directly on the user's device.

3. Core AI & Software Engineering Features
- Zero-API Event-Driven Transaction Capture: Native Android NotificationListenerService (Kotlin) paired with a durable local WorkManager queue, timestamp reconciliation, and SHA-256 deduplication window to guarantee zero transaction loss under OEM throttling without 24/7 polling, tracking expenses accurately across multiple personal bank accounts, e-wallets, and cash while automatically distinguishing internal transfers between the user's own accounts.
- AI Module 1 — Two-Stage On-Device Vietnamese Financial IE & Categorization:
  (a) Stage 1 Gatekeeper (quantized INT8 encoder, <15 ms) filters genuine financial transactions from OTP, promotional, and system alerts.
  (b) Stage 2 Structured Extractor & Categorizer: a custom LoRA/QLoRA fine-tuned compact SLM (e.g., Qwen2.5-0.5B / Qwen3-0.6B quantized to GGUF Q4_K_M with GBNF JSON grammar) alongside a lightweight PhoBERT/XLM-R multitask NER+Classifier fallback tier for low-RAM devices, extracting strict JSON (amount, direction, balance delta, normalized merchant, spending category, internal-transfer flag) from unstructured Vietnamese/bilingual messages.
  (c) On-Device Active Learning: user corrections are embedded into a local correction memory in the Vector DB so future similar memos adapt immediately without cloud retraining.
- AI Module 2 — Embedded Local Vector DB & Hybrid Offline Financial RAG Assistant: Quantized multilingual/Vietnamese embeddings (multilingual-e5-small INT8 ONNX) stored in an embedded ObjectBox HNSW Vector DB (storing only UUID + Float32 vectors, 0 bytes PII) paired with SQLCipher (AES-256 + Android Keystore). Combines deterministic local SQL aggregation (eliminating LLM arithmetic hallucinations) with semantic vector search and local SLM response synthesis for 100% offline Vietnamese financial Q&A (executable even in Airplane Mode).
- AI Module 3 — Real-Time Spending Anomaly Detection & Cash-Flow Forecasting: On-device Isolation Forest and rolling category/merchant Modified Z-Score detect duplicate charges, hidden subscriptions, and abnormal spending spikes, while a lightweight time-series forecasting model (LightGBM / Seasonal Exponential Smoothing) predicts end-of-month balance and budget burn-rate.
- AI Module 4 — Multimodal Hybrid Input AI for Cash Transactions: On-device Receipt OCR (Google ML Kit / PaddleOCR-lite) with layout-aware parsing and offline Vietnamese Voice-to-Transaction extraction (sherpa-onnx zipformer-vi) routed directly through AI Module 1, complemented by multi-account tracking, budgets, recurring bills, and savings goals.
- Zero-Knowledge Account Backup & MLOps Admin Portal: Fully usable offline without sign-in; optional client-side AES-256-GCM cross-device encrypted backup and restore using standard user account credentials plus an optional 6-digit Backup PIN (Argon2id dual-branch key derivation — no raw hashes or manual backup files for users to handle, while the server stores opaque ciphertext only). Paired with a Web Admin Portal acting as a lightweight MLOps Model Registry for versioned OTA model distribution (SHA-256 verified by device RAM tier), bank notification whitelist/fallback schemas, and benchmark monitoring.

4. Proposed Architecture, Models & Technologies
- Mobile & Native Event Interception: Flutter (Dart) with Native Android Kotlin (NotificationListenerService, WorkManager, SQLCipher, Android Keystore).
- Edge AI Training, Quantization & Runtime: Python 3.12, PyTorch, Hugging Face PEFT (LoRA/QLoRA), ONNX Runtime Mobile, llama.cpp (GGUF Q4_K_M + GBNF, NDK r27+), scikit-learn / LightGBM, Google ML Kit / PaddleOCR-lite, sherpa-onnx, and embedded ObjectBox HNSW Vector DB (Zero-PII split).
- Dataset & Evaluation Plan: Curated and synthetically augmented anonymized Vietnamese Financial Notification dataset (10,000+ samples across 12+ Vietnamese banks/e-wallets plus an unseen-bank holdout split). Verified via measurable KPIs: Gatekeeper F1 >= 97%, Amount/Direction Exact Match >= 98%, Category Macro-F1 >= 88%, Hybrid RAG SQL Exactness >= 95%, Anomaly F1 >= 85%, Forecast MAPE <= 12%, On-Device Latency <= 500 ms (encoder tier) / <= 1.2 s (SLM tier), and 0 bytes of raw financial text leaked to external servers.
- Backend & MLOps Web Admin: FastAPI, PostgreSQL 17, SQLAlchemy 2.0, Docker, React + TypeScript + Vite + Tailwind CSS, and GitHub Actions CI/CD.
```

## 5. Project Tags (10/10 Tags)

Enter each tag individually and press `Enter`:

1. `Personal Finance`
2. `Expense Management`
3. `On-Device AI`
4. `Edge AI`
5. `Vector Database`
6. `Mobile Application`
7. `NLP`
8. `Event-Driven`
9. `FinTech`
10. `Privacy-First`

## 6. Team Members (03 SE Students — Spring 2027)

| No. | Full Name | Student ID | Major | Email | Role |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | **Phạm Trung Tín** | `QE190087` | Software Engineering (SE) | `huhume147@gmail.com` | Team Leader — On-Device AI / NLP / Vector RAG / ML Forecasting |
| 2 | **Phạm Huỳnh Sum** | `QE190117` | Software Engineering (SE) | `sumhoathanh@gmail.com` | Mobile App / Native OS Event Listener / OCR & Voice Multimodal Input |
| 3 | **Lê Kiên Cường** | `HE191111` | Software Engineering (SE) | `cuongttgl1975@gmail.com` | Backend Zero-Knowledge E2E Sync / Bank Schema & OTA Model Registry / Web Admin MLOps / QA |

---

## 7. Defense & Review Q&A Brief (Chuẩn bị bảo vệ trước GVHD & Hội đồng FUQN)

### Q1: Nhóm 03 bạn đều là sinh viên SE, lấy cơ sở gì để đảm bảo làm tốt 4 hạng mục AI mà không cần ghép thêm sinh viên AI?
- **Trả lời**: Trọng tâm của EdgeFin là **Applied Edge AI Engineering** (xây dựng bộ dữ liệu, fine-tune LoRA/QLoRA trên kiến trúc pretrained chuẩn, lượng tử hóa INT8/Q4_K_M, tối ưu suy luận trên mobile, thiết kế Hybrid SQL + Vector RAG và đánh giá benchmark định lượng), không phải nghiên cứu phát minh thuật toán nền tảng mới. Trưởng nhóm trực tiếp phụ trách xuyên suốt toàn bộ vòng đời AI/MLOps từ tuần 1 đến tuần 14, có mốc kiểm chứng định lượng rõ ràng ngay tại Review 1 (Dataset + Baseline Benchmark) và Review 2 (Quantized On-Device Model + Offline RAG), đảm bảo 100% tính khả thi cho nhóm 3 thành viên SE.

### Q2: Tại sao không viết Regex cho từng ngân hàng mà phải dùng mô hình AI On-Device?
- **Trả lời**: Nhóm có xây dựng một **Regex Baseline** để so sánh đối chứng khoa học trong báo cáo KLTN. Regex chỉ nhanh với mẫu cố định đã biết trước, nhưng thất bại ở 3 điểm cốt lõi: (1) Vỡ parser ngay khi ngân hàng đổi cú pháp thông báo hoặc người dùng dùng ngân hàng mới (Unseen Bank Holdout); (2) Không thể suy luận ngữ nghĩa từ nội dung chuyển khoản tiếng Việt không dấu/viết tắt (`"ck tien tro t12"`, `"tra tien bun bo co Ba"`) để tự phân loại danh mục; (3) Không phân biệt linh hoạt được giao dịch chuyển khoản nội bộ (từ tài khoản của mình sang ví của mình) và các tin nhắn khuyến mãi có chứa số tiền. AI Module 1 giải quyết triệt để cả 3 bài toán này.

### Q3: Chạy SLM và Vector DB trực tiếp trên điện thoại có gây nặng máy, đầy RAM hoặc hao pin không?
- **Trả lời**: EdgeFin áp dụng **kiến trúc thích ứng 2 tầng thiết bị (Adaptive Device-Tier Architecture)** và **Event-Driven Execution**:
  - Không chạy polling 24/24; AI chỉ đánh thức trong vài trăm mili-giây khi OS đẩy sự kiện thông báo vào hàng đợi.
  - **Stage 1 Gatekeeper (< 15 ms)** loại bỏ ngay 70–80% thông báo rác/OTP trước khi gọi Stage 2.
  - **Tier A (RAM >= 6 GB)**: Chạy Quantized SLM `Q4_K_M` (`~350–450 MB`) cho cả IE và RAG hội thoại.
  - **Tier B (RAM < 6 GB)**: Tự động tải gói **Distilled Encoder INT8 (`< 80 MB`) + Vector kNN** từ OTA Model Registry, vẫn đảm bảo chạy 100% offline mượt mà mà không tràn RAM.

### Q4: LLM/RAG thuần thường bị sai số cộng trừ tài chính (arithmetic hallucination), EdgeFin xử lý thế nào?
- **Trả lời**: EdgeFin áp dụng **Hybrid SQL + Vector RAG**. Mọi phép tính số học (`SUM`, `AVG`, `COUNT`, lọc theo khoảng thời gian, so sánh tháng) đều được thực thi bằng câu truy vấn SQL xác định (deterministic) trên `SQLCipher`. Vector DB (`ObjectBox` HNSW — chỉ lưu `tx_uuid` + vector 384 chiều, 0 bytes PII) chịu trách nhiệm mở rộng ngữ nghĩa truy vấn (ví dụ hiểu `"đồ uống"` khớp với `Highlands`, `Phuc Long`, `tra sua`) để lọc đúng tập bản ghi, sau đó SLM chỉ tổng hợp câu trả lời tiếng Việt tự nhiên từ các con số chính xác đã tính sẵn.

### Q5: Nhóm lấy dữ liệu thông báo ngân hàng Việt Nam ở đâu để train model mà không vi phạm bảo mật?
- **Trả lời**: Nhóm sử dụng quy trình **3 nguồn dữ liệu sạch (Zero-PII Dataset Pipeline)**: (1) Thu thập mẫu cấu trúc thông báo công khai từ tài liệu/ảnh chụp ẩn danh của 12+ ngân hàng & ví điện tử phổ biến tại Việt Nam; (2) Áp dụng bộ lọc ẩn danh bắt buộc (`PII Masking`: thay toàn bộ số tài khoản, tên chủ tài khoản, mã giao dịch bằng token chuẩn hóa); (3) Sinh dữ liệu tăng cường đa dạng hóa (Synthetic Augmentation) với các biến thể không dấu, viết tắt, sai chính tả, tin nhắn rác/OTP và chia riêng tập **Unseen Bank Holdout** để kiểm chứng khả năng tổng quát hóa khách quan.

### Q6: Đã là On-Device Privacy-First thì tại sao vẫn có Backend, và đổi điện thoại thì người dùng có phải tự lưu file hay nhớ dãy hash không?
- **Trả lời**: Cắm dây C-to-C không tự chuyển được DB mã hóa vì khóa `SQLCipher` gắn cứng trong chip **Android Keystore** của máy cũ, đồng thời không xử lý được tình huống mất/hỏng máy. Do đó EdgeFin có một **Backend tối giản (`FastAPI + PostgreSQL 17`)** phục vụ đúng 2 bài toán thực tế: (1) **Sao lưu/đồng bộ đa thiết bị mã hóa đầu cuối Zero-Knowledge** — user chỉ cần đăng nhập Email + Mật khẩu và tùy chọn **Mã PIN 6 số** (tương tự sao lưu mã hóa của Zalo/WhatsApp/Bitwarden; `Argon2id` tách khóa cục bộ để mã hóa `AES-256-GCM` trước khi gửi lên server, không bao giờ bắt user nhớ dãy hash hay giữ file thủ công); (2) **Web Admin MLOps OTA Model Registry** để tải cập nhật file model AI (`.onnx`/`.gguf`) và cấu trúc ngân hàng fallback qua Wi-Fi có xác thực `SHA-256`. Phạm vi sản phẩm giữ 100% tập trung vào **chi tiêu cá nhân đa tài khoản** (không làm ví nhóm nhiều người dùng gây lệch trọng tâm Privacy-First).
