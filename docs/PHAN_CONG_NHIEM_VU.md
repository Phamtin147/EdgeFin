# EdgeFin — Phân công Nhiệm vụ & Ma trận RACI (SP27 — Bản Công khai Ẩn danh)

> **Dự án**: EdgeFin (`SEP490` — Spring 2027 · Chuyên ngành: Software Engineering — Specialty: `IS`)  
> **Quy mô nhóm**: 03 thành viên SE (`34% / 33% / 33%`)  
> **Quy tắc bảo mật**: Tài liệu này dùng mã vai trò ẩn danh (`Thành viên 1 / 2 / 3`) để lưu công khai trên Git. Mọi thông tin cá nhân (họ tên, MSSV, email, SĐT) được quản lý riêng ngoài repository khi xuất hồ sơ nộp trường.

---

## 1. Phân chia 03 Luồng Sở hữu Độc lập (Song song theo GSD)

Để 3 thành viên làm việc song song trong suốt Phase 1–4 mà không xung đột mã nguồn, dự án tách thành 03 luồng độc lập theo ranh giới thư mục và khóa giao diện dữ liệu (`JSON Schema` + `OpenAPI`) ngay từ Phase 1:

| Mã thành viên | Vai trò & Luồng GSD | Thư mục sở hữu chính | Hạng mục chịu trách nhiệm cốt lõi | Tỉ trọng |
| :--- | :--- | :--- | :--- | :---: |
| **Thành viên 1** | **Trưởng nhóm (Team Lead)**<br>Luồng `XX-01`: **On-Device AI & Kiến trúc** | `ai-pipeline/`<br>`docs/` *(Kiến trúc, AI, Benchmark)* | - Điều phối tiến độ GSD, tích hợp liên luồng và soạn thảo phần kiến trúc/AI trong `Report 1–4`, `Report 6–7`.<br>- Xây dựng, ẩn danh PII và mở rộng bộ dữ liệu `EdgeFin-VN-FinNotif` (`>= 10.000` mẫu, 12+ ngân hàng/ví + tập Unseen-Bank Holdout).<br>- Huấn luyện, fine-tune LoRA, lượng tử hóa (`ONNX INT8`, `GGUF Q4_K_M` + GBNF) cho **AI Module 1** (Tier A & Tier B), **AI Module 2** (`multilingual-e5-small` INT8 + Hybrid SQL RAG router), **AI Module 3** (`Isolation Forest` + `LightGBM` ONNX) và hậu xử lý **AI Module 4** (OCR/Voice tiếng Việt).<br>- Xây dựng và chạy toàn bộ bộ Benchmark định lượng (so sánh Regex vs Tier B vs Tier A). | **34%** |
| **Thành viên 2** | **Mobile & Native Lead**<br>Luồng `XX-02`: **Flutter UI, Kotlin & Multimodal** | `mobile/`<br>`assets/` | - Triển khai Flutter Clean Architecture theo [DESIGN.md](DESIGN.md): **Obsidian Dark & Porcelain Light Liquid-Glass**, Impeller shader + Tier B fallback, Glass Frost Launch Splash, 12 animations, Logo V5, 25 Phosphor Icons.<br>- Lập trình tầng Native Android Kotlin: `NotificationListenerService`, hàng đợi `WorkManager`, khử trùng `SHA-256` 120s, tự gộp chuyển khoản nội bộ, `EventChannel/MethodChannel` và OEM Battery Onboarding Wizard (Xiaomi/Samsung/Oppo).<br>- Tích hợp `SQLCipher` + `Android Keystore TEE`, `ObjectBox HNSW (0B PII)`, cầu nối suy luận `ONNX Runtime Mobile` / `llama.cpp` NDK, Active Learning 1 chạm, `Google ML Kit OCR`, `sherpa-onnx` Voice và mã hóa phía client `Argon2id + AES-256-GCM`.<br>- Đo hiệu năng pin/RAM/FPS trên máy thật Tier A (8 GB+) & Tier B (4 GB RAM Helio G99) và đóng gói `APK Release`. | **33%** |
| **Thành viên 3** | **Backend, MLOps & QA Lead**<br>Luồng `XX-03`: **FastAPI, Web Admin & Security** | `backend/`<br>`web-admin/`<br>`.github/workflows/` | - Thiết kế và lập trình Backend `FastAPI + SQLAlchemy 2.0 + Alembic + PostgreSQL 17`: JWT Auth, Zero-Knowledge Vault Sync API (optimistic locking, chỉ lưu ciphertext), OTA Model Registry API (`SHA-256` theo tầng RAM), Dynamic Bank Whitelist Schema API và Opt-in Anonymous Telemetry API.<br>- Xây dựng cổng **Web Admin MLOps** (`React + TypeScript + Tailwind`) quản trị gói model OTA, whitelist ngân hàng và biểu đồ telemetry (hỗ trợ Dark & Light theme).<br>- Thiết lập `Docker Compose`, `GitHub Actions CI/CD`, sở hữu **Report 5 (STD)**, bộ kiểm thử tự động (Unit/Integration/Playwright E2E) và thực hiện **Kiểm toán quyền riêng tư Wireshark `0 bytes` rò rỉ mạng**. | **33%** |

---

## 2. Kế hoạch Phân công theo 05 Mốc Cứng SP27 & 14 GSD Plans

| Mốc FPT SP27 | Hạn nộp | Phase GSD | Thành viên 1 (`XX-01`) | Thành viên 2 (`XX-02`) | Thành viên 3 (`XX-03`) | Sản phẩm nghiệm thu |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **Mốc 1: Đề cương chi tiết** *(Review nguội)* | **08/01/2027** | Pre-Phase 1 | Chốt bài toán, KPI, kiến trúc AI & tổng hợp Đề cương | Rà soát kiến trúc Mobile/Native & prototype UI Liquid-Glass | Rà soát kiến trúc Backend Zero-Knowledge, MLOps & QA | Đề cương chi tiết SP27, kế hoạch & phân công |
| **Mốc 2: Review 1** *(Review trực tiếp)* | **22/01/2027** | **Phase 1** | `01-01`: Scaffold `ai-pipeline/`, dataset v1 (`>= 5.000` mẫu sạch PII), Regex baseline & harness | `01-02`: Scaffold Flutter, `SQLCipher` + Keystore, Kotlin `NotificationListenerService` + `WorkManager`, Design tokens | `01-03`: FastAPI + PostgreSQL 17 + Alembic Auth API, Docker Compose, GitHub Actions CI & Web Admin shell | Report 1–4 (Intro, PMP, SRS, SDD tổng thể) + lõi Phase 1 chạy được |
| **Mốc 3: Review 2** *(Review trực tiếp)* | **19/02/2027** | **Phase 2 & Phase 3** | `02-01` & `03-01`: Dataset `>= 10.000` mẫu; Gatekeeper INT8 + LoRA Qwen2.5 GGUF/GBNF + Tier B PhoBERT; `e5-small` INT8 + Hybrid SQL RAG router + Isolation Forest / LightGBM ONNX | `02-02` & `03-02`: Tích hợp ONNX/llama.cpp NDK, `SHA-256` dedup, gộp chuyển nội bộ, Active Learning; `ObjectBox HNSW` (0B PII), UI Offline RAG/Analytics & client `Argon2id + AES-256-GCM` | `02-03` & `03-03`: OTA Model Registry API, Bank Whitelist Schema API, Web Admin CRUD; Zero-Knowledge Vault Sync API, Telemetry API & bộ test bảo mật | Report 1–3 cập nhật, SDD chi tiết, Report 5 (STD + test cases), Core Source Code & báo cáo tiến độ vs PMP |
| **Mốc 4: Hội đồng 1.1** *(Review trực tiếp)* | **19/03/2027** | **Phase 4 & `05-01`** | `04-01` & `05-01`: Tinh chỉnh hậu xử lý OCR/Voice VN; chạy Full KPI Benchmark (Regex vs Tier B vs Tier A) & tổng hợp báo cáo | `04-02` & `05-01`: Impeller Liquid-Glass shader + Tier B fallback, 12 animations, Glass Frost Splash, OCR/Voice sheets, OEM Battery Wizard; đo pin/RAM máy thật 4 GB & 8 GB | `04-03` & `05-01`: Hoàn thiện Web Admin MLOps, Playwright E2E, hướng dẫn Docker Prod; kiểm toán mạng Wireshark chứng minh `0B` rò rỉ | Sản phẩm hoàn thiện, Source Code & APK Release, Report 1–7, System Test Results, Slide bảo vệ |
| **Mốc 5: Hội đồng 1.2** *(Review trực tiếp)* | **09/04/2027** | **`05-02`** | Hoàn chỉnh báo cáo giải trình, chốt kết quả benchmark & điều phối diễn tập Q&A | Khắc phục góp ý UI/Mobile từ HĐ 1.1, quay video dự phòng `1080p60` Chế độ Máy bay | Chạy kiểm thử hồi quy toàn diện, đóng gói bản phát hành & gắn tag `v1.0.0-defense` | Sản phẩm & hồ sơ hoàn chỉnh sau chỉnh sửa, Báo cáo giải trình, Slide chính thức |

---

## 3. Ma trận Trách nhiệm RACI

*(**R** = Responsible / Trực tiếp thực hiện · **A** = Accountable / Chịu trách nhiệm duyệt cuối · **C** = Consulted / Phối hợp kỹ thuật · **I** = Informed / Được thông báo)*

| Hạng mục / Deliverable | Thành viên 1 (AI & Arch) | Thành viên 2 (Mobile & Native) | Thành viên 3 (Backend & QA) |
| :--- | :---: | :---: | :---: |
| **Đề cương chi tiết & Report 1–2 (Intro, PMP)** | **R / A** | C | C |
| **Report 3–4 (SRS & SDD Tổng thể / Chi tiết)** | **A / R** *(AI & Arch)* | **R** *(Mobile & DB)* | **R** *(Backend & Web)* |
| **Dataset `EdgeFin-VN-FinNotif` & AI Modules 1–3** | **R / A** | C | I |
| **Mobile Flutter UI, Kotlin Listener, SQLCipher, ObjectBox, AI Module 4** | C | **R / A** | C |
| **Backend FastAPI, PostgreSQL 17, ZK Sync, OTA & Web Admin MLOps** | C | C | **R / A** |
| **Report 5 (STD), CI/CD, Security & Wireshark 0B Privacy Audit** | C | C | **R / A** |
| **Benchmark KPI, Báo cáo KLTN (Report 1–7) & Slide Bảo vệ** | **R / A** | **R** | **R** |

---

## 4. Quy tắc Phối hợp Kỹ thuật giữa 3 Thành viên

1. **Nhánh Git theo Plan GSD**: Mỗi plan thực hiện trên một nhánh riêng theo chuẩn `feat/p{phase}-{plan}-<slug>` (ví dụ: `feat/p01-01-dataset-v1`, `feat/p01-02-flutter-sqlcipher`, `feat/p01-03-fastapi-auth`), chỉ merge vào `main` sau khi CI (`pytest`, `ruff`, `flutter analyze`, `pnpm build`) xanh 100%.
2. **Khóa Contract trước khi tích hợp**:
   - Giao diện giữa `Thành viên 1` và `Thành viên 2`: khóa chuẩn tại `ai-pipeline/configs/schema.json` (tên trường, kiểu số nguyên `amount_vnd`, danh sách 12 danh mục chuẩn, `is_internal_transfer`).
   - Giao diện giữa `Thành viên 2` và `Thành viên 3`: khóa chuẩn qua OpenAPI Spec (`/openapi.json`) của FastAPI cho Sync, OTA Model Registry và Bank Whitelist.
3. **Chạy đa máy & không đường dẫn cá nhân**: Không commit đường dẫn tuyệt đối của máy cá nhân hay thông tin định danh thành viên/GVHD lên Git.
