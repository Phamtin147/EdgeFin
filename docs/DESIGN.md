# EdgeFin — Master Design System (`DESIGN.md`)
## Edition: **Titanium Noir — Celestial Vault** *(Obsidian × Porcelain Ivory × Sacred Gold)*

> **Project**: `EdgeFin: Privacy-First Personal Expense Management via On-Device AI and Event-Driven Notification Parsing`  
> **Platforms**: Flutter Mobile App (Android Material 3 Custom) & React/TypeScript Web Admin (MLOps Portal)  
> **Visual Inspiration**: Apple Card Titanium × Porsche Design × *Stellar Blade (Elder Naytiba / Adam)* monumental contrast — **Abyssal Obsidian void illuminated by Porcelain Ivory and Sacred Gold filigree**.

---

## 1. Aesthetic Philosophy & Core Pillars

EdgeFin không đi theo phong cách app tài chính phẳng đại trà hay giao diện "AI tím hồng neon". Giao diện của EdgeFin phải mang lại **3 cảm giác ngay từ giây đầu tiên**:

1. **Monumental Serenity (Uy nghiêm & Tĩnh lặng)**: Khoảng tối sâu (`#040406`), bố cục rộng thoáng, không nhồi nhét widget. Tiền bạc và dữ liệu cá nhân được đặt trong một *Két sắt Điện ảnh (Cinematic Vault)*.
2. **Sculpted Contrast (Tương phản Điêu khắc)**: Sự đối lập sắc lẹm giữa **Abyssal Obsidian** (đen sâu), **Porcelain Ivory** (trắng sứ ấm cao quý) và **Sacred Gold Filigree** (đường chỉ vàng mảnh `0.75px–1px` + vòng ánh sáng Halo cực nhẹ).
3. **Zero-Friction Precision (Chính xác Tuyệt đối)**: Mọi con số VND đều thẳng hàng `tabular-nums`, mọi phản hồi chạm đều có độ trễ mượt kiểu điện ảnh (`easeOutExpo`) và xúc giác (`HapticFeedback`).

### Strict Anti-Slop Rules (Cấm tuyệt đối cho mọi AI & Developer)
- **KHÔNG** dùng gradient tím / hồng / xanh neon kiểu "AI magic".
- **KHÔNG** dùng emoji (`🍔`, `☕`, `💰`) thay cho icon UI hoặc icon danh mục.
- **KHÔNG** dùng drop-shadow nặng hoặc màu trắng `#FFFFFF` chói gắt trên nền tối (luôn dùng Porcelain Ivory `#F4F1EA` / `#EAE5DA`).
- **KHÔNG** nhồi quá 5 mục ở Bottom Navigation hoặc dùng > 2 màu nhấn trên cùng 1 màn hình.
- **KHÔNG** hiển thị tiền tệ mà thiếu `FontFeature.tabularFigures()` / `tabular-nums`.

---

## 2. Color System & 60–28–9–3 Proportions

### 2.1 Primary Theme: **The Nest Obsidian — High-Contrast Dark (Mặc định)**

| Layer | Tỉ lệ diện tích | Token Name | Hex / Value | Công dụng |
| :--- | :---: | :--- | :--- | :--- |
| **Pitch Void Canvas** | **60%** | `bg.canvas` | `#000000` / `#030305` | Nền đen tuyệt đối tạo tương phản điện ảnh cực gắt |
| **Sculpted Obsidian** | **28%** | `bg.surface` | `#0B0C10` | Card sổ giao dịch, Bottom Sheet, AI Card |
| | | `bg.surfaceElevated` | `#12141B` | Hero Titanium Vault Card, Modal |
| | | `border.hairline` | `#272A36` | Viền mảnh sắc nét `1px` |
| **Molten Sacred Gold & Porcelain** | **9%** | `brand.gold` | `#EAB308` | Vàng kim loại sắc rực, biểu đồ chính, active tab, Logo |
| | | `brand.goldLight` | `#FFE082` | Rim-light cạnh trên thẻ Hero, tia sáng Halo |
| | | `brand.goldDeep` | `#9A6B16` | Gradient shadow kim loại vàng sâu |
| | | `brand.porcelain` | `#FAF8F2` | Chữ số dư chính, tiêu đề lớn sắc lẹm trên nền `#000000` |
| **Celestial AI & Status** | **3%** | `ai.celestial` | `#38BDF8` | Điểm cắt lạnh cho `100% On-Device`, `SQLCipher Verified`, OCR/Voice |
| | | `status.income` | `#10B981` | Thu nhập (Credit), chấm trạng thái Offline Ready |

### 2.2 Secondary Theme: **Seraphic Porcelain — High-Contrast Light Mode**
Lấy cảm hứng trực tiếp từ bộ giáp cánh sứ trắng & đường chỉ vàng thánh kim của Adam (*Stellar Blade*):
- **Canvas (60%)**: `#F7F5F0` *(Porcelain Ivory sáng thanh khiết)*
- **Surface (28%)**: `#FFFFFF` *(viền mảnh `#E2DDD2`)* + **Hero Vault Card giữ nền Đen Tuyền `#050507` viền vàng rực `#EAB308` + Halo nhẹ** (tạo độ tương phản kịch tính nhất trong mọi app Light Mode).
- **Brand Primary (9%)**: `#050507` *(Obsidian Ink)* + `#C89216` *(Burnished Sacred Gold sắc nét)*.
- **AI Accent (3%)**: `#0284C7` *(Celestial Cobalt)* / `#059669` *(Emerald Offline)*.

### 2.3 Semantic Financial Tokens (Dùng chung)
| Semantic Role | Dark Mode (Text / Soft Bg / Border) | Light Mode (Text / Soft Bg / Border) | Quy tắc sử dụng |
| :--- | :--- | :--- | :--- |
| **Income (Credit)** | `#34D399` / `#06281E` / `#0F5132` | `#047857` / `#ECFDF5` / `#A7F3D0` | Tiền vào, hoàn tiền, lương |
| **Expense (Debit)** | `#F4F1EA` / *Transparent* | `#111114` / *Transparent* | Khoản chi thường (giữ trung tính, không tô đỏ) |
| **Anomaly / Overshoot** | `#F87171` / `#260F12` / `#5C1D24` | `#B91C1C` / `#FEF2F2` / `#FECACA` | Chi bất thường, trùng giao dịch, vượt ngân sách |
| **Low Confidence (`<0.85`)** | `#F2D794` / `#241D0E` / `#5A461C` | `#B45309` / `#FFFBEB` / `#FDE68A` | Giao dịch AI cần user xác nhận 1 chạm |
| **Text Hierarchy (Dark)** | Primary `#F4F1EA` · Secondary `#9E9CA4` · Muted `#5B5963` | Primary `#111114` · Secondary `#57534E` · Muted `#9C968E` | Đảm bảo độ tương phản WCAG `>= 4.5:1` |

---

## 3. Cinematic Lighting & Material Rules

1. **Halo Ambient Glow (Vòng Hào Quang Tiết Chế)**:
   - Chỉ xuất hiện duy nhất ở **02 vị trí**: phía sau **Hero Balance Card** (Dashboard) và **Offline AI Listening Orb** (AI Tab).
   - Công thức: Radial gradient vàng nhạt `rgba(242, 215, 148, 0.12)` tâm mờ dần ra `0%` trong bán kính `180px`, kết hợp 1 đường cung tròn (`Halo Arc`) mảnh `0.75px` màu `rgba(216, 180, 103, 0.22)`.
2. **Brushed Titanium Rim-Light**:
   - Card chính dùng border gradient từ trên xuống dưới: `top: rgba(242, 215, 148, 0.35)` → `mid: rgba(255, 255, 255, 0.08)` → `bottom: rgba(255, 255, 255, 0.02)`.
3. **Gyroscope Specular Sheen (Flutter Mobile)**:
   - Trên màn hình Dashboard, Hero Card có lớp ánh sáng nghiêng `4% opacity` trượt mềm theo cảm biến nghiêng (`sensors_plus`), tạo cảm giác cầm tấm thẻ kim loại thật.
4. **Floating Frosted Dock**:
   - Bottom Navigation dạng viên thuốc nổi (`margin: 16px`, `radius: 28px`), nền `rgba(13, 14, 18, 0.82)` + `BackdropFilter(sigmaX: 24, sigmaY: 24)` + viền mảnh `rgba(216, 180, 103, 0.18)`.
5. **Architectural Surface Backdrops (Nền tối giản cho mọi Component lớn — Chống Dark Mode phẳng lì)**:
   - Mọi card/component lớn (`height >= 140dp`) không bao giờ chỉ đổ màu đen đặc phẳng mà phải có một lớp **SVG / Flutter `CustomPainter` backdrop** siêu mảnh (`strokeWidth: 0.6–0.8`, opacity `6%–14%`, tuyệt đối không tranh chấp độ đọc với chữ):
     - **Hero Balance Card**: Vòng cung đồng tâm *Celestial Halo Astrolabe* + đường chéo ánh kim mảnh góc trên phải.
     - **Report / Analytics Card**: Lưới chấm/kẻ *Swiss Precision Micro-Grid* mờ dần ra viền (radial mask).
     - **Budget / Burn-Rate Card**: Cung vạch chia *Horology Radial Ticks* (mặt đồng hồ Thụy Sĩ) ở góc phải.
     - **Offline AI RAG Card**: Mạng nút *HNSW Vector Lattice* mảnh ánh `#38BDF8` mờ góc trên phải.
6. **App Screen Philosophy Background & Frosted Glass (`assets/backgrounds/`)**:
   - **Nền mặc định chính thức — `Wealth Steps` (Bậc Thang Tài Sản & Vòng Hào Quang)**: 5 trụ bậc thang tăng trưởng ánh vàng *Sacred Gold* vươn lên từ trái sang phải dưới vòng hào quang, áp dụng hiệu ứng xóa phông nhẹ (*Soft Depth-of-Field*, `blur: 1.4px`, fill `12%–13%`, stroke `18%–22%`) để nền lùi hẳn về hậu cảnh êm mắt — triết lý *Tích lũy kỷ luật từng bước tạo nên tự do tài chính*.
   - **Tùy chọn phụ**: `Sovereign Coin` (Đồng Xu Vàng) và `Chronos Hourglass` (Đồng Hồ Cát).
   - **Bắt buộc dùng Frosted Glass thật (KHÔNG dùng transparency thô)**: Mọi card nằm trên nền phải bọc `ClipRRect` + `BackdropFilter(sigmaX: 22, sigmaY: 22)` (CSS: `backdrop-filter: blur(22px) saturate(140%)`) với nền `rgba(11, 12, 16, 0.72)` (Dark) / `rgba(255, 255, 255, 0.76)` (Light) và viền sáng cạnh trên `inset 0 1px 0 rgba(255,255,255,0.08)` để nền phía sau chỉ tán xạ ánh sáng mờ sang trọng, tuyệt đối không lộ nét sắc xuyên qua chữ.

---

## 4. Brand Logo & Asset Specification

### 4.1 Logo Concept — **"Celestial Halo E"**
- **Biểu tượng**: Chữ `E` hình học sắc cạnh được điêu khắc bởi 3 nét vát kim loại (tượng trưng cho *Event-Driven · Edge AI · Encrypted Vault*), lồng trong một vòng **Halo mảnh hở nét** kiểu vương miện/hào quang tối giản.
- **Màu chuẩn**: Sacred Gold (`#F2D794` → `#C59B48`) trên nền Abyssal Obsidian (`#040406`).
- **Biến thể bắt buộc trong `assets/brand/`**:
  - `logo_mark.svg` — Biểu tượng thuần (tỷ lệ 1:1).
  - `logo_wordmark.svg` — Biểu tượng + chữ `EDGEFIN` viết hoa tracking rộng (`0.22em`, font `Cinzel` / `Cormorant Garamond` SemiBold).
  - `app_icon_foreground.png` (`1024×1024`, safe zone 66%) + `app_icon_background.png` (`#040406`) cho Android Adaptive Icon.
  - `ic_stat_edgefin.xml` — Monochrome trắng 100% cho thanh trạng thái Android `NotificationListenerService`.

### 4.2 Iconography & Bank Assets (`assets/`)
- **System Icons**: Dùng duy nhất **`lucide_icons_flutter`** (mobile) & **`lucide-react`** (web-admin), độ dày nét đồng nhất `1.5px` (thanh mảnh, sang trọng).
- **12 Category Icons (`assets/icons/categories/*.svg`)**: Đường nét mảnh `1.5px` màu Porcelain/Gold nằm trong vòng tròn nền `#15171E` viền mảnh `#262833` — tuyệt đối không tô 12 màu cầu vồng chói mắt.
- **12+ Bank & E-Wallet Badges (`assets/banks/*.svg`)**: `vcb`, `tcb`, `mb`, `bidv`, `vietinbank`, `acb`, `tpbank`, `vpbank`, `sacombank`, `momo`, `zalopay`, `shopeepay`, `generic_bank` — bo góc `6px`, kích thước chuẩn `18×18px` gắn gọn ở góc dưới phải avatar giao dịch.

---

## 5. Typography & VND Formatting Rules

| Role | Font Family | Weight & Style | Size / Line-Height | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Brand / Editorial Display** | `Cormorant Garamond` (hoặc `Cinzel`) | SemiBold (`600`), tracking `0.06em` | `24px–28px / 1.2` | Wordmark `EDGEFIN`, lời chào Dashboard, Splash |
| **Hero Financial Balance** | `IBM Plex Sans` | SemiBold (`600`), `tabular-nums`, tracking `-0.8px` | `36px / 1.15` | Tổng số dư (`18.450.000 ₫`) |
| **Section Title** | `Be Vietnam Pro` | SemiBold (`600`), tracking `-0.2px` | `17px / 1.3` | Tiêu đề mục (Giao dịch gần đây, Dự báo) |
| **Transaction & UI Body** | `Be Vietnam Pro` | Medium (`500`) / Regular (`400`) | `14px–15px / 1.5` | Tên thương hiệu, nội dung chat AI tiếng Việt |
| **Financial Numbers (List)** | `IBM Plex Sans` | Medium (`500`), `tabular-nums` | `15px / 1.2` | `-65.000 ₫`, `+15.000.000 ₫` |
| **Micro-Label / Telemetry** | `JetBrains Mono` | Medium (`500`), Uppercase, tracking `0.14em` | `10px–11px / 1.2` | `ON-DEVICE • 0B CLOUD`, `SQLCIPHER`, `VCB AUTO` |

### Quy tắc hiển thị tiền VND
- Luôn dùng dấu chấm phân cách hàng nghìn + khoảng trắng không ngắt + `₫`: **`18.450.000 ₫`**, **`-65.000 ₫`**, **`+12.500.000 ₫`**.
- Trên trục biểu đồ hẹp: rút gọn thành `18,4tr`, `450k` (không hiển thị `18450000` dính liền).

---

## 6. Layout, Spacing & Component Blueprints

- **Spacing Scale (4pt Grid)**: `4`, `8`, `12`, `16`, `20`, `24`, `32`, `40`.
- **Screen Horizontal Padding**: `20px` (rộng thoáng chuẩn luxury thay vì `12px` chật chội).
- **Border Radius**: Hero Card `24px` · Standard Card `16px` · Input/Button `14px` · Pill Badge `999px`.
- **Touch Target**: Mọi nút bấm tối thiểu `48×48dp`.

### 6.1 Hero Balance Vault Card (Dashboard)
- Kích thước rộng full (`padding: 20px`), nền `#121319` với rim-light vàng cạnh trên và đường **Halo Arc mảnh** mờ phía góc trên phải.
- Góc trên trái: nhãn micro `TOTAL BALANCE` (muted) + nút mắt ẩn/hiện số dư.
- Góc trên phải: pill `● ON-DEVICE • OFFLINE` (chấm `#34D399`, chữ `JetBrains Mono` `10px`).
- Giữa: Số dư lớn `18.450.000 ₫` màu Porcelain `#F4F1EA` + biểu đồ sparkline dự báo 30 ngày màu Sacred Gold `#D8B467` mảnh `1.75px`.
- Đáy thẻ: 2 cột gọn (`Thu tháng này` / `Chi tháng này`) ngăn bởi vạch đứng mảnh `1px #23252F`.

### 6.2 Transaction Row (Ledger)
- Không bọc mỗi dòng trong 1 card dày; gom theo nhóm ngày (`HÔM NAY · 12 TH12`) trong 1 container `#0D0E12` viền mảnh, các dòng cách nhau bằng hairline divider `0.5px rgba(255,255,255,0.06)`.
- Trái: Icon danh mục tròn `40×40px` + badge logo ngân hàng `16×16px`.
- Giữa: Tên thương hiệu chuẩn hóa (`Highlands Coffee`) + dòng phụ (`14:20 · VCB Auto`). Nếu `confidence < 0.85` hiện chấm vàng nhỏ bấm sửa 1 chạm (kích hoạt Active Learning).
- Phải: Số tiền `tabular-nums` căn phải (`-65.000 ₫`).

### 6.3 Offline AI Assistant Bubble (Hybrid RAG)
- Câu hỏi của user: bong bóng mảnh nền `#1A1C24` viền `#2A2D39`.
- Câu trả lời AI: thẻ nền `#0D0E12` viền cạnh trên ánh vàng `#D8B467`, header nhỏ `SQLCIPHER VERIFIED · 0B CLOUD`, con số tổng kết cỡ `24px` màu `#F2D794`, bên dưới là 2–3 dòng trích dẫn giao dịch gốc bấm vào mở chi tiết được.
- Thanh nhập liệu đáy: tích hợp sẵn 2 nút tròn tinh tế **Scan Receipt (OCR)** và **Voice (Offline STT)**.

---

## 7. Motion & Haptics Specification

| Interaction | Duration | Curve | Haptic |
| :--- | :---: | :--- | :--- |
| Button / Chip Tap | `150 ms` | `Curves.easeOut` | `HapticFeedback.lightImpact()` |
| Bottom Sheet / OCR Modal | `320 ms` | `Curves.easeOutExpo` | `HapticFeedback.selectionClick()` |
| Tab Switch / Balance Reveal | `240 ms` | `Curves.easeInOutCubic` | None |
| AI Confirm / Active Learning Save | `280 ms` | `Curves.easeOutBack` | `HapticFeedback.mediumImpact()` |

---

## 8. Implementation Tokens Export (Flutter & Tailwind Quick Reference)

### Flutter (`mobile/lib/core/theme/edgefin_tokens.dart`)
```dart
abstract final class EdgeFinColors {
  // Primary Dark — The Nest Obsidian (High-Contrast)
  static const canvas = Color(0xFF000000);
  static const surface = Color(0xFF0B0C10);
  static const surfaceElevated = Color(0xFF12141B);
  static const hairline = Color(0xFF272A36);

  // Molten Sacred Gold & Porcelain Ivory
  static const sacredGold = Color(0xFFEAB308);
  static const sacredGoldLight = Color(0xFFFFE082);
  static const sacredGoldDeep = Color(0xFF9A6B16);
  static const porcelain = Color(0xFFFAF8F2);

  // Celestial AI & Semantic
  static const aiCelestial = Color(0xFF38BDF8);
  static const income = Color(0xFF10B981);
  static const anomaly = Color(0xFFF87171);
  static const textSecondary = Color(0xFFA1A1AA);
  static const textMuted = Color(0xFF52525B);

  // Secondary Light — Seraphic Porcelain
  static const lightCanvas = Color(0xFFF7F5F0);
  static const lightSurface = Color(0xFFFFFFFF);
  static const lightHairline = Color(0xFFE2DDD2);
  static const lightObsidian = Color(0xFF050507);
  static const lightGold = Color(0xFFC89216);
}
```

### Web Admin MLOps (`web-admin/src/styles/tokens.css`)
```css
:root {
  --ef-canvas: #000000;
  --ef-surface: rgba(11, 12, 16, 0.72);
  --ef-surface-elevated: rgba(18, 20, 27, 0.78);
  --ef-hairline: rgba(255, 255, 255, 0.09);
  --ef-gold: #EAB308;
  --ef-gold-light: #FFE082;
  --ef-porcelain: #FAF8F2;
  --ef-ai-celestial: #38BDF8;
  --ef-income: #10B981;
  --ef-anomaly: #F87171;
}
```

---

## 9. Interactive UI/UX Prototype & Money Lover Flow Reference

Bản mẫu tương tác chạy trực tiếp trên trình duyệt (không cần build Flutter) được lưu tại:
- **Interactive Prototype**: [edgefin_ui_prototype.html](prototype/edgefin_ui_prototype.html)
- **Brand Logo Vector Pack**: `assets/brand/logo_mark.svg`, `assets/brand/logo_wordmark.svg`, `assets/brand/ic_stat_edgefin.svg`
- **Philosophy Background SVGs**: `assets/backgrounds/bg_wealth_steps_dark.svg`, `assets/backgrounds/bg_wealth_steps_light.svg`

### Kiến trúc điều hướng 5 vị trí (Kế thừa tinh hoa UX Money Lover + Nâng cấp AI On-Device)
1. **Tổng quan (`Home`)**: Ẩn/hiện số dư, Hero Obsidian Vault Card, dải trượt ngang *Ví của tôi* (`My Wallets`), *Báo cáo tháng này* so sánh tháng trước & giao dịch gần đây.
2. **Sổ chi tiêu (`Ledger`)**: Bộ lọc tháng (`T11` / `T12`), thanh tóm tắt `Tiền vào · Tiền ra · Còn lại`, gom nhóm giao dịch theo ngày kèm nút `Duyệt AI` (Active Learning 1 chạm).
3. **Nút `+` Vàng nổi trung tâm (`Quick Add FAB`)**: Mở Bottom Sheet 3 chế độ — **Nhập tay**, **Quét Hóa Đơn OCR (Google ML Kit)** và **Giọng Nói Offline (`sherpa-onnx`)**.
4. **Ngân sách (`Budget & Forecast`)**: Thẻ tổng ngân sách có **vạch `▼ Hôm nay`** và hạn mức chi an toàn mỗi ngày (AI Module 3) + cảnh báo bất thường Isolation Forest.
5. **AI Offline (`Hybrid RAG`)**: Trợ lý hỏi đáp tài chính 100% Airplane Mode dựa trên `SQLCipher` + `ObjectBox HNSW` có trích dẫn giao dịch gốc.

