# Phase 1 — Foundation, Monorepo Scaffold & Core Data Pipeline (Weeks 1 – 3)

> **Mục tiêu Phase 1:** Dựng xong khung 4 phân hệ (`mobile/`, `ai-pipeline/`, `backend/`, `web-admin/`), hoàn thành bộ dữ liệu nền `EdgeFin-VN-FinNotif` v1, lưu được giao dịch mã hóa `SQLCipher` từ Kotlin `NotificationListenerService` trên máy thật/emulator, và chạy được FastAPI + PostgreSQL 17 với JWT Auth.

## 1. Phân công Task chi tiết

### Phạm Trung Tín — AI Pipeline & Architecture (`P1-T*`)
- [ ] **`P1-T1` — Khởi tạo `ai-pipeline/` & Data Schema:** Tạo cấu trúc `ai-pipeline/{data,scripts,models,eval,configs}`, định nghĩa chuẩn JSON schema đầu ra (`amount_vnd`, `direction`, `balance_delta`, `merchant_normalized`, `category_12`, `is_internal_transfer`, `confidence`).
- [ ] **`P1-T2` — Thu thập & Sinh Dataset `EdgeFin-VN-FinNotif` v1 (`>= 5.000` mẫu đầu):** Gom mẫu thông báo biến động số dư + OTP + quảng cáo từ 12+ ngân hàng/ví VN (`VCB`, `TCB`, `MB`, `BIDV`, `VietinBank`, `ACB`, `TPBank`, `VPBank`, `Sacombank`, `MoMo`, `ZaloPay`, `ShopeePay`).
- [ ] **`P1-T3` — Bộ lọc Ẩn danh PII & Chia tập Unseen-Bank Holdout:** Viết script tự động xóa sạch số tài khoản thật / SĐT / tên cá nhân, tách `train / val / test / unseen_bank_test` (giữ 2 ngân hàng hoàn toàn mới ở tập holdout).
- [ ] **`P1-T4` — Thiết lập Benchmark Harness:** Viết `ai-pipeline/eval/benchmark_ie.py` tự tính `Gatekeeper F1`, `Amount/Direction Exact Match`, `Category Macro-F1`, `JSON Validity Rate`.

### Phạm Huỳnh Sum — Mobile Flutter & Android Native (`P1-S*`)
- [ ] **`P1-S1` — Khởi tạo `mobile/` Flutter Clean Architecture:** Tạo project Flutter (Android minSdk 26, targetSdk 36), tổ chức `lib/core/{theme,db,native}` và `lib/features/{dashboard,ledger,analytics,rag,vault}`, tích hợp `Riverpod`, `phosphor_flutter`, font `Hanken` + `Inter`.
- [ ] **`P1-S2` — Lớp lưu trữ Mã hóa `SQLCipher` + `Android Keystore`:** Tạo schema bảng `accounts`, `transactions`, `raw_notifications`, `budgets`, `active_learning_rules`; bọc khóa AES-256 qua Android Keystore (TEE).
- [ ] **`P1-S3` — Kotlin `NotificationListenerService` + `WorkManager` Queue:** Cài đặt `EdgeFinNotificationListener.kt` lọc theo whitelist package name, đẩy payload vào `WorkManager` (`setExpedited`) và phát sự kiện về Dart qua `EventChannel`.
- [ ] **`P1-S4` — Cài đặt Token Theme Dark & Light từ `docs/DESIGN.md`:** Viết `edgefin_tokens.dart` (Obsidian Dark + Porcelain Light) và bộ vỏ 4 tab Floating Dock chạy mượt.

### Lê Kiên Cường — Backend FastAPI, PostgreSQL & CI/CD (`P1-C*`)
- [ ] **`P1-C1` — Khởi tạo `backend/` FastAPI + PostgreSQL 17 + Alembic:** Thiết lập cấu trúc `backend/app/{api,core,models,schemas,services}`, kết nối SQLAlchemy 2.0 async, migration ban đầu cho `users`, `vault_blobs`, `ota_models`, `bank_schemas`.
- [ ] **`P1-C2` — Auth API (`Email + Password` + JWT Access/Refresh):** Cài đặt `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/me` với password hash `Argon2` phía server + pytest integration tests.
- [ ] **`P1-C3` — Docker & GitHub Actions CI:** Viết `docker-compose.yml` (FastAPI + PostgreSQL 17) và `.github/workflows/ci.yml` chạy `ruff`, `pytest`, `flutter analyze`, `npm run build` tự động.
- [ ] **`P1-C4` — Khởi tạo `web-admin/` (React + TypeScript + Tailwind):** Dựng khung trang đăng nhập Admin + Layout Dashboard theo `tokens.css` trong `docs/DESIGN.md`.

---

## 2. Exit Gate (Điều kiện Bắt buộc để Chốt Phase 1)
1. **AI:** `ai-pipeline/data/` có `>= 5.000` mẫu sạch (0 PII thật), `benchmark_ie.py` chạy pass trên mock predictor.
2. **Mobile:** App Android chạy thật bắt được thông báo thử nghiệm từ ADB/App test → ghi vào `SQLCipher` mã hóa → hiển thị ngay trên UI Flutter 4 tab.
3. **Backend:** `pytest` pass 100% cho toàn bộ Auth API; `docker-compose up` khởi động sạch không lỗi; GitHub Actions CI xanh.
4. **Cập nhật `TASK_STATE.md`** đánh dấu Phase 1 = `DONE`.
