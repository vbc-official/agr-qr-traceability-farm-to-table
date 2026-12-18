# Thiết lập hệ thống QR truy xuất nguồn gốc nông sản từ trang trại

> **Nhóm chuyên môn:** Nông nghiệp, OCOP, HTX & ESG Xanh | **Kho độc lập:** `vbc-official/agr-qr-traceability-farm-to-table` | **Giấy phép:** MIT

Hướng dẫn thiết kế cấu trúc dữ liệu, quy trình gắn mã lô, lựa chọn chuẩn GS1/TCVN 12850:2019 và triển khai tem QR truy xuất nguồn gốc điện tử cho nông sản từ khâu gieo trồng đến tay người tiêu dùng.

---

## 1. Chức năng cốt lõi của Skill

Skill này giúp AI Agent và người dùng thực hiện trọn vẹn nghiệp vụ **Thiết lập hệ thống QR truy xuất nguồn gốc nông sản từ trang trại** theo quy trình chuẩn hóa:
1. **Kiểm tra & thu thập đủ đầu vào bắt buộc:** Tự động rà soát 4 trường dữ liệu đầu vào trước khi xử lý.
2. **Thực thi theo quy trình 5 bước chuẩn:** Dẫn dắt từng bước từ phân tích điều kiện, áp dụng căn cứ pháp lý đến hoàn thiện hồ sơ/kết quả đầu ra.
3. **Kiểm soát rủi ro & nghiệm thu:** Áp dụng các quy tắc kiểm soát bắt buộc, cảnh báo lỗi thường gặp và xuất checklist nghiệm thu 4 điểm.

## 2. Khi nào kích hoạt & Câu lệnh gọi mẫu

- Hợp tác xã hoặc doanh nghiệp nông sản muốn triển khai tem QR truy xuất nguồn gốc thực sự (không phải QR tĩnh chỉ dẫn về website công ty) để vào siêu thị hoặc thi OCOP.
- Cần chuẩn hóa dữ liệu truy xuất theo Cổng thông tin truy xuất nguồn gốc sản phẩm hàng hóa quốc gia.
- Xây dựng quy trình gán mã lô (Batch/Lot) để khoanh vùng thu hồi nhanh khi có sự cố an toàn thực phẩm.

**Ví dụ câu lệnh gọi AI Agent (Prompt mẫu):**
- *"Áp dụng skill `agr-qr-traceability-farm-to-table` để thực hiện: Thiết lập hệ thống QR truy xuất nguồn gốc nông sản từ trang trại."*
- *"Kiểm tra dữ liệu đầu vào và lập checklist nghiệm thu cho nghiệp vụ Thiết lập hệ thống QR truy xuất nguồn gốc nông sản từ trang trại."*
- *"Hướng dẫn chi tiết từng bước và cảnh báo lỗi thường gặp khi làm Thiết lập hệ thống QR truy xuất nguồn gốc nông sản từ trang trại."*

## 3. Căn cứ pháp lý & Chuẩn nghiệp vụ

- TCVN 12850:2019 - Truy xuất nguồn gốc - Yêu cầu chung đối với chuỗi cung ứng và TCVN 13274:2020 về hướng dẫn định dạng các mã dùng cho truy xuất nguồn gốc.
- Quyết định 100/QĐ-TTg phê duyệt Đề án triển khai, áp dụng và quản lý hệ thống truy xuất nguồn gốc.
- Thông tư 02/2024/TT-BKHCN quy định về quản lý truy xuất nguồn gốc sản phẩm, hàng hóa (hiệu lực từ 01/06/2024).

## 4. Dữ liệu đầu vào cần chuẩn bị

| Trường dữ liệu | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Chuỗi công đoạn sản xuất** | Các bước từ đầu vào (giống, phân, thuốc) -> canh tác -> thu hoạch -> sơ chế/đóng gói -> vận chuyển -> phân phối. |
| **Hệ thống mã định danh** | Mã số doanh nghiệp/GTIN (GS1) nếu đã đăng ký, mã vùng trồng (PUC), mã cơ sở đóng gói (PHC). |
| **Dữ liệu sự kiện (CTE/KDE)** | Thông tin cần hiển thị cho người tiêu dùng và thông tin lưu nội bộ (ngày thu hoạch, lô hàng, kết quả test nhanh/COA). |
| **Phương thức in ấn & dán tem** | Quy cách bao bì, máy in tem nhiệt/in trực tiếp lên thùng carton và phần mềm quản lý truy xuất dự kiến sử dụng. |

**Mẫu JSON đầu vào (`input.json`):**
```json
{
  "Chuỗi công đoạn sản xuất": "<Các bước từ đầu vào (giống, phân, thuốc) -> canh>",
  "Hệ thống mã định danh": "<Mã số doanh nghiệp/GTIN (GS1) nếu đã đăng ký, mã>",
  "Dữ liệu sự kiện (CTE/KDE)": "<Thông tin cần hiển thị cho người tiêu dùng và th>",
  "Phương thức in ấn & dán tem": "<Quy cách bao bì, máy in tem nhiệt/in trực tiếp l>"
}
```

## 5. Quy trình thực hiện chi tiết từng bước

### Bước 1: Phân biệt QR truy xuất nguồn gốc động và QR tĩnh giới thiệu
  - Loại bỏ cách làm cũ dùng 1 mã QR cố định trỏ về trang chủ website/Facebook; thiết lập mã QR biến đổi theo từng lô sản xuất (Batch/Lot) hoặc từng đơn vị sản phẩm.
  - Đảm bảo dữ liệu tối thiểu theo Thông tư 02/2024/TT-BKHCN: tên sản phẩm, hình ảnh, tên đơn vị sản xuất/kinh doanh, địa chỉ, các công đoạn sản xuất/chế biến và thời gian thực hiện.

### Bước 2: Thiết kế cấu trúc mã định danh (GTIN + Lot/Batch) theo TCVN 12850
  - Quy ước cấu trúc mã lô thống nhất nội bộ: ví dụ `[Mã vùng trồng]-[Mã sản phẩm]-[Ngày thu hoạch YYMMDD]-[Số thứ tự mẻ]`.
  - Nếu hướng tới chuỗi bán lẻ hiện đại hoặc xuất khẩu, sử dụng chuẩn GS1 Digital Link để một mã QR vừa quét được tại quầy thu ngân vừa tra cứu web.

### Bước 3: Xác định các Điểm kiểm soát tới hạn (CTE) và Dữ liệu cốt lõi (KDE)
  - Thiết lập các sự kiện bắt buộc phải ghi nhận vào phần mềm: Xuất vật tư, Phun thuốc/Bón phân, Thu hoạch (số kg), Đóng gói (số thùng/túi), Xuất kho.
  - Đính kèm minh chứng số (ảnh chụp, phiếu kiểm nghiệm lô, chứng nhận VietGAP/OCOP) gắn trực tiếp vào từng mã lô.

### Bước 4: Tích hợp phần mềm, in tem chống giả/biến đổi và thử nghiệm quét
  - Lựa chọn nền tảng truy xuất nguồn gốc kết nối được với Cổng thông tin truy xuất quốc gia (hoặc hệ thống của Sở KH&CN/Sở NN&PTNT địa phương).
  - In thử nghiệm tem QR trên chất liệu chống ẩm/chống rách (phù hợp kho lạnh/nông sản ướt), quét kiểm tra tốc độ tải trang và độ chính xác dữ liệu trên cả iOS và Android.

### Bước 5: Vận hành thu hồi giả lập (Mock Recall) và quản lý kích hoạt tem
  - Thiết lập quy trình kích hoạt tem theo lô trước khi xe hàng rời kho để tránh tình trạng quét mã báo chưa có dữ liệu.
  - Chạy bài kiểm tra truy xuất ngược giả lập: chọn ngẫu nhiên 1 mã QR trên kệ hàng, truy ngược trong vòng dưới 2 giờ phải ra được đúng hộ trồng, ngày bón phân/phun thuốc và các khách hàng khác cùng lô.

## 6. Công thức, Định mức & Quy tắc kiểm soát

- Nguyên tắc 1 bước lùi - 1 bước tiến (One step back - One step forward): Mỗi mắt xích trong chuỗi phải lưu được nguồn nhận hàng (ai giao, lô nào) và nơi giao hàng (giao cho ai, số lượng bao nhiêu).
- Cấu trúc dữ liệu theo Thông tư 02/2024/TT-BKHCN: Bắt buộc có 08 nhóm thông tin tối thiểu (tên hàng hóa, hình ảnh, đơn vị sản xuất, địa chỉ, công đoạn sản xuất, thời gian, mã truy xuất, tiêu chuẩn áp dụng).
- Mục tiêu diễn tập thu hồi (Mock Recall): Phải xác định được 100% đường đi và nguồn gốc lô hàng nghi ngờ trong thời gian tối đa 2-4 giờ.

## 7. Lỗi thường gặp & Checklist nghiệm thu

### Lỗi thực tế cần tránh
- [!] In hàng vạn tem QR có cùng một đường link cố định trỏ về trang giới thiệu chung, khi cơ quan quản lý hoặc siêu thị kiểm tra bị đánh giá là không có hệ thống truy xuất nguồn gốc.
- [!] Nông dân và công nhân đóng gói quên nhập dữ liệu thu hoạch/đóng gói lên app khiến người tiêu dùng quét mã thấy trắng thông tin hoặc lỗi 404.
- [!] Dùng giấy decal thường dán lên rau củ, trái cây bảo quản lạnh khiến tem bị nhòe mực, rách nát không quét được mã.

### Checklist đầu ra bắt buộc
- [ ] Sơ đồ quy ước cấu trúc mã lô (Batch/Lot) và luồng dữ liệu CTE/KDE từ trang trại đến bàn ăn
- [ ] Bảng đối chiếu tuân thủ 08 nhóm thông tin bắt buộc theo Thông tư 02/2024/TT-BKHCN
- [ ] Quy trình vận hành chuẩn (SOP) kích hoạt tem QR tại nhà đóng gói
- [ ] Kịch bản diễn tập truy xuất ngược và thu hồi sản phẩm (Mock Recall)

## 8. Hướng dẫn Cài đặt & Cấu trúc Kho

### Cài đặt trực tiếp vào dự án / công cụ AI
```bash
git clone https://github.com/vbc-official/agr-qr-traceability-farm-to-table.git
```

- **Antigravity Plugin:** chép thư mục này vào `%USERPROFILE%\.gemini\config\plugins\agr-qr-traceability-farm-to-table` (Windows) hoặc `~/.gemini/config/plugins/agr-qr-traceability-farm-to-table` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** chép `skills/agr-qr-traceability-farm-to-table/` vào `.agents/skills/agr-qr-traceability-farm-to-table` hoặc `.claude/skills/agr-qr-traceability-farm-to-table`.

### Cấu trúc tệp trong Repository
```text
agr-qr-traceability-farm-to-table/
├── SKILL.md                              # Hướng dẫn chuẩn cho AI Agent (YAML + 6 mục)
├── skills/agr-qr-traceability-farm-to-table/SKILL.md         # Bản tương thích Plugin/Agents
├── plugin.json                           # Metadata Antigravity Plugin
├── README.md                             # Tài liệu hướng dẫn đầy đủ
└── assets/icon.svg
```

## Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
