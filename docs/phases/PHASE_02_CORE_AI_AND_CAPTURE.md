# Phase 2 — AI Module 1 (Two-Stage IE), Dedup & OTA Registry (Weeks 4 – 6)

> **Mục tiêu Phase 2:** Hoàn thiện trái tim AI của EdgeFin: nhận thông báo ngân hàng/ví tự động → lọc rác `< 15 ms` → trích xuất JSON chuẩn 100% ngay trên điện thoại (cả Tier A 6GB+ lẫn Tier B 4GB RAM) → khử trùng lặp & tự gộp chuyển khoản nội bộ + phân phối model qua OTA.

## 1. Phân công Task chi tiết

### Phạm Trung Tín — AI Module 1 Training & Quantization (`P2-T*`)
- [ ] **`P2-T1` — Mở rộng Dataset lên `>= 10.000` mẫu:** Bổ sung biên độ khó (chuyển khoản không dấu, viết tắt tiếng Việt, thông báo đa ngân hàng, biên lai SMS, nhiều dạng OTP/quảng cáo).
- [ ] **`P2-T2` — Train & Export Stage 1 Gatekeeper (`ONNX INT8`):** Huấn luyện bộ lọc nhị phân tài chính vs rác, lượng tử hóa `INT8 ONNX`, đạt `F1 >= 97%` và latency `< 15 ms` trên CPU mobile.
- [ ] **`P2-T3` — Fine-tune LoRA `Qwen2.5-0.5B-Instruct` / `Qwen3-0.6B` trên RX 6700 XT:** Dùng PyTorch ROCm + `peft` + `trl`, merge LoRA, convert & quantize sang **GGUF `Q4_K_M`** (~390–440 MB) bằng `llama.cpp`, viết file grammar **`edgefin_tx.gbnf`** ép đầu ra JSON 100% hợp lệ.
- [ ] **`P2-T4` — Train & Export Tier B Fallback (`PhoBERT` / `XLM-R INT8 ONNX`):** Đóng gói model nhẹ `< 220 MB` RAM cho điện thoại 4 GB RAM (Helio G99), đối chiếu KPI trên cả tập Test chuẩn và **Unseen-Bank Holdout** (`Amount/Direction >= 98%`, `Category Macro-F1 >= 88%`).

### Phạm Huỳnh Sum — Native Inference, Dedup & Active Learning (`P2-S*`)
- [ ] **`P2-S1` — Tích hợp `ONNX Runtime Mobile` + `llama.cpp` (Android NDK r27):** Biên dịch `libllama.so` (`arm64-v8a`, NEON/FP16) kèm GBNF sampler; tự động chọn Tier A (`GGUF Q4_K_M`) hoặc Tier B (`ONNX INT8`) dựa trên RAM máy (`ActivityManager.MemoryInfo`).
- [ ] **`P2-S2` — `SHA-256` 120s Dedup & Internal Transfer Reconciler:** Cài đặt bộ băm chống ghi đúp và bộ đối chiếu cặp giao dịch âm/dương giữa các tài khoản cá nhân trong cửa sổ 120 giây để tự gộp `Chuyển nội bộ`.
- [ ] **`P2-S3` — On-Device Active Learning (1-Tap Correction):** Khi người dùng sửa danh mục trong AI Parse Inspector, lưu quy tắc cục bộ vào `active_learning_rules` để lần sau cùng merchant tự áp dụng đúng tức thì.
- [ ] **`P2-S4` — Kết nối Dynamic Bank Whitelist & OTA Downloader:** Tải file model theo `device_tier`, xác thực `SHA-256` checksum trước khi kích hoạt, cập nhật danh sách bank package name không cần build lại APK.

### Lê Kiên Cường — OTA Model Registry & Dynamic Bank Schema (`P2-C*`)
- [ ] **`P2-C1` — OTA Model Registry API (`/api/v1/models`):** CRUD quản lý phiên bản model theo tier (`tier_a`, `tier_b`), checksum `SHA-256`, kích thước, release notes, endpoint check update cho mobile.
- [ ] **`P2-C2` — Dynamic Bank Notification Schema API (`/api/v1/bank-schemas`):** Quản lý whitelist package name và fallback parsing metadata dạng JSON có version + ETag.
- [ ] **`P2-C3` — Giao diện Web Admin quản lý OTA & Bank Whitelist:** Trang upload/publish model mới, bật/tắt ngân hàng hỗ trợ, xem lịch sử phiên bản.

---

## 2. Exit Gate (Điều kiện Bắt buộc để Chốt Phase 2)
1. **KPI AI Module 1:** Gatekeeper `F1 >= 97%` (`< 15 ms`); Amount/Direction Exact Match `>= 98%`; Category Macro-F1 `>= 88%`; JSON Validity `100%` (GBNF).
2. **End-to-End Mobile:** Nhận thông báo VCB/MoMo thật (hoặc giả lập qua ADB) → tự phân loại & hiện trên Ledger trong `< 1.5s`; bắn 2 thông báo giống nhau trong 120s không bị ghi đúp; chuyển tiền VCB ↔ MoMo tự gộp thành `Chuyển nội bộ`.
3. **OTA:** App tự kiểm tra bản cập nhật từ FastAPI, verify `SHA-256` thành công và từ chối file bị sửa bit.
4. **Cập nhật `TASK_STATE.md`** đánh dấu Phase 2 = `DONE`.
