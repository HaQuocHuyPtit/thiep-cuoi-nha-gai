# Nhạc nền

Đặt file nhạc vào folder này với tên **chính xác**:

```
assets/music/background.mp3
```

Tên phải viết thường, đuôi `.mp3` (không phải `.MP3`) — GitHub Pages phân biệt hoa/thường.

## Yêu cầu file

| | Khuyên dùng |
|---|---|
| Định dạng | MP3 (chạy trên mọi trình duyệt, kể cả iPhone) |
| Bitrate | 128 kbps |
| Dung lượng | 3–5 MB (bài ~4 phút). Tối đa nên < 10 MB để khách mở nhanh bằng 4G |
| Độ dài | Bài nào cũng được — nhạc tự lặp lại |

File quá nặng? Nếu máy có `ffmpeg` (`brew install ffmpeg`):

```bash
ffmpeg -i bai-goc.mp3 -b:a 128k -ac 2 assets/music/background.mp3
```

## Tuỳ chỉnh (trong `index.html`, thẻ `<audio id="bgm">`)

```html
<audio id="bgm" src="assets/music/background.mp3" loop preload="metadata"
       data-volume="0.6" data-start="0" data-fade="1500"></audio>
```

- `data-volume` — âm lượng từ `0` đến `1` (mặc định `0.6`)
- `data-start` — phát từ giây thứ mấy, ví dụ `"12"` để bỏ qua 12 giây intro
- `data-fade` — nhạc to dần trong bao nhiêu mili-giây khi bật (`"0"` = tắt hiệu ứng)

Muốn dùng tên file khác: sửa `src="..."` ở thẻ trên.

> Khi test trên máy bằng `python3 -m http.server`, `data-start` **không có tác dụng** (nhạc luôn phát từ đầu) vì server này không hỗ trợ tua file. Trên GitHub Pages thì chạy bình thường. Muốn test tua trên máy: `npx serve` hoặc `npx http-server`.

> Lưu ý: iPhone (Safari) không cho trang web đổi âm lượng — nhạc sẽ phát theo âm lượng máy, `data-volume` và `data-fade` không có tác dụng trên iPhone.

## Cách nhạc hoạt động

- Trình duyệt **chặn tự phát nhạc** khi khách chưa chạm vào trang → nhạc bắt đầu ở lần chạm đầu tiên, hoặc khi bấm nút nốt nhạc góc phải trên.
- Khách bấm nút để tắt → nhạc không tự bật lại.
- Khách chuyển tab / khoá màn hình → nhạc tạm dừng, quay lại thì phát tiếp.
- Chưa có file → nút hiện mờ, bấm vào báo thiếu file. Trang vẫn hoạt động bình thường.

## Bản quyền

Thiệp đăng công khai trên GitHub Pages nên ai có link đều nghe/tải được file nhạc. Với thiệp cưới cá nhân thường không sao, nhưng tránh để link thiệp ở nơi công khai rộng rãi nếu dùng nhạc có bản quyền.
