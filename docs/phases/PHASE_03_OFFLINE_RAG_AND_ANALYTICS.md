# Phase 3 — Offline Hybrid RAG, Anomaly/Forecast & Zero-Knowledge Sync (Weeks 7 – 9)

> **Mục tiêu Phase 3:** Hoàn thiện **AI Module 2** (Trợ lý tài chính tiếng Việt 100% Offline ở Chế độ Máy bay, không ảo giác số học), **AI Module 3** (Cảnh báo bất thường & Dự báo dòng tiền), và cơ chế sao lưu mã hóa đầu cuối **Zero-Knowledge** (`Argon2id + AES-256-GCM`).

## 1. Phân công Task chi tiết

### Phạm Trung Tín — AI Module 2 (Hybrid RAG) & Module 3 (Anomaly/Forecast) (`P3-T*`)
- [ ] **`P3-T1` — Export Embedding `multilingual-e5-small` sang `ONNX INT8`:** Kiểm thử chất lượng tìm kiếm ngữ nghĩa tiếng Việt có dấu & không dấu (`384-D` cosine similarity).
- [ ] **`P3-T2` — Thiết kế Hybrid RAG Router & Deterministic SQL Templates:** Xây dựng bộ định tuyến câu hỏi tiếng Việt (tổng chi theo danh mục/thời gian, so sánh tài khoản, tìm giao dịch mờ, dự báo) → sinh truy vấn SQL xác định chạy trên `SQLCipher`, đạt `SQL Exactness >= 95%`.
- [ ] **`P3-T3` — Train & Export AI Module 3 (`Isolation Forest` + `LightGBM` ONNX):**
  - Anomaly: Duplicate 10 phút + Rolling Modified Z-Score 60 ngày + Isolation Forest (`skl2onnx`) → mục tiêu `F1 >= 85%`.
  - Forecast: LightGBM / Holt-Winters ONNX dự báo số dư cuối tháng & Daily Safe-to-Spend → mục tiêu `MAPE <= 12%`.

### Phạm Huỳnh Sum — ObjectBox Zero-PII, Offline Chat & Client Crypto (`P3-S*`)
- [ ] **`P3-S1` — Tích hợp `ObjectBox HNSW` (Zero-PII Split):** Chỉ lưu `{tx_uuid, embedding[384]}` vào ObjectBox; viết unit test khẳng định 0 byte PII (tên merchant, số tiền, nội dung gốc) tồn tại trong file ObjectBox DB.
- [ ] **`P3-S2` — Tích hợp Pipeline Offline Hybrid RAG lên Tab `Trợ lý AI`:** Chạy hoàn toàn ở **Chế độ Máy bay**, hiển thị minh bạch trace (`SQLCipher ms · ObjectBox HNSW ms · 0B Cloud`) và thẻ trích dẫn giao dịch gốc bấm mở được.
- [ ] **`P3-S3` — Tích hợp AI Module 3 lên Tab `Phân tích`:** Hiển thị KPI Dự báo cuối tháng, Ngân sách an toàn/ngày, thẻ Cảnh báo bất thường có nút `Xác nhận hợp lệ / Đánh dấu kiểm tra`, và biểu đồ cơ cấu chi tiêu (loại trừ chuyển nội bộ).
- [ ] **`P3-S4` — Client-Side Zero-Knowledge Crypto (`Argon2id` + `AES-256-GCM`):** Khi user tự chọn bật Sync, tách khóa `auth_key` / `enc_key` ngay trên máy, mã hóa snapshot SQLCipher thành ciphertext kèm IV/AuthTag trước khi gọi API.

### Lê Kiên Cường — Zero-Knowledge Sync Backend & Telemetry (`P3-C*`)
- [ ] **`P3-C1` — Zero-Knowledge Vault Sync API (`/api/v1/sync/vault`):** Lưu và phục hồi blob mã hóa theo version + optimistic locking (xử lý conflict đa thiết bị), xác minh server hoàn toàn không lưu khóa giải mã hay plaintext.
- [ ] **`P3-C2` — Opt-in Anonymous Benchmark Telemetry API:** Nhận thống kê hiệu năng ẩn danh (latency ms, RAM tier, JSON pass rate, zero financial text) để vẽ biểu đồ trên Web Admin.
- [ ] **`P3-C3` — Security Test Suite:** Viết pytest kiểm tra xác thực JWT, rate-limiting, kiểm thử tính toàn vẹn ciphertext (sửa 1 byte ciphertext → giải mã báo lỗi GCM tag ngay).

---

## 2. Exit Gate (Điều kiện Bắt buộc để Chốt Phase 3)
1. **Airplane Mode Test:** Bật Chế độ Máy bay trên điện thoại → hỏi 20 câu hỏi tiếng Việt (cộng tiền, so sánh ví, tìm giao dịch, kiểm tra bất thường) → đạt `SQL Exactness >= 95%`, 0 crash, 0 gọi mạng.
2. **KPI AI Module 3:** Anomaly `F1 >= 85%`, Cash-Flow Forecast `MAPE <= 12%`.
3. **Zero-Knowledge Sync:** Đăng nhập trên thiết bị thứ 2 → khôi phục đủ 100% sổ giao dịch bằng đúng mật khẩu; kiểm tra trực tiếp bảng `vault_blobs` trong PostgreSQL 17 chỉ thấy chuỗi ciphertext không đọc được.
4. **Cập nhật `TASK_STATE.md`** đánh dấu Phase 3 = `DONE`.
