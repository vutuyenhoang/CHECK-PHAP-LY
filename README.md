# CHECK PHÁP LÝ

Nền tảng web tra cứu văn bản pháp luật Việt Nam **đang áp dụng tại một ngày cụ thể** (thuế, hải quan, bản quyền, sở hữu trí tuệ, công văn) và hỏi đáp có trích dẫn điều khoản.

## Tính năng (MVP)

- **Tra cứu**: tìm theo từ khóa, số hiệu, tên văn bản; gõ có dấu hoặc không dấu. Mặc định chỉ hiện văn bản đang áp dụng tại "Ngày áp dụng"; văn bản đã hết hiệu lực được ẩn và có liên kết để xem.
- **Chi tiết văn bản**: thông tin số hiệu, ngày ban hành, ngày hiệu lực, ngày hết hiệu lực; điều khoản; quan hệ thay thế, sửa đổi, hướng dẫn (hai chiều).
- **Hỏi đáp AI** (Claude): chỉ đưa cho AI các điều khoản đang áp dụng tại ngày đã chọn; câu trả lời có Kết luận, Căn cứ, Cần làm rõ. Mọi trích dẫn được đối chiếu lại với dữ liệu, trích dẫn không có trong dữ liệu bị loại.
- **Lưu trữ lai**: chỉ mục văn bản đồng bộ trước; toàn văn tải từ nguồn chính thống khi có người mở văn bản lần đầu rồi lưu lại (`lib/nguon/toan-van.ts`, chỉ cho phép tên miền nhà nước).

## Chạy thử

Yêu cầu Node.js 20 trở lên.

```bash
npm install
npm run db:seed          # nạp 12 văn bản mẫu (Thuế, Hải quan)
cp .env.example .env     # điền ANTHROPIC_API_KEY để dùng Hỏi đáp
npm run dev              # http://localhost:3000
```

Khóa API Claude: đăng nhập bằng `ant auth login` hoặc đặt `ANTHROPIC_API_KEY`. Không có khóa thì tra cứu vẫn chạy, trang Hỏi đáp báo "Chưa cấu hình khóa API".

Kiểm thử: `npm test` · Kiểm tra kiểu: `npm run typecheck`

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `lib/db.ts` | SQLite (better-sqlite3), lược đồ bảng và chỉ mục FTS5 bỏ dấu tiếng Việt |
| `lib/hieu-luc.ts` | Tính tình trạng hiệu lực tại một ngày (văn bản và từng điều khoản) |
| `lib/kho.ts` | Lưu, tìm kiếm, lấy căn cứ cho AI, quan hệ văn bản |
| `lib/hoi-dap.ts` | Gọi Claude (`claude-opus-5-5`, structured output) và kiểm tra trích dẫn |
| `lib/nhap-lieu.ts` | Định dạng và kiểm tra dữ liệu nhập |
| `lib/nguon/toan-van.ts`, `lib/tach-dieu.ts` | Tải toàn văn khi cần, tách thành các Điều |
| `app/` | Giao diện Next.js: trang chủ, tra cứu, chi tiết văn bản, hỏi đáp, API `/api/hoi-dap` |

## Nhập dữ liệu

Đặt các tệp JSON (mỗi tệp là một mảng văn bản) vào `data/nhap/` rồi chạy `npm run ingest`. Định dạng một văn bản xem `data/van-ban-mau.json` và `VanBanNhapSchema` trong `lib/nhap-lieu.ts`. Các trường chính:

- `ngay_hieu_luc` (bắt buộc), `ngay_het_hieu_luc` (ngày đầu tiên không còn hiệu lực), `het_hieu_luc_mot_phan`
- `la_cong_van: true` cho công văn (hiển thị là tài liệu tham khảo, không phải văn bản quy phạm)
- `nguon_url`: trang toàn văn trên nguồn chính thống, dùng để tải toàn văn khi cần
- `dieu_khoan[].hieu_luc_tu / hieu_luc_den`: khi một điều bị sửa đổi có hiệu lực khác văn bản gốc
- `quan_he[]`: `thay_the`, `sua_doi`, `huong_dan`

## Lưu ý về dữ liệu

- **Dữ liệu mẫu**: số hiệu và ngày hiệu lực theo thông tin công bố; nội dung điều khoản là **bản tóm tắt minh họa**, chưa đối chiếu nguyên văn (trang hiển thị cảnh báo).
- **Nguồn**: dùng Cơ sở dữ liệu quốc gia về pháp luật (vbpl.vn), Công báo, các cổng thông tin của Chính phủ, Cục Thuế, Hải quan, Cục Bản quyền, Cục Sở hữu trí tuệ. Không thu thập từ các trang thương mại như thuvienphapluat.vn (quy chế của trang cấm thu thập tự động và dùng cho AI).
- **Chưa làm**: bộ đồng bộ tự động chỉ mục từ vbpl.vn (cần xác nhận cách khai thác dữ liệu và điều kiện sử dụng với Bộ Tư pháp), tải lên hợp đồng để rà soát, tài khoản và theo dõi văn bản.

Kết quả chỉ để tham khảo, không thay thế ý kiến luật sư hoặc cơ quan có thẩm quyền.
