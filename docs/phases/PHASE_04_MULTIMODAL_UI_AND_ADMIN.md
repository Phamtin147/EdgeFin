# Phase 4 — Multimodal Cash Input, Full Liquid-Glass UI & Web Admin (Weeks 10 – 12)

> **Mục tiêu Phase 4:** Hoàn thiện trải nghiệm sản phẩm đạt chuẩn trình diễn Hội đồng: **AI Module 4** (OCR hóa đơn + Giọng nói tiếng Việt offline), trọn bộ giao diện **Obsidian Dark & Porcelain Light Liquid-Glass** đúng 100% `docs/DESIGN.md` (12 hiệu ứng + Logo V5 + 25 Phosphor Icons), OEM Battery Wizard, và hoàn thiện Web Admin MLOps Portal.

## 1. Phân công Task chi tiết

### Phạm Trung Tín — AI Module 4 Tuning & Post-Processing (`P4-T*`)
- [ ] **`P4-T1` — Tinh chỉnh OCR Receipt → AI Module 1 Pipeline:** Xử lý chuẩn hóa text từ hóa đơn bán lẻ VN (WinMart, Circle K, Highlands, siêu thị — nhiều dòng sản phẩm, tìm đúng dòng `TỔNG CỘNG / THANH TOÁN`).
- [ ] **`P4-T2` — Tích hợp & Kiểm thử `sherpa-onnx` (`zipformer-vi` INT8):** Đo Word Error Rate (WER) trên 100 câu nói chi tiêu tiếng Việt tự nhiên (*"45 nghìn"*, *"2 triệu rưỡi"*, *"trăm hai"*) và chuẩn hóa số tiền trước khi đẩy qua Module 1.
- [ ] **`P4-T3` — Tối ưu RAM & Thermal Profiling:** Đảm bảo giải phóng session `llama.cpp` / `sherpa-onnx` ngay sau khi hoàn tất phiên nhập liệu để RAM idle giữ `< 180 MB`.

### Phạm Huỳnh Sum — Full Liquid-Glass Flutter UI & OEM Wizard (`P4-S*`)
- [ ] **`P4-S1` — Impeller Fragment Shader (`liquid_glass.frag`) + Tier B Fallback:** Triển khai đúng công thức SDF + bevel refraction + `max(ed, 1e-4)` anti-NaN guard + `bg_liquid_glass_dark.jpg` (Dark) và Porcelain Sweep (Light), bọc `RepaintBoundary`.
- [ ] **`P4-S2` — Toàn bộ 12 Hiệu ứng & Glass Frost Splash (`DESIGN.md` Section 10):**
  - Splash mở app Glass Frost (Logo V5 WebGL tile + `focus-reveal` + `lucid` radial defog + staggered UI load).
  - Nhảy số dư `480ms easeOutQuart`, Dock sliding spring capsule, 3D Gyroscope Vault Card tilt, OCR laser scanline, Voice 9-bar waveform, RAG thinking dots, Reduce Motion support.
- [ ] **`P4-S3` — Tích hợp UI Quét Hóa đơn (`Google ML Kit`) & Nhập Giọng nói (`sherpa-onnx`):** Bottom Sheet tương tác mượt cho khoản chi tiền mặt.
- [ ] **`P4-S4` — OEM Battery Onboarding & Background Health Check:** Nhận diện `Build.MANUFACTURER` (Xiaomi/Samsung/Oppo) hướng dẫn bật Autostart / Never-Sleeping 1 chạm + màn hình kiểm tra sức khỏe Listener trong Tab `Bảo mật`.

### Lê Kiên Cường — Complete Web Admin MLOps Portal & Polish (`P4-C*`)
- [ ] **`P4-C1` — Hoàn thiện MLOps Analytics Dashboard (React/TS):** Biểu đồ phân bổ Tier A/B, latency trung bình Stage 1/2, phiên bản model đang active, kiểm định visual cả Dark & Light theme.
- [ ] **`P4-C2` — End-to-End Integration Testing:** Kiểm thử đồng bộ đầy đủ giữa Mobile APK ↔ FastAPI Backend ↔ PostgreSQL 17 ↔ Web Admin.
- [ ] **`P4-C3` — Production Docker Deployment Guide:** Hoàn thiện cấu hình HTTPS/CORS, biến môi trường mẫu `.env.example` và script backup DB PostgreSQL 17.

---

## 2. Exit Gate (Điều kiện Bắt buộc để Chốt Phase 4)
1. **UI/UX Visual QA:** Chụp kiểm định đủ 4 tab + Splash + Bottom Sheets ở cả **Obsidian Dark** và **Porcelain Light** (0 lỗi NaN kính đen, 0 tràn chữ tiếng Việt, 0 emoji, đúng Logo V5 & Phosphor Icons, mượt 60fps trên cả Tier A và Tier B).
2. **Multimodal Cash:** Quét thành công hóa đơn giấy thật (ML Kit) và nói câu chi tiêu tiếng Việt ở Chế độ Máy bay (`sherpa-onnx`) → tự ghi vào ví `Tiền mặt`.
3. **Web Admin:** Quản trị được OTA model, Bank Whitelist và xem được telemetry ẩn danh live.
4. **Cập nhật `TASK_STATE.md`** đánh dấu Phase 4 = `DONE`.
