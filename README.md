# Thiệp cưới online — Ninh Ý & Quốc Huy

Trang tĩnh thuần HTML/CSS/JS, không cần build. Chạy được trên GitHub Pages miễn phí.

## Cấu trúc

```
index.html              ← nội dung thiệp (sửa chữ ở đây)
tao-link.html           ← công cụ tạo link mời riêng cho từng khách
serve.py                ← server chạy thử trên máy (không cache)
google-apps-script/     ← script lưu lời chúc vào Google Sheets + hướng dẫn
css/style.css           ← giao diện, bảng màu ở đầu file (:root)
js/main.js              ← nhạc nền, form RSVP
assets/images/          ← ảnh đã nén dùng cho web
assets/music/           ← nhạc nền (background.mp3)
images/, template/      ← ảnh gốc & mẫu tham khảo (không đưa lên web, xem .gitignore)
```

## Chạy thử trên máy

```bash
cd online-wedding-invitation
python3 serve.py
```

`serve.py` luôn gửi bản mới nhất (không cache), sửa file xong chỉ cần reload. Nếu dùng `python3 -m http.server` thay thế, trình duyệt có thể giữ bản cũ → bấm **Cmd + Shift + R** để tải lại hoàn toàn.

Mở http://localhost:8000. Muốn xem khổ điện thoại: Chrome → F12 → bật Device toolbar (Ctrl/Cmd+Shift+M).
Xem trên điện thoại thật cùng Wi-Fi: mở `http://<IP-máy-tính>:8000`.

> Đừng mở trực tiếp file `index.html` bằng double-click — nhạc nền và một số tính năng cần chạy qua server.

## Thêm ảnh

1. Nén ảnh trước (ảnh gốc 10–15MB sẽ làm trang rất chậm). Trên macOS:
   ```bash
   sips -Z 1600 -s format jpeg -s formatOptions 72 images/ANH_GOC.JPG --out assets/images/anh-1.jpg
   ```
   Ảnh nhỏ (khung dải ảnh, polaroid) dùng `-Z 800` là đủ.
2. Trong `index.html`, tìm khung tương ứng, ví dụ:
   ```html
   <div class="photo" style="--ratio: 4 / 5"><span>Ảnh 1</span></div>
   ```
   thêm thẻ `<img>` vào trong:
   ```html
   <div class="photo" style="--ratio: 4 / 5"><span>Ảnh 1</span><img src="assets/images/anh-1.jpg" alt="" loading="lazy" /></div>
   ```
   Ảnh tự cắt vừa khung. Đổi tỉ lệ khung bằng `--ratio`.

**Lưu ý:** GitHub Pages phân biệt hoa/thường — `anh-1.JPG` khác `anh-1.jpg`. Nên đặt tên file chữ thường, không dấu, không khoảng trắng.

## Nhạc nền

Đặt file MP3 vào `assets/music/background.mp3` (khuyên dùng 128kbps, khoảng 3–5MB).

- Trình duyệt **không cho tự phát nhạc có tiếng** khi khách chưa tương tác. Nhạc sẽ bắt đầu ở lần chạm đầu tiên vào trang, hoặc khi bấm nút nốt nhạc góc phải trên.
- Chưa có file nhạc thì nút hiện mờ, bấm vào sẽ báo thiếu file.

## Trang mở đầu & tên khách

Khi mở link, khách thấy trang mở đầu (tên cô dâu chú rể, ngày cưới, nút **Mở thiệp**). Bấm nút → thiệp hiện ra và nhạc nền nổi lên.

Dòng "Thân mời …" mặc định là **Anh Chị**. Để mời đích danh từng người, thêm `?to=` vào cuối link:

```
https://<username>.github.io/wedding/?to=Anh Nam và gia đình
```

Zalo/Messenger sẽ tự mã hoá dấu cách và chữ có dấu, cứ gõ tiếng Việt bình thường.

**Tạo link hàng loạt:** mở `tao-link.html` (ví dụ `http://localhost:8000/tao-link.html` hoặc `https://<username>.github.io/wedding/tao-link.html`), dán danh sách khách — mỗi dòng một tên — trang sẽ tạo link riêng cho từng người kèm nút **Sao chép**. Danh sách được nhớ trên trình duyệt của bạn, không gửi đi đâu.

## Đưa lên GitHub Pages (miễn phí)

1. Tạo repo mới trên GitHub, ví dụ `wedding` (để **Public** — Pages miễn phí yêu cầu repo public).
2. Đẩy code lên:
   ```bash
   git init
   git add .
   git commit -m "Thiệp cưới"
   git branch -M main
   git remote add origin https://github.com/<username>/wedding.git
   git push -u origin main
   ```
3. Trên GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. Sau 1–2 phút, thiệp có ở: `https://<username>.github.io/wedding/`

Muốn link gọn `https://<username>.github.io/`: đặt tên repo đúng là `<username>.github.io`.

Mỗi lần sửa xong: `git add . && git commit -m "cập nhật" && git push` — trang tự cập nhật sau ~1 phút.

### Giới hạn GitHub Pages cần biết

| Giới hạn | Mức | Ảnh hưởng |
|---|---|---|
| Mỗi file | < 100MB | MP3, ảnh đã nén đều thoải mái |
| Dung lượng site | ≤ 1GB | Đủ cho vài chục ảnh đã nén |
| Băng thông | ~100GB/tháng (mềm) | Trang ~5MB × hàng nghìn lượt xem vẫn dư |

## Việc còn lại

- [ ] Điền thông tin thật: ngày giờ, ngày âm lịch, nhà hàng, địa chỉ, link Google Maps, timeline, câu chuyện
- [ ] Thêm ảnh vào 15 khung
- [ ] Thêm nhạc nền
- [ ] Nối sổ lời chúc với Google Sheets — làm theo [google-apps-script/HUONG-DAN.md](google-apps-script/HUONG-DAN.md). Chưa nối thì lời chúc chỉ lưu trên máy đang mở (chế độ thử)
- [ ] Sau khi có link GitHub Pages: đổi `og:image` trong `index.html` thành link tuyệt đối (`https://<username>.github.io/wedding/assets/images/hero.jpg`) để Zalo/Facebook hiện ảnh xem trước
