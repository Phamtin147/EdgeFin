# EdgeFin — Live Task State (`TASK_STATE.md`)

> **Quy tắc GSD (Chống Context Rot):** Mỗi khi bắt đầu phiên code mới (hoặc chuyển sang máy khác), chỉ cần đọc file này + file `PHASE_0X_*.md` tương ứng thay vì đọc lại toàn bộ lịch sử chat. Sau mỗi task hoàn thành, tick `[x]` trong file Phase và cập nhật bảng dưới đây.

## 1. Tổng quan Tiến độ 5 Phase (14 Tuần — Spring 2027)

| Phase | Tên Phase | Tuần | Trạng thái | Hoàn thành | File chi tiết |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Phase 0** | Proposal, Design System (`Obsidian & Porcelain Liquid-Glass`), V5 Logo, Dev/GPU Env | Pre-S1 | **DONE** | 100% | [`../DESIGN.md`](../DESIGN.md), [`../KNOWLEDGE_BASE.md`](../KNOWLEDGE_BASE.md) |
| **Phase 1** | Foundation, Monorepo Scaffold, Dataset v1, Native Listener Base & Auth API | W1 – W3 | **READY** | 0% | [`PHASE_01_FOUNDATION.md`](PHASE_01_FOUNDATION.md) |
| **Phase 2** | AI Module 1 (Gatekeeper + Qwen2.5 GGUF/GBNF + Tier B), Dedup & OTA API | W4 – W6 | PENDING | 0% | [`PHASE_02_CORE_AI_AND_CAPTURE.md`](PHASE_02_CORE_AI_AND_CAPTURE.md) |
| **Phase 3** | AI Module 2 (Offline Hybrid RAG), Module 3 (Anomaly & Forecast), ZK Sync | W7 – W9 | PENDING | 0% | [`PHASE_03_OFFLINE_RAG_AND_ANALYTICS.md`](PHASE_03_OFFLINE_RAG_AND_ANALYTICS.md) |
| **Phase 4** | AI Module 4 (OCR & Voice), Full Liquid-Glass UI (Dark/Light + 12 Animations) & Web Admin | W10 – W12 | PENDING | 0% | [`PHASE_04_MULTIMODAL_UI_AND_ADMIN.md`](PHASE_04_MULTIMODAL_UI_AND_ADMIN.md) |
| **Phase 5** | Tier A/B Benchmarks, 0B Privacy Audit, Thesis Report & Defense Rehearsal | W13 – W14 | PENDING | 0% | [`PHASE_05_BENCHMARK_QA_AND_DEFENSE.md`](PHASE_05_BENCHMARK_QA_AND_DEFENSE.md) |

---

## 2. Việc Tiếp theo Ngay lập tức (Next Concrete Actions — Phase 1)
- **Phạm Trung Tín (`QE190087` · Leader / AI — 34%):** Chạy `P1-T1` khởi tạo cấu trúc `ai-pipeline/` + sinh schema & 3.000 mẫu đầu tiên của `EdgeFin-VN-FinNotif` (đã ẩn danh PII + tách Unseen-Bank Holdout).
- **Phạm Huỳnh Sum (`QE190117` · Mobile — 33%):** Chạy `P1-S1` khởi tạo `mobile/` Flutter 3.50 + cấu hình `SQLCipher` + Android Keystore + khung Kotlin `NotificationListenerService`.
- **Lê Kiên Cường (`HE191111` · Backend / Web — 33%):** Chạy `P1-C1` khởi tạo `backend/` FastAPI + SQLAlchemy 2.0 + Alembic + PostgreSQL 17 + `docker-compose.yml` + Auth JWT API.

---

## 3. Quyết định Kiến trúc Đã Khóa (Do Not Re-Debate)
- **Phạm vi**: 100% chi tiêu cá nhân đa tài khoản (nhiều ngân hàng, ví điện tử, tiền mặt; tự gộp chuyển khoản nội bộ; **KHÔNG** có ví nhóm/chia tiền nhóm).
- **Privacy**: Chạy 100% Offline không cần đăng nhập; `SQLCipher (AES-256)` giữ dữ liệu nhạy cảm, `ObjectBox HNSW` chỉ giữ `{tx_uuid, embedding[384]}` (0B PII); Sync là tùy chọn theo chuẩn Zero-Knowledge (`Argon2id + AES-256-GCM`).
- **UI/UX**: **Obsidian Dark & Porcelain Light Liquid-Glass** (`docs/DESIGN.md`), Logo chính thức **V5 (`Architectural Blade E + Emerald Dot`)**, 25 **Phosphor Icons**, **0 emoji**, 4 tab Dock cố định (`Tổng quan`, `Phân tích`, `Trợ lý AI`, `Bảo mật`), anti-NaN shader guard `max(base, 1e-4)`.
- **Môi trường cục bộ**: `D:\Dev\EdgeFin` (Python 3.12 + PyTorch ROCm RX 6700 XT, Flutter 3.50, Android SDK 36 + NDK r27, PostgreSQL 17). Kích hoạt nhanh: `. D:\Dev\Tools\edgefin-env.ps1`.

---

## 4. Prompt Tiếp nối Phiên Mới (Copy 1 dòng khi mở chat mới)
> *"Đọc `docs/phases/TASK_STATE.md` và `docs/phases/PHASE_01_FOUNDATION.md`, tiếp tục thực hiện task chưa hoàn thành tiếp theo cho [Tín/Sum/Cường] và cập nhật lại trạng thái sau khi verify xong."*
