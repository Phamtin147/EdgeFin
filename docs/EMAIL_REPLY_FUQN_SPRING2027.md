# Phản hồi Phòng Tổ chức & Quản lý Đào tạo FUQN — Xác nhận Phương án 1 (KLTN Spring 2027)

> **Hạn chót phản hồi**: Hết ngày **16/12/2026**  
> **Người nhận (To)**: `daotao.fuqn@fe.edu.vn` (Phòng TC & QL Đào tạo FUQN)  
> **Đồng kính gửi (Cc)**: `sumhoathanh@gmail.com`; `cuongttgl1975@gmail.com`  
> **Hành động khuyên dùng**: Bấm **Trả lời tất cả (Reply All)** ngay trên luồng email `[KLTN - SE] Đơn xin phép thực hiện Khóa luận Tốt nghiệp nhóm 03 thành viên - Học kỳ Spring 2027 - QE190087` để giữ nguyên lịch sử trao đổi.

---

## 1. Phân tích nhanh: Vì sao Trường yêu cầu như vậy & Chiến lược phản hồi tối ưu

- **Lý do Phòng Đào tạo phản hồi như vậy**: Trong email xin phép ngày 10/12/2026, nhóm **chỉ nêu tên đề tài** (`EdgeFin: ... via On-Device AI ...`) mà **chưa trình bày mô tả kỹ thuật, kiến trúc AI, bài toán huấn luyện hay phân công phụ trách AI**. Khi Ban Chủ nhiệm Bộ môn xét duyệt nhóm 03 thành viên SE (không ghép thêm sinh viên ngành AI), Quý Thầy/Cô cần thấy rõ **sản phẩm thực sự có chiều sâu AI cốt lõi** và **nhóm 03 bạn SE đủ năng lực kỹ thuật để tự triển khai** thay vì chỉ gắn chữ "AI" vào tiêu đề.
- **Không nên chỉ nhắn ngắn gọn "đề tài đã có AI rồi"**: Trả lời sơ sài rất dễ bị yêu cầu giải trình lại hoặc bị chỉ định ghép thêm 01 sinh viên AI.
- **Phương án tối ưu (Phương án 1)**: Xác nhận rõ ràng chọn **Phương án 1 — Giữ nguyên đội hình 03 thành viên SE và bổ sung, trình bày chi tiết 04 hạng mục AI cốt lõi** đã được thiết kế bài bản trong sản phẩm **EdgeFin**, kèm dữ liệu huấn luyện, tiêu chí đánh giá định lượng (KPI), phân công phụ trách rõ ràng cho 03 thành viên và đường dẫn tài liệu đề xuất công khai trên GitHub (`https://github.com/Phamtin147/EdgeFin`).

---

## 2. Mẫu Email Phản hồi Chính thức (Copy & Gửi ngay)

**Tiêu đề (giữ nguyên khi bấm Reply All)**:
```text
Re: [KLTN - SE] Đơn xin phép thực hiện Khóa luận Tốt nghiệp nhóm 03 thành viên - Học kỳ Spring 2027 - QE190087
```

**Nội dung email**:

```text
Kính gửi: Phòng Tổ chức & Quản lý Đào tạo và Ban Chủ nhiệm Bộ môn Kỹ thuật Phần mềm Trường Đại học FPT Cơ sở Quy Nhơn,

Em là Phạm Trung Tín (MSSV: QE190087), đại diện nhóm 03 sinh viên đăng ký thực hiện Khóa luận Tốt nghiệp học kỳ Spring 2027 với đề tài EdgeFin.

Nhóm em xin chân thành cảm ơn Quý Thầy/Cô và Phòng Đào tạo đã xem xét và phản hồi kịp thời. Sau khi trao đổi và thống nhất kỹ lưỡng, nhóm em xin xác nhận lựa chọn Phương án 1: Giữ nguyên quy mô 03 thành viên và bổ sung, làm rõ chi tiết các yếu tố AI cốt lõi trong sản phẩm EdgeFin.

Do ở email trước nhóm chỉ mới gửi tên đề tài mà chưa đính kèm mô tả kỹ thuật cụ thể, nhóm em xin kính trình bổ sung chi tiết 04 hạng mục AI cốt lõi mà nhóm sẽ trực tiếp xây dựng, huấn luyện/tinh chỉnh, đánh giá định lượng và tích hợp chạy trực tiếp trên thiết bị (On-Device AI) trong sản phẩm EdgeFin:

1. Mô-đun AI 1 — Trích xuất thông tin giao dịch & Phân loại chi tiêu tiếng Việt 2 tầng chạy On-Device (NLP / Compact SLM):
- Xây dựng bộ dữ liệu thông báo tài chính tiếng Việt đã ẩn danh (EdgeFin-VN-FinNotif, 10.000+ mẫu từ 12+ ngân hàng và ví điện tử phổ biến tại Việt Nam, có tập kiểm thử riêng cho mẫu ngân hàng chưa từng gặp để đối chứng với Regex truyền thống).
- Tầng 1 (Gatekeeper Classifier lượng tử hóa INT8 trên ONNX Runtime, độ trễ < 15 ms): Tự động phân loại và lọc bỏ thông báo OTP, quảng cáo, tin nhắn rác trước khi xử lý.
- Tầng 2 (Structured IE & Categorization): Tinh chỉnh (LoRA/QLoRA) và lượng tử hóa (GGUF Q4_K_M / INT8) mô hình ngôn ngữ nhỏ (SLM) kèm tầng dự phòng Distilled Encoder cho máy RAM thấp, trích xuất dữ liệu có cấu trúc (số tiền, biến động số dư, thương hiệu chuẩn hóa, danh mục chi tiêu, giao dịch chuyển khoản nội bộ) từ nội dung chuyển khoản tiếng Việt không dấu/viết tắt.
- Tích hợp cơ chế Active Learning cục bộ: Ghi nhớ các chỉnh sửa danh mục của người dùng dưới dạng vector để tự thích nghi cá nhân hóa ngay trên thiết bị mà không cần gửi dữ liệu lên máy chủ.

2. Mô-đun AI 2 — Cơ sở dữ liệu Vector nhúng & Trợ lý hỏi đáp tài chính Hybrid RAG chạy hoàn toàn Offline:
- Sử dụng mô hình embedding đa ngữ lượng tử hóa chạy cục bộ kết hợp Vector DB nhúng (SQLite-vec / ObjectBox HNSW) trong cơ sở dữ liệu mã hóa SQLCipher.
- Thiết kế kiến trúc Hybrid SQL + Vector RAG: Kết hợp truy vấn SQL xác định (đảm bảo tính toán cộng/trừ/so sánh số liệu tài chính chính xác 100%, tránh ảo giác số học của LLM) với tìm kiếm ngữ nghĩa Vector và tổng hợp câu trả lời tiếng Việt ngay trên máy (hoạt động ngay cả khi tắt mạng / Airplane Mode).

3. Mô-đun AI 3 — Phát hiện chi tiêu bất thường & Dự báo dòng tiền cá nhân (ML / Time-Series):
- Phát hiện bất thường theo thời gian thực (Isolation Forest kết hợp Modified Z-Score theo hành vi từng danh mục/thương hiệu) để cảnh báo giao dịch trừ tiền trùng lặp, phí gia hạn ẩn hoặc mức chi vượt ngưỡng đột biến.
- Mô hình dự báo dòng tiền và tốc độ tiêu ngân sách cuối tháng (LightGBM / Seasonal Exponential Smoothing xuất sang ONNX) giúp cảnh báo sớm nguy cơ vượt ngân sách.

4. Mô-đun AI 4 — Nhập liệu đa phương thức cho giao dịch tiền mặt (Receipt OCR & Voice-to-Transaction) cùng quản trị MLOps OTA:
- Quét hóa đơn bán lẻ tiếng Việt (On-Device OCR kết hợp bộ trích xuất có cấu trúc từ Mô-đun AI 1) và nhập liệu bằng giọng nói tiếng Việt tự nhiên cho các khoản chi tiền mặt.
- Tích hợp Web Admin Portal đóng vai trò Model Registry quản lý phiên bản model lượng tử hóa, kiểm tra toàn vẹn SHA-256 và cập nhật OTA theo cấu hình phần cứng thiết bị.

5. Tiêu chí đánh giá định lượng (KPI) & Phân công phụ trách trong nhóm 03 thành viên:
- Nhóm cam kết đánh giá định lượng minh bạch trong suốt quá trình Review 1, 2, 3 (Gatekeeper F1 >= 97%, độ chính xác trích xuất số tiền >= 98%, Category Macro-F1 >= 88%, độ chính xác truy vấn số học Hybrid RAG >= 95%, Anomaly F1 >= 85%, Forecast MAPE <= 12%, 0 byte dữ liệu thông báo thô gửi ra bên ngoài).
- Phân công rõ ràng:
  + Phạm Trung Tín (QE190087 - Trưởng nhóm): Phụ trách chính toàn bộ pipeline AI/ML (Dataset, Fine-tuning/Quantization, Vector DB & Offline Hybrid RAG, Anomaly Detection & Cash-Flow Forecast) và kiến trúc hệ thống.
  + Phạm Huỳnh Sum (QE190117): Phụ trách ứng dụng Mobile Flutter, Native Android Event-Driven Notification Listener, hàng đợi chống sót thông báo, tích hợp OCR hóa đơn & Voice input.
  + Lê Kiên Cường (HE191111): Phụ trách Backend đồng bộ mã hóa đầu cuối (E2E Encrypted Sync), ví nhóm/chia tiền, Web Admin Model Registry (MLOps OTA) và kiểm thử bảo mật/QA.

Toàn bộ tài liệu mô tả đề tài, đặc tả kỹ thuật AI và kế hoạch triển khai chi tiết 14 tuần của nhóm đã được cập nhật công khai để Quý Thầy/Cô tiện tham khảo tại:
https://github.com/Phamtin147/EdgeFin

Nhóm em xin cam kết thực hiện đầy đủ các hạng mục AI nêu trên và đảm bảo chất lượng sản phẩm theo đúng tiêu chuẩn KLTN của Nhà trường. Rất mong nhận được sự phê duyệt từ Quý Thầy/Cô và Phòng Đào tạo.

Em xin trân trọng cảm ơn!

Trân trọng,
Phạm Trung Tín
MSSV: QE190087
Chuyên ngành: Kỹ thuật Phần mềm (SE)
SĐT: 0395469889
Email: huhume147@gmail.com
```
