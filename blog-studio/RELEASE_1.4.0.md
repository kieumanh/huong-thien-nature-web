# Zen Studio 1.4.0

Zen Studio tiếp tục từ v1.3.4 tại [studio.huongthiennature.com](https://studio.huongthiennature.com/). Giao diện quản trị và trang đọc dùng bảng màu, phông chữ và hình ảnh của Hương Thiền Nature. Thanh điều hướng, danh sách bài và trình biên tập có bố cục cho điện thoại và tablet.

Trong trình biên tập hoặc thư viện bài viết, **Xuất bài** tải PDF hoặc Word (.docx) từ bản đã lưu. Với bài đã xuất bản, nút này cũng cung cấp liên kết chia sẻ. Liên kết theo mã bài viết nên tiếp tục hoạt động khi đổi slug. Đưa bài về bản nháp hoặc chuyển vào thùng rác sẽ thu hồi quyền đọc công khai.

Cloudflare Worker sử dụng D1 và R2 hiện có. Worker xác thực quyền đọc dữ liệu xuất. Trình duyệt tạo PDF và DOCX cùng ảnh đã lưu, tối đa 24 ảnh mỗi tệp, và báo số ảnh thiếu. Gói ZIP nhiều bài vẫn dùng đường dẫn API cũ. Việc lưu bài, cập nhật trạng thái và ghi nhật ký thực hiện trong cùng giao dịch D1.

## Kiểm tra bản dựng

Từ thư mục gốc của kho mã, cài phụ thuộc bằng `npm ci` và `npm ci --prefix blog-studio`. Sau đó chạy các lệnh trong `blog-studio/`.

```sh
npm test
../node_modules/.bin/wrangler deploy --dry-run --config wrangler.jsonc
```

Cấu hình này dành riêng cho Worker `huong-thien-blog-studio`. Worker gốc của website chính có cấu hình riêng ở `wrangler.worker.jsonc`.
