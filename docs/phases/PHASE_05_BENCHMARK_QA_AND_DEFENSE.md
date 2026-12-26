# Phase 5 — Full KPI Benchmarks, Privacy Audit & Capstone Defense (Weeks 13 – 14)

> **Mục tiêu Phase 5:** Thu thập đầy đủ bằng chứng định lượng (KPI bảng số liệu + log 0B rò rỉ mạng + benchmark trên máy 4 GB RAM Helio G99 & máy 8 GB RAM), hoàn thiện bộ báo cáo KLTN chuẩn FPT University và diễn tập bảo vệ trước Hội đồng.

## 1. Phân công Task chi tiết

### Phạm Trung Tín — AI Benchmark Report & Defense Architecture (`P5-T*`)
- [ ] **`P5-T1` — Chạy Full Benchmark Suite & Xuất Bảng/Biểu đồ Báo cáo:**
  - So sánh **Regex baseline** vs **Tier B PhoBERT INT8** vs **Tier A Qwen2.5-0.5B Q4_K_M + GBNF** trên cả tập Test chuẩn và **Unseen-Bank Holdout**.
  - Tổng hợp bảng KPI đạt chuẩn: Gatekeeper `>= 97%`, Amount/Dir `>= 98%`, Category Macro-F1 `>= 88%`, RAG SQL `>= 95%`, Anomaly `>= 85%`, Forecast `MAPE <= 12%`.
- [ ] **`P5-T2` — Hoàn thiện Chương AI / Architecture trong Báo cáo KLTN & Slide Bảo vệ:** Đưa sơ đồ Mermaid chuẩn, biểu đồ benchmark, và kịch bản trả lời 6 câu hỏi khó của Hội đồng.

### Phạm Huỳnh Sum — Real-Device Profiling & Demo Video (`P5-S*`)
- [ ] **`P5-S1` — Đo Pin, RAM & FPS trên 2 Thiết bị thật (Tier A & Tier B 4 GB RAM):** Ghi nhận peak RAM, thời gian parse trung bình, mức tiêu thụ pin 24h của `NotificationListenerService` (chứng minh không hao pin như polling).
- [ ] **`P5-S2` — Quay Video Backup Demo (1080p60) & Đóng gói APK Release:** Quay sẵn video dự phòng kịch bản demo đầy đủ (bật Chế độ Máy bay, bắn noti ngân hàng, chuyển nội bộ, OCR, Voice, hỏi Offline RAG, đổi Dark/Light) đề phòng trục trặc máy chiếu ngày bảo vệ.

### Lê Kiên Cường — Privacy/Security Audit & Final Documentation (`P5-C*`)
- [ ] **`P5-C1` — Kiểm toán Quyền riêng tư (`0 Bytes Leakage` Proof):** Dùng Wireshark / Charles Proxy quay log toàn bộ phiên dùng app ở chế độ Offline (0 request chứa raw financial text) và chế độ Zero-Knowledge Sync (chỉ gửi ciphertext AES-256-GCM).
- [ ] **`P5-C2` — Hoàn thiện Bộ Tài liệu Nộp FPT (`SRS`, `SDD`, `Test Report`, `User Manual`):** Rà soát nhất quán tên đề tài, thông tin 2 GVHD (`Lê Văn Khang`, `Nguyễn Đăng Khoa`), 3 sinh viên SE, và đóng gói bản nộp cuối cùng.

---

## 2. Exit Gate (Điều kiện Sẵn sàng Bảo vệ KLTN)
1. **100% KPI đạt hoặc vượt mục tiêu** có log/script tái lập được trong `ai-pipeline/eval/`.
2. **Bằng chứng 0B Privacy Leakage** (log mạng + kiểm tra file `ObjectBox` & `PostgreSQL`) đã gắn vào báo cáo và slide.
3. **Diễn tập đủ 3 lượt** kịch bản demo trực tiếp 10 phút + Q&A 15 phút (mỗi thành viên nắm vững phần của mình lẫn bức tranh chung trong `docs/KNOWLEDGE_BASE.md`).
4. **Tag release `v1.0.0-defense`** trên `https://github.com/Phamtin147/EdgeFin` (`main`) và cập nhật `TASK_STATE.md` = `100% DONE`.
