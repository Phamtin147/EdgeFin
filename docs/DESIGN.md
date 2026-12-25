# EdgeFin — Master Design System (`DESIGN.md`)
## Edition: **Obsidian Liquid-Glass** *(Deep Charcoal Void × Brushed Light Refraction × Frosted Specular Glass)*

> **Project**: `EdgeFin: Privacy-First Personal Expense Management via On-Device AI and Event-Driven Notification Parsing`  
> **Scope**: 100% Pure Multi-Account Personal Finance on Android (Multiple Banks, E-Wallets, Cash; Automatic Internal Transfer Reconciliation; Zero Group Wallets)  
> **Platforms**: Flutter Mobile App (Android Material 3 Custom + Impeller Fragment Shader) & React/TypeScript Web Admin (MLOps Portal)  
> **Reference Prototype**: Verified live interactive WebGL Liquid-Glass prototype (4 tabs, 3D tilt vault card, live `NotificationListenerService` simulator, Offline Hybrid RAG).

---

## 1. Aesthetic Philosophy & Anti-Slop Principles

EdgeFin không đi theo phong cách app tài chính phẳng đại trà hay giao diện "AI tím hồng neon". Mọi màn hình phải đạt **3 tiêu chuẩn thẩm mỹ cốt lõi**:

1. **Monolithic Obsidian Depth (Chiều sâu Kính Đen Nguyên Khối)**: Nền tối sâu `#07080A`–`#090A0D` kết hợp ảnh hậu cảnh ánh sáng chải chéo (`bg_liquid_glass_dark.jpg`) tạo cảm giác không gian vật lý thực, không phẳng lì.
2. **Physical Liquid-Glass Refraction (Khúc Xạ Kính Lỏng Thực)**: Các bề mặt chính (Hero Vault Card, nút hành động `OCR Hóa đơn` / `Giọng nói`, KPI Card, thanh Dock nổi) sử dụng kính mờ khúc xạ viền (`bevel refraction`) + viền sáng specular theo góc chiếu ánh sáng + tán sắc sắc sai nhẹ ở mép cong.
3. **Zero-Friction Precision (Chính xác & Tĩnh lặng)**: Tập trung tuyệt đối vào con số VND thẳng hàng (`tabular-nums`), phân cấp thị giác rõ ràng bằng độ sáng trắng (100% → 58% → 36%), chỉ dùng màu nhấn cho trạng thái tài chính và quyền riêng tư (`0B Cloud`).

### Strict Anti-Slop Rules (Bắt buộc tuyệt đối)
- **KHÔNG** dùng gradient tím/hồng/neon kiểu "AI magic" làm nền chính.
- **KHÔNG** dùng emoji (`🍔`, `☕`, `💰`, `🚀`) thay cho icon UI, icon danh mục, hoặc tiêu đề.
- **KHÔNG** đặt quá 4 mục trong Floating Bottom Dock (giữ đúng 4 tab cốt lõi: `Tổng quan`, `Phân tích`, `Trợ lý AI`, `Bảo mật`).
- **KHÔNG** hiển thị tiền tệ thiếu `FontFeature.tabularFigures()` / `font-variant-numeric: tabular-nums`.
- **KHÔNG** dùng `pow(0.0, y)` chưa chặn cận dưới trong shader GLSL/Impeller (bắt buộc `max(ed, 1e-4)` để tránh lỗi `NaN` đổ khung chữ nhật đen giữa card lớn).

---

## 2. Color System & Area Proportions (`60 – 28 – 8 – 4`)

### 2.1 Primary Dark Theme — **Obsidian Liquid-Glass (Mặc định)**

| Layer | Tỉ lệ diện tích | Token Name | Value (Hex / RGBA) | Công dụng |
| :--- | :---: | :--- | :--- | :--- |
| **Deep Void Canvas** | **60%** | `bg.void` | `#07080A` | Nền ngoài cùng / khung cửa sổ |
| | | `bg.screen` | `#090A0D` | Nền gốc bên dưới lớp WebGL/Backdrop |
| | | `bg.canvasGradient` | `radial-gradient(circle at 30% 20%, #141820 0%, #07080A 65%)` | Hào quang tối cực nhẹ trên Web/Desktop |
| **Frosted Glass & Surface** | **28%** | `glass.tint` | `rgb(17, 18, 22)` (`vec3(0.065, 0.072, 0.088)`) | Màu pha kính mờ trong shader (`tint: 0.20–0.24`) |
| | | `glass.fillOverlay` | `linear-gradient(145deg, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0.02) 45%, rgba(255,255,255,0.07) 100%)` | Lớp phủ ánh kính chéo trên DOM/Flutter |
| | | `surface.row` | `rgba(255, 255, 255, 0.035)` | Nền dòng giao dịch (hover `0.075`) |
| | | `surface.panel` | `rgba(255, 255, 255, 0.050)` | Nền card phụ không cần shader nặng |
| | | `surface.sheet` | `rgba(16, 18, 24, 0.96)` | Bottom Sheet (OCR, Voice, AI Parse Inspector) |
| | | `surface.toast` | `rgba(14, 16, 22, 0.88)` + `blur(22px)` | Banner giả lập/nhận `NotificationListenerService` |
| | | `border.hairline` | `rgba(255, 255, 255, 0.11)` | Viền mảnh mặc định `1px` |
| | | `border.glassRim` | `rgba(255, 255, 255, 0.22–0.26)` | Viền sáng cạnh trên `inset 0 1px 0` |
| **Typography & Neutral Ink** | **8%** | `text.primary` | `#F7F8FA` / `#FFFFFF` | Số dư Hero, tên merchant, tiêu đề chính |
| | | `text.secondary` | `rgba(255, 255, 255, 0.58)` | Nhãn phụ, tên tài khoản, số tiền chi thường |
| | | `text.dim` | `rgba(255, 255, 255, 0.36)` | Thời gian, gợi ý thao tác (`Chạm để đổi ví`) |
| **Semantic & Privacy Accents** | **4%** | `accent.celestial` | `#7DD3FC` (soft bg `rgba(125,211,252,0.14)`, border `0.34`) | Chuyển khoản nội bộ, ZK Sync, biểu đồ thanh, hành động phụ |
| | | `accent.indigo` | `#818CF8` | Điểm cuối gradient thanh cơ cấu chi tiêu (`#38BDF8 → #818CF8`) |
| | | `status.emerald` | `#34D399` (text `#6EE7B7`, bg `rgba(52,211,153,0.14)`) | Badge `0B Cloud / Offline`, thu nhập, mô hình AI `ACTIVE`, trace RAG |
| | | `status.rose` | `#FB7185` (text `#FDA4AF`, bg `rgba(251,113,133,0.10)`, border `0.30`) | Cảnh báo bất thường Isolation Forest, tổng chi tiêu |
| | | `status.amber` | `#FBBF24` | Giao dịch độ tin cậy thấp (`confidence < 0.85`) cần user xác nhận |

### 2.2 Secondary Light Theme — **Porcelain Liquid-Glass (adapted from Uberdesigner `paper-widgets`)**

Khi người dùng chuyển sang **Light Mode**, toàn bộ hệ thống (WebGL Shader nền, Vault Card, Action Pills, KPI Cards, Offline RAG Chat, Bottom Sheet, Notification Toast, Floating Dock và Brand Logo) chuyển đồng bộ sang bảng màu sứ ấm:

| Layer | Tỉ lệ | Token Name | Value (Hex / RGBA) | Công dụng |
| :--- | :---: | :--- | :--- | :--- |
| **Warm Paper Canvas** | **60%** | `light.bgVoid` | `#E7E5E0` | Nền giấy ấm (`radial-gradient(circle at 28% 18%, #F4F2ED 0%, #E7E5E0 68%)`) |
| | | `light.bgScreen` | `#EBE9E4` | Nền màn hình gốc bên dưới lớp WebGL Porcelain Sweep |
| **Porcelain Frosted Glass** | **28%** | `light.glassTint` | `#F8F7F4` (`vec3(0.972, 0.968, 0.956)`) | Màu pha kính mờ trong shader (`uLight = 1.0`, `tint = 0.44`, `uDim = 1.0`) |
| | | `light.surfaceTile` | `rgba(248, 247, 244, 0.72)` | Dòng giao dịch, card phân tích, bong bóng AI |
| | | `light.surfaceSheet` | `rgba(248, 247, 244, 0.97)` | Bottom Sheet (OCR / Voice / AI Parse Inspector) |
| | | `light.shadowWarm` | `0 28px 46px -30px rgba(40, 34, 20, 0.35)` | Bóng đổ ấm chuẩn `paper-widgets` (không dùng bóng đen xám đục) |
| | | `light.hairline` | `rgba(20, 20, 22, 0.08)` | Viền mảnh mặc định `1px` |
| **Ink Hierarchy** | **8%** | `light.textPrimary` | `#141416` | Số dư Hero, tên merchant, tiêu đề, CTA chính |
| | | `light.textSecondary` | `#6B6860` | Nhãn phụ, tên tài khoản, mô tả |
| | | `light.textDim` | `#8B887F` | Thời gian, gợi ý thao tác |
| **Semantic Accents** | **4%** | `light.accentSky` | `#0284C7` (chart gradient `#0284C7 → #2B36FF`) | Chuyển khoản nội bộ, ZK Sync, biểu đồ thanh |
| | | `light.statusEmerald` | `#059669` (text `#047857`) | Badge `0B Cloud`, thu nhập, chấm V5 Offline Active |
| | | `light.statusRose` | `#DC2626` (text `#B91C1C`) | Cảnh báo bất thường Isolation Forest |

### 2.3 Quy tắc Màu Tài chính (Semantic Financial Rules)
- **Chi tiêu thường (Debit)**: Hiển thị trung tính `rgba(255, 255, 255, 0.88)` (không tô đỏ chói gây lo âu trên danh sách dài).
- **Thu nhập (Credit)**: `#34D399` (Emerald).
- **Chuyển khoản nội bộ (Internal Transfer — VCB ↔ MoMo ↔ MB)**: `#7DD3FC` (Celestial Sky) kèm tag `Chuyển nội bộ`, **tự động loại trừ** khỏi tổng chi tiêu và biểu đồ cơ cấu.
- **Cảnh báo bất thường (Anomaly / Duplicate Charge)**: `#FB7185` (Rose) với nền kính đỏ mờ `rgba(251, 113, 133, 0.10)` viền `rgba(251, 113, 133, 0.30)`.

---

## 3. Background Asset & Ambient Lighting Specification

### 3.1 Official Backdrop Asset
- **File lưu trong repo**: [`assets/backgrounds/bg_liquid_glass_dark.jpg`](../assets/backgrounds/bg_liquid_glass_dark.jpg)
- **Đặc tính thị giác**: Ảnh ánh sáng chải chéo tông xám bạc – đen than (brushed diagonal light sweep) giúp cạnh vát của mọi thẻ kính lỏng bắt sáng tự nhiên mà không gây rối mắt sau chữ.

### 3.2 Framing, Blur Pyramid & Breathing Motion
- **Canvas Overscan**: Cộng thêm `+80px` mỗi chiều (`bw = W + 80`, `bh = H + 80`) để khi shader khúc xạ lệch tọa độ ở sát mép màn hình không bị lộ viền clamp.
- **Image Cover & Anchor**:
  - Tỉ lệ phóng nền: `cover = 1.45×` (so với `max(bw / img.w, bh / img.h)`).
  - Điểm neo (anchor): `ox = 0.22`, `oy = 0.85` (đưa vệt sáng chéo đi qua góc trên phải Hero Balance, cắt chéo qua Vault Card và chạm nhẹ cạnh dưới Dock).
- **Luminance Multiplier**: `uDim = 1.32` (nâng nhẹ tương phản vệt sáng trên màn OLED mà vẫn giữ vùng tối sâu).
- **3-Pass Multi-Scale Blur Pyramid (cho texture mờ `uB`)**:
  - Hạ tỉ lệ liên tiếp qua 3 bước `[÷4, ÷10, ÷20]` (`imageSmoothingQuality = 'high'`), sau đó lấy mẫu 9 điểm tròn (`R = 7px`, góc bước `0.698 rad`) ra canvas `bw/4 × bh/4`.
- **Ambient Breathing Offset (nhịp thở ánh sáng chậm)**:
  - `offX = sin(t * 0.55) * 9.0` px
  - `offY = cos(t * 0.45) * 7.0 - 6.0` px
  - Tạo cảm giác bề mặt kính sống động rất tinh tế, gần như vô thức, không gây xao nhãng.

---

## 4. Liquid-Glass Refraction Shader Specification (WebGL & Flutter Impeller)

### 4.1 Core Geometry & Optical Formula
Mỗi bề mặt kính (`card`, `pill`, `dock`) được truyền vào shader dưới dạng hình chữ nhật bo góc SDF:
```glsl
float sd(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

float bev(float d, float z) {
  if (d <= 0.0) return 0.0;
  if (d >= z) return z;
  return sqrt(d * (2.0 * z - d));
}
```

### 4.2 Anti-NaN Guard (Bắt buộc 100% trên mọi GPU/Driver)
Ở phần lõi phẳng của card lớn (`-D >= z`), `h0 = z` dẫn đến `dp = h0 / z = 1.0` và `1.0 - dp = 0.0`. Trong GLSL ES 1.00 / ANGLE D3D11 / một số driver di động, `pow(0.0, y)` trả về `NaN` và biến toàn bộ lõi card thành hình chữ nhật đen đặc. **Bắt buộc dùng cận dưới `1e-4`**:
```glsl
float dp = h0 / z;
float ed = max(1.0 - dp, 1e-4);                          // Anti-NaN guard
vec2  s  = px - l * e.x * dp - gr * e.w * pow(ed, 1.2);  // Refraction UV offset
vec2  ca = N.xy * 6.5 * pow(ed, 1.5);                    // Subtle RGB chromatic aberration
vec3  sh = vec3(T(uS, s + ca).r, T(uS, s).g, T(uS, s - ca).b) * uDim;
vec3  bl = vec3(T(uB, s + ca).r, T(uB, s).g, T(uB, s - ca).b) * uDim;
vec3  gc = mix(sh, bl, p.z * (1.0 - 0.52 * ed * ed));
gc = mix(gc, vec3(0.065, 0.072, 0.088), p.w) + e.y;      // Frosted tint + lift

float t1 = pow(max(dot(n2,  Ld), 1e-4), 3.0);            // Primary directional specular
float t2 = pow(max(dot(n2, -Ld), 1e-4), 4.0);            // Counter-edge rim highlight
gc += pow(ed, 2.5) * (t1 * 0.32 + t2 * 0.18);
gc += pow(max(1.0 - N.z, 1e-4), 3.0) * 0.06;
float rim = smoothstep(2.4, 0.6, abs(D + 1.4));
gc += rim * (0.06 + 0.44 * t1 + 0.24 * t2);
```

### 4.3 Glass Component Uniform Presets

| Component Type | `radius (r)` | `blur (p.z)` | `tint (p.w)` | `mag (e.x)` | `lift (e.y)` | `bev (e.z)` | `bend (e.w)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Hero Vault Card & Large Panel** (`card`) | `36 px` | `0.80` | `0.20` | `0.045` | `0.050` | `34 px` | `66 px` |
| **Action Pill & KPI Card** (`pill`) | `28–32 px` | `0.88` | `0.24` | `0.045` | `0.040` | `24 px` | `48 px` |
| **Floating Bottom Dock** (`dock`) | `33 px` | `0.88` | `0.24` | `0.045` | `0.040` | `24 px` | `48 px` |

### 4.4 Hardware-Tier Adaptation cho Android Flutter (Tier A vs Tier B)
- **Tier A (`>= 6 GB RAM`, GPU hiện đại — Snapdragon 7+/8, Dimensity 8000+)**:
  - Chạy trực tiếp Flutter **Impeller Fragment Shader** (`FragmentProgram.fromAsset('shaders/liquid_glass.frag')`) tái hiện đúng công thức SDF + bevel refraction + chromatic aberration ở 60fps.
  - Kết hợp `sensors_plus` (gyroscope) nghiêng nhẹ Vault Card `±6°` theo cổ tay.
- **Tier B (`4 GB RAM`, máy yếu như Helio G99 / Snapdragon 680)**:
  - Tự động hạ cấp êm ái sang `ClipRRect` + `BackdropFilter(sigmaX: 18, sigmaY: 18)` + lớp phủ `LinearGradient` (`rgba(255,255,255,0.11 → 0.02 → 0.07)`) + viền sáng `1px rgba(255,255,255,0.22)` — giữ nguyên 90% cảm giác thẩm mỹ nhưng giảm tải GPU tối đa, đảm bảo 60fps mượt và chừa RAM cho AI On-Device (`PhoBERT/XLM-R INT8`).

---

## 5. Typography & Vietnamese VND Formatting

| Role | Font Family | Weight | Size / Line-Height | Tracking | Usage |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Hero Balance** | `Hanken Grotesk` | `300` (Light) | `62 px / 1.04` | `-0.045em` | Tổng số dư (`18.45M ₫`) |
| **Hero Unit (`M ₫`)** | `Hanken Grotesk` | `400` (Regular) | `28 px / 1.04` | `0` | Đơn vị cạnh số dư lớn |
| **Vault Card Balance** | `Hanken Grotesk` | `400` (Regular) | `26 px / 1.15` | `-0.02em` | Số dư chi tiết (`18.450.000 ₫`) |
| **KPI Metric Value** | `Hanken Grotesk` | `500` (Medium) | `24 px / 1.15` | `-0.02em` | `17.00M`, `285k` trên tab Phân tích |
| **Card & Sheet Title** | `Hanken Grotesk` | `500` (Medium) | `20 px / 1.2` | `-0.01em` | `Tổng 4 tài khoản`, tiêu đề Bottom Sheet |
| **Action Pill & Row Title** | `Hanken Grotesk` | `500` (Medium) | `16–17 px / 1.25` | `0` | `OCR Hóa đơn`, `Giọng nói`, `Highlands Coffee` |
| **UI Body & RAG Chat** | `Inter` | `400 / 500` | `13.5–14 px / 1.48` | `0` | Nội dung hội thoại AI, mô tả cài đặt |
| **Section Header** | `Inter` | `600` (SemiBold) | `13 px / 1.2` | `+0.04em` | Uppercase muted (`GIAO DỊCH TỰ ĐỘNG GẦN ĐÂY`) |
| **Metadata & Tags** | `Inter` | `400 / 600` | `11–12.5 px / 1.3` | `0` | Thời gian, nguồn ngân hàng, badge `0B Cloud` |
| **AI / SQL Telemetry** | `JetBrains Mono` / System Mono | `500` | `10.5–11.5 px / 1.5` | `0` | Trace RAG (`SQL 1.2ms · HNSW 3.8ms · 0B Cloud`), JSON Inspector |

### Quy tắc định dạng tiền Việt Nam (`VND`)
- Luôn bật `tabular-nums` (`FontFeature.tabularFigures()` trong Flutter).
- **Dạng đầy đủ**: Dấu chấm phân cách hàng nghìn + khoảng trắng + `₫` → **`18.450.000 ₫`**, **`185.000 ₫`**.
- **Dạng rút gọn (Hero / Danh sách nhanh / KPI)**: `18.45M ₫`, `-65k`, `-120k`, `285k/ngày`.

---

## 6. Brand Assets, Fonts & Iconography (`assets/`)

### 6.1 Brand Identity Pack — **V5 Architectural Blade E + Emerald Dot (`assets/brand/`)**
- `logo_mark.svg` (Dark `#07080A` / `#F7F8FA` / `#34D399`) & `logo_mark_light.svg` (Light `#F8F7F4` / `#141416` / `#059669`) — Biểu tượng chính thức V5: 3 thanh ngang vát cạnh hình học tạo chữ `E` sắc nét (Event-Driven · Edge AI · Encrypted Vault) kết hợp chấm tròn xanh ngọc lục bảo biểu thị trạng thái `0B Cloud / On-Device Active`. Rõ nét ở mọi kích thước từ `1024px` xuống `24px`.
- `logo_wordmark.svg` & `logo_wordmark_light.svg` — Logo V5 + chữ `EdgeFin` (`Hanken Grotesk`) + dòng phụ `ON-DEVICE AI · 0B CLOUD`.
- `ic_stat_edgefin.svg` — Icon đơn sắc `#FFFFFF` (`24×24`) cho thanh trạng thái Android `NotificationListenerService`.
- `app_icon_1024.png` / `app_icon_512.png` (Dark) & `app_icon_light_1024.png` / `app_icon_light_512.png` (Light) — Biểu tượng ứng dụng độ phân giải cao.

### 6.2 Bundled Fonts & Backdrop (`assets/fonts/`, `assets/backgrounds/`)
- `assets/fonts/Hanken.woff2` & `assets/fonts/Inter.woff2` — Bộ font chính thức đi kèm trong repo.
- `assets/backgrounds/bg_liquid_glass_dark.jpg` — Ảnh hậu cảnh ánh sáng chải chéo chính thức cho shader kính lỏng.

### 6.3 Iconography (`assets/icons/` — 25 Official Phosphor Icons)
- **Bộ icon chuẩn**: **Phosphor Icons** (`@phosphor-icons/core` regular `viewBox="0 0 256 256"`, `phosphor_flutter` cho Android, `@phosphor-icons/react` cho Web Admin), đã đóng gói sẵn 25 file SVG gốc trong `assets/icons/`:
  `house`, `chart-bar`, `sparkle`, `shield-check`, `scan`, `microphone`, `contactless-payment`, `coffee`, `car`, `shopping-bag`, `arrows-left-right`, `paper-plane-tilt`, `wallet`, `bank`, `receipt`, `bell`, `lock-key`, `cloud-slash`, `cpu`, `sliders-horizontal`, `warning`, `check-circle`, `plus`, `eye`, `eye-slash`.
- **Kích thước chuẩn**:
  - Dock navigation: `21 × 21 px`
  - Action pills (`OCR Hóa đơn`, `Giọng nói`): `20 × 20 px`
  - Transaction category box: icon `18 × 18 px` đặt trong khung vuông bo góc `38 × 38 px`, `radius: 13 px`, nền `rgba(255,255,255,0.07)`, viền `1px rgba(255,255,255,0.10)`.
  - Contactless / Vault symbol: `26 × 26 px`.
- **Cấm tuyệt đối**: Không dùng emoji làm icon UI hoặc icon danh mục; không vẽ SVG ad-hoc méo mó.

---

## 7. Layout Geometry, Spacing & Motion Physics

### 7.1 Viewport & Spacing Grid (4pt Base)
- **Mobile Design Frame**: `428 × 912 dp` (tỉ lệ điện thoại chuẩn hiện đại), padding ngang màn hình `24 px`.
- **Status Bar**: Chiều cao `54 px`, padding `22px 32px 0`; bên phải đặt pill `● 0B Cloud` (hoặc `● ZK Sync`).
- **Dynamic Island / Live Status Pill**:
  - Trạng thái nghỉ: `126 × 36 px`, `radius: 18 px`.
  - Trạng thái hoạt động (AI vừa phân loại xong / cập nhật Active Learning): nở mượt sang `248 × 40 px` (`cubic-bezier(0.22, 1, 0.36, 1)`, `350 ms`) đồng thời **làm mờ `.status-bar` về `opacity: 0`** để tuyệt đối không đè chữ lên badge `0B Cloud`.

### 7.2 Core Component Dimensions

| Component | Dimensions | Radius | Motion / Interaction |
| :--- | :--- | :---: | :--- |
| **3D Multi-Account Vault Card** | `width: 100%`, `height: 206 px`, `padding: 22px 24px` | `36 px` | `perspective: 900px`, nghiêng theo chuột/gyro `rotateX ±7°`, `rotateY ±8°`, specular radial light `--mx/--my`, chạm hoặc vuốt đổi giữa 5 ví (`Tổng 4 tài khoản`, `VCB`, `MoMo`, `MB Bank`, `Tiền mặt`). |
| **Vault Pagination Dots** | `6 × 6 px` (active `20 × 6 px`) | `99 px` | Transition `width 250ms` |
| **Quick Action Glass Pills** | 2 cột `1fr 1fr`, `gap: 14 px`, `height: 64 px` | `32 px` | Press scale `0.96` (`140ms ease`) + `HapticFeedback.lightImpact()` |
| **Transaction Row** | `padding: 12px 14px`, `gap: 8 px` giữa các dòng | `20 px` | Press scale `0.985`, chạm mở Bottom Sheet **AI Parse Inspector + Active Learning** |
| **Floating Bottom Dock** | `264 × 66 px`, cách đáy `24 px`, 4 cột đều | `33 px` | Tab active có pill nền `rgba(255,255,255,0.14)` bo `27 px`, press scale `0.92` |
| **Bottom Sheet (OCR / Voice / Inspector)** | `width: 100%`, `padding: 18px 22px 30px`, backdrop `blur(8px)` | `34px 34px 0 0` | Trượt lên `320ms cubic-bezier(0.22, 1, 0.36, 1)` |
| **Event-Driven Notification Toast** | `left/right: 18px`, `top: 66px`, `padding: 13px 15px` | `22 px` | Trượt xuống `420ms cubic-bezier(0.22, 1, 0.36, 1)`, hiển thị raw noti + latency (`Gatekeeper 11ms · SLM Q4_K_M`) + kết quả phân loại |

---

## 8. 4-Tab Information Architecture (Pure Personal Multi-Account Finance)

1. **Tab 1 — Tổng quan (`Home`)**:
   - Hero Balance (`18.45M ₫`) + dòng tóm tắt `Đã chi · An toàn/ngày`.
   - **3D Liquid-Glass Vault Card** chuyển nhanh giữa `Tổng 4 tài khoản` và từng ví cá nhân (`Vietcombank · 4417`, `Ví MoMo · 8821`, `MB Bank · 9012`, `Tiền mặt`).
   - 2 nút kính lỏng: **`OCR Hóa đơn`** (Google ML Kit) & **`Giọng nói`** (`sherpa-onnx` tiếng Việt offline).
   - Danh sách **Giao dịch tự động gần đây** — bấm vào bất kỳ dòng nào để mở **AI Parse Inspector** (xem raw text, JSON trích xuất và 1 chạm sửa danh mục kích hoạt On-Device Active Learning).
2. **Tab 2 — Phân tích (`Analytics` — AI Module 3)**:
   - 2 KPI Glass Cards: **Dự báo cuối tháng** (`LightGBM · MAPE`) & **Ngân sách an toàn mỗi ngày**.
   - **Thẻ Cảnh báo Bất thường** (`Isolation Forest + Modified Z-Score 60 ngày`): phát hiện trừ tiền trùng 10 phút hoặc chi tiêu đột biến, có 2 nút hành động `Xác nhận hợp lệ` / `Đánh dấu kiểm tra`.
   - **Thẻ Cơ cấu chi tiêu** (loại trừ chuyển khoản nội bộ): thanh tiến trình gradient `#38BDF8 → #818CF8` kèm số tiền và tỷ trọng `%`.
3. **Tab 3 — Trợ lý AI (`Offline RAG` — AI Module 2)**:
   - Hội thoại hỏi đáp tài chính tiếng Việt chạy 100% ở Airplane Mode.
   - Mỗi câu trả lời AI đính kèm dòng **Hybrid RAG Telemetry** (`SQLCipher (ms) · ObjectBox HNSW (ms) · 0B Cloud`) chứng minh không ảo giác số học và không rò rỉ PII.
   - Hàng chip gợi ý nhanh (`Chi tiêu cà phê?`, `So sánh VCB & MoMo`, `Dự báo cuối tháng`, `Kiểm tra bất thường`) + ô nhập câu hỏi tự do.
4. **Tab 4 — Bảo mật (`Vault / Settings`)**:
   - Công tắc **Chế độ Máy bay (Offline 100%)** và **Zero-Knowledge Cloud Backup** (`Argon2id + AES-256-GCM`).
   - Bảng trạng thái mô hình AI trên máy (`Gatekeeper INT8`, `Qwen2.5-0.5B GGUF Q4_K_M`, `ObjectBox HNSW 384-D 0B PII`).
   - Danh sách bật/tắt **Whitelist `NotificationListenerService`** theo từng ngân hàng/ví điện tử (`Vietcombank`, `MoMo`, `MB Bank`, `Techcombank`, ...).

---

## 9. Implementation Tokens Export (Flutter & Web Admin)

### 9.1 Flutter (`mobile/lib/core/theme/edgefin_tokens.dart`)
```dart
import 'package:flutter/material.dart';

abstract final class EdgeFinTokens {
  // Void & Canvas (60%)
  static const bgVoid = Color(0xFF07080A);
  static const bgScreen = Color(0xFF090A0D);
  static const bgGlow = Color(0xFF141820);

  // Liquid Glass & Surfaces (28%)
  static const glassTint = Color(0xFF111216);       // vec3(0.065, 0.072, 0.088)
  static const surfaceRow = Color(0x09FFFFFF);      // rgba(255,255,255,0.035)
  static const surfacePanel = Color(0x0DFFFFFF);    // rgba(255,255,255,0.050)
  static const surfaceSheet = Color(0xF5101218);    // rgba(16,18,24,0.96)
  static const surfaceToast = Color(0xE00E1016);    // rgba(14,16,22,0.88)
  static const borderHairline = Color(0x1CFFFFFF);  // rgba(255,255,255,0.11)
  static const borderGlassRim = Color(0x38FFFFFF);  // rgba(255,255,255,0.22)

  // Typography Ink (8%)
  static const textPrimary = Color(0xFFF7F8FA);
  static const textSecondary = Color(0x94FFFFFF);   // 58%
  static const textDim = Color(0x5CFFFFFF);         // 36%

  // Semantic & Privacy Accents (4%)
  static const accentSky = Color(0xFF7DD3FC);
  static const accentIndigo = Color(0xFF818CF8);
  static const statusEmerald = Color(0xFF34D399);
  static const statusRose = Color(0xFFFB7185);
  static const statusAmber = Color(0xFFFBBF24);

  // Radii
  static const double rVaultCard = 36.0;
  static const double rDock = 33.0;
  static const double rPill = 32.0;
  static const double rPanel = 26.0;
  static const double rRow = 20.0;
  static const double rSheetTop = 34.0;
}
```

### 9.2 Web Admin MLOps (`web-admin/src/styles/tokens.css`)
```css
:root {
  --ef-bg: #07080a;
  --ef-screen: #090a0d;
  --ef-text: #f7f8fa;
  --ef-muted: rgba(255, 255, 255, 0.58);
  --ef-dim: rgba(255, 255, 255, 0.36);
  --ef-line: rgba(255, 255, 255, 0.11);
  --ef-glass-border: rgba(255, 255, 255, 0.22);
  --ef-accent: #7dd3fc;
  --ef-indigo: #818cf8;
  --ef-emerald: #34d399;
  --ef-rose: #fb7185;
  --ef-amber: #fbbf24;
  --ef-font-display: 'Hanken Grotesk', 'Inter', system-ui, sans-serif;
  --ef-font-body: 'Inter', system-ui, sans-serif;
  --ef-font-mono: 'JetBrains Mono', ui-monospace, monospace;
}
```

---

## 10. Motion & Animation Choreography Specification

Mọi chuyển động trong EdgeFin tuân theo triết lý **Physical Spring & Expo Deceleration** (giống vật lý kính và kim loại thật — tuyệt đối không dùng hiệu ứng nảy quá lố hay mờ nhòe chậm chạp).

### 10.1 Motion Curves & Timing Table

| Interaction / Element | Duration | CSS Curve / Flutter Curve | Spec & Haptic |
| :--- | :---: | :--- | :--- |
| **Hero & Vault Balance Counter** | `480 ms` | `easeOutQuart` (`1 - (1-p)^4`) / `Curves.easeOutQuart` | Nội suy mượt từng khung hình từ số dư cũ sang mới khi đổi ví hoặc có giao dịch mới; nháy màu `#FDA4AF` (chi) hoặc `#6EE7B7` (thu) trong `520 ms`. |
| **Floating Dock Sliding Capsule** | `360 ms` | `cubic-bezier(0.32, 1.28, 0.52, 1)` / `SpringSimulation` | Viên thuốc kính lỏng `.dock-indicator` trượt ngang `translateX(tabIndex * 100%)` kèm overshoot vật lý siêu nhẹ + `HapticFeedback.selectionClick()`. |
| **Vault Card 3D Switch** | `380 ms` | `cubic-bezier(0.22, 1, 0.36, 1)` / `Curves.easeOutExpo` | Chuyển ví bằng `translateX(18px → 0) rotateY(-8° → 0) scale(0.97 → 1)` + specular light quét mặt kính. |
| **Vault Card 3D Tilt (Gyro / Pointer)** | `160 ms` | `ease-out` | Nghiêng `rotateX ±7°`, `rotateY ±8°` theo cảm biến nghiêng (`sensors_plus`) hoặc con trỏ, phản chiếu radial gradient tại `--mx / --my`. |
| **Screen & List Staggered Entrance** | `360 ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Mờ nhẹ + trồi lên (`translateY(14px) scale(0.985) blur(4px) → 0`), độ trễ bậc thang `30–45 ms` giữa các khối. |
| **New AI Transaction Flash** | `1200 ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Giao dịch mới từ Notification / OCR / Voice trượt vào đầu danh sách từ `-16px` với viền ánh ngọc `rgba(52,211,153,0.65)` rồi dịu dần về chuẩn. |
| **Analytics Category Bar Fill** | `620 ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Thanh cơ cấu chi tiêu giãn mượt `scaleX(0 → 1)` từ cạnh trái khi mở tab Phân tích. |
| **WebGL Glass Press Ripple** | `200 ms` | Linear decay `pulse` | Khi chạm nút kính hoặc chuyển tab, tăng tạm `lift +0.025` và `bend +10` trong shader tạo cảm giác mặt kính sáng và nén nhẹ dưới ngón tay. |
| **OCR Laser Scanline (ML Kit)** | `2100 ms` | `ease-in-out` infinite | Tia sáng `#7DD3FC → #FFFFFF → #7DD3FC` (`box-shadow: 0 0 14px 3px rgba(125,211,252,0.55)`) quét dọc `8% ↔ 88%` khung hóa đơn. |
| **Offline Voice Waveform (`sherpa-onnx`)** | `900 ms` | `ease-in-out` infinite | 9 cột sóng âm gradient `#7DD3FC → #34D399` co giãn `scaleY(0.28 ↔ 1.0)` lệch pha `0.06s–0.36s`. |
| **Offline RAG Local Thinking Pulse** | `380 ms` | `1100 ms` dot bounce | Hiện 3 chấm `#7DD3FC` nảy nhẹ kèm dòng `Querying SQLCipher + ObjectBox HNSW...` trước khi trả kết quả xác định. |
| **Dynamic Island Live Status** | `350 ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Nở rộng `126×36 → 248×40`, tự động làm mờ `.status-bar` về `opacity: 0` (`200 ms`) để tuyệt đối không đè badge `0B Cloud`, tự thu gọn sau `2600 ms`. |

### 10.2 Accessibility & Reduced Motion (`MediaQuery.disableAnimations`)
- Khi thiết bị bật **Reduce Motion** (`prefers-reduced-motion: reduce` trên Web hoặc `MediaQuery.of(context).disableAnimations` trên Android), tắt toàn bộ `translateY`, `blur`, `rotateY`, và nhịp thở ánh sáng nền — giữ lại fade opacity ngắn `150 ms` và cập nhật số dư tức thì.

### 10.3 App Launch Splash — Opaque Glass Frost & Staggered Cold-Start (`1.65 s`)
Thiết kế đồng bộ 100% theo chuẩn **Glass Frost** (kết hợp Uberdesigner `lucid` mist-clear + `focus-reveal` + cùng một WebGL Liquid-Glass Shader):
1. **100% Opaque Frosted Mist Stage (`0 – 720 ms`, KHÔNG để lộ UI phía sau)**:
   - Toàn bộ Home UI (`.status-bar`, `.screen-body`, `.dock-wrap`) ẩn hoàn toàn (`opacity: 0`) trong suốt pha Splash — chỉ hiển thị lớp ảnh hậu cảnh được phủ sương mờ WebGL (`frostedBg = mix(uB * uDim, mistTint, 0.28–0.34)`).
   - Ở chính giữa là khối **V5 Liquid-Glass Tile** (`116×116 px`, `radius: 32 px`, `bev: 28`, `bend: 56`) được khúc xạ trực tiếp bằng chính WebGL shader của Vault Card/Dock (`scale 0.84 → 1.0`, `blur 12px → 0`, `560 ms`).
   - Dòng `EdgeFin` lấy nét từng ký tự từ trái sang phải (`focus-reveal`: `blur 14px → 0`, `translateX -10px → 0`, `stagger: 50 ms`) kèm `ON-DEVICE AI · 0B CLOUD`.
2. **Radial Defogging Glass Clear (`720 – 1480 ms`)**:
   - Không dùng vòng tròn neon; lớp sương mờ WebGL tự tan tròn từ tâm ra rìa (`smoothstep` radial defog + mép khúc xạ nhẹ `edgeBand * 22px` kiểu `lucid`) làm lộ nền kính sắc nét.
3. **Staggered UI Load Cascade (`1050 – 1650 ms`)**:
   - Lớp Splash tan mượt (`440 ms`), từng khối UI của màn hình chính hiện lần lượt: Header (`+0 ms`) → Hero Balance cuộn từ `0.00M → 18.45M` (`+30 ms`) → 3D Vault Card (`+80 ms`) → Action Pills (`+120 ms`) → Giao dịch (`+170 ms`, cách nhau `45 ms`) → Floating Dock trượt lên (`+320 ms`).

### 10.4 Performance & Native Flutter Engineering Guardrails
Để toàn bộ 12 hiệu ứng trên chạy mượt **60–120 fps** trên Android thật (cả Tier A 6GB+ lẫn Tier B 4GB RAM / Helio G99) và Web Admin:
- **Không đo layout mỗi frame (Zero Layout Thrashing):** Cache tọa độ hình học các vùng kính (`cachedShapes` trên Web / `RenderBox` cached layout trên Flutter), chỉ cập nhật lại khi đổi tab, cuộn hoặc resize.
- **Flutter Impeller Isolation:** Bọc từng card kính lớn (`Vault Card`, `Analytics Card`, `Floating Dock`) trong `RepaintBoundary` và tách riêng lớp nền shader tĩnh khỏi danh sách giao dịch cuộn (`ListView.builder`).
- **WebGL Swap-Chain Hygiene (Web Admin / Demo):** Luôn đặt `preserveDrawingBuffer: false`, tái sử dụng mảng `Float32Array` thay vì cấp phát mới mỗi frame, và giới hạn `dpr <= 1.5` trên màn hình độ phân giải cao.
- **Blur Budget theo phần cứng:** Giữ hiệu ứng `focus-reveal` + `blur` mượt trên **Tier A** (`>= 6 GB RAM` / Impeller Shader); trên **Tier B** (`4 GB RAM` / Helio G99) ưu tiên thuần `Transform` + `Opacity` để đảm bảo không tụt khung hình khi chạy song song AI On-Device.
