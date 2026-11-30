# Nối sổ lời chúc với Google Sheets (miễn phí, ~5 phút)

Sau khi làm xong, mọi lời chúc khách gửi sẽ:
- lưu thành từng dòng trong Google Sheet của bạn (kèm việc khách có đến hay không), và
- hiển thị ngay dưới form RSVP trên thiệp cho tất cả khách cùng xem (tên, lời chúc, và **Sẽ đến / Không đến được** nếu đang bật `data-show-attend="true"`).

## Bước 1 — Tạo Google Sheet

1. Vào https://sheets.new (đăng nhập Google), đặt tên ví dụ **Lời chúc đám cưới**.
2. Không cần tạo cột — script tự tạo sheet `LoiChuc` với các cột: Thời gian | Tên | Lời chúc | Tham dự | Hiện.

## Bước 2 — Dán script

1. Trong Google Sheet: menu **Extensions (Tiện ích mở rộng) → Apps Script**.
2. Xoá hết code mẫu, dán toàn bộ nội dung file [`Code.gs`](Code.gs) vào.
3. Bấm biểu tượng **Lưu** (💾).

## Bước 3 — Deploy thành Web App

1. Bấm **Deploy (Triển khai) → New deployment (Tùy chọn triển khai mới)**.
2. Bấm biểu tượng bánh răng ⚙ cạnh "Select type" → chọn **Web app**.
3. Điền:
   - **Execute as (Thực thi với tư cách):** *Me (tài khoản của bạn)*
   - **Who has access (Người có quyền truy cập):** **Anyone (Bất kỳ ai)** ← bắt buộc, để khách không cần đăng nhập
4. Bấm **Deploy** → Google hỏi cấp quyền → **Authorize access** → chọn tài khoản →
   nếu hiện "Google hasn't verified this app": bấm **Advanced → Go to … (unsafe)** → **Allow**.
   (Đây là script của chính bạn nên an toàn; cảnh báo xuất hiện vì script chưa được Google duyệt công khai.)
5. Copy **Web app URL** — dạng `https://script.google.com/macros/s/AKfy…/exec`
6. **Kiểm tra:** dán link đó vào thanh địa chỉ trình duyệt và mở. Thấy dòng `{"ok":true,"items":[]}` là script đã chạy đúng
   (sheet `LoiChuc` cũng sẽ tự xuất hiện trong Google Sheet).

## Bước 4 — Dán link vào thiệp

Trong `index.html`, tìm dòng:

```html
<section class="section rsvp" id="rsvp" data-endpoint="">
```

dán link vào giữa hai dấu ngoặc kép:

```html
<section class="section rsvp" id="rsvp" data-endpoint="https://script.google.com/macros/s/AKfy…/exec">
```

Lưu lại, reload thiệp → dòng "Chế độ thử" biến mất, gửi thử một lời chúc → xuất hiện trong Sheet và trên thiệp.

## Quản lý lời chúc

- **Ẩn một lời chúc** (spam, nhầm…): bỏ tích ô cột **Hiện** của dòng đó → reload thiệp là mất.
- **Xem ai đến / không đến:** cột **Tham dự** (Có / Không). Có thể lọc hoặc đếm bằng `=COUNTIF(D:D;"Có")`.
- Khách chỉ xác nhận tham dự (không viết lời chúc): hiện trên thiệp khi bật `data-show-attend="true"`, ẩn khi tắt.
- Muốn giấu thông tin ai đến / không đến khỏi thiệp: trong `index.html` đổi `data-show-attend="true"` thành `"false"`.

## Sửa script sau này

Nếu sửa `Code.gs`, phải **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**
thì thay đổi mới có hiệu lực. Link Web App giữ nguyên, không cần sửa lại `index.html`.
