# Thumbnail — làm ngay sau khi render xong video

Mỗi video phải có thumbnail trước khi bàn giao. Không đợi người dùng nhắc. Cách làm nhanh, lặp lại được:

1. Render và chuẩn hoá xong video cuối (`*-final.mp4`).
2. Chọn 1–2 khung trong chính video làm ảnh nền (khung có hình giải thích rõ nhất, ít chữ nhỏ). Ví dụ Bạch Đằng: mặt cắt thuyền chạm cọc (giây 221) và biểu đồ triều dựng lại (giây 262).
3. Chạy `assets/thumbnail-toolkit/make_thumbnail.py` cho từng phương án (A/B), xuất `thumbnail/thumbnail-a.jpg`, `thumbnail-b.jpg`. Chép phương án chính thành `thumbnail/thumbnail.jpg`.
4. Mở ảnh xem lại (đọc được ở cỡ nhỏ, chữ không đè nhau, không bị cắt ở mép phải/dưới nơi YouTube chồng giờ phát).
5. Ghi đường dẫn và hai phương án vào `publish-pack.md`; báo người dùng chọn.

## Công thức
- 1280×720, JPG ≤ 2 MB. Chữ: một thanh đỏ đầu loạt (tên series), tên chủ đề to hai dòng (dòng 2 màu đỏ, thường là năm), và một câu hỏi/gợi mở 2 dòng trên nền kem. Tối đa 3 khối chữ, bốn năm từ cho câu hỏi.
- Hình nền bên phải, mờ dần vào nền giấy bằng dải gradient; không dùng ảnh bên thứ ba chưa có giấy phép; chỉ dùng khung từ video của mình.
- Câu hỏi phải là điều video thực sự trả lời hoặc nói thẳng là chưa trả lời được; không giật tít sai sự thật. Không dùng từ về cái chết (chết, tử vong, xác, thi thể, giết, vong hồn…); script từ chối nếu có.
- Font Playfair Display (tiêu đề), Oswald (thanh đỏ): đủ dấu tiếng Việt, OFL.

## Lệnh
```
python -X utf8 skills/editorial-explainer/assets/thumbnail-toolkit/make_thumbnail.py \
  --video videos/<slug>/film/renders/<slug>-vi-final.mp4 --at 221 --crop 830x490+36+110 \
  --kicker "LỊCH SỬ ĐỌC BẰNG SỐ LIỆU" --line1 "BẠCH ĐẰNG" --line2 "1288" --hook "NƯỚC XUỐNG|LÚC MẤY GIỜ?" \
  --assets videos/<slug>/film/assets --hf videos/<slug>/film/node_modules/.bin/hyperframes \
  --workdir videos/<slug>/thumbnail/proj-a --out videos/<slug>/thumbnail/thumbnail-a.jpg
```
`--hook` dùng `|` để xuống dòng. `--crop` là WxH+X+Y trên khung 1280×720 của video. Chỉnh `--bg-top`, `--bg-right`, `--bg-w` nếu hình nền cần dịch chỗ. Cần `ffmpeg` trên PATH và HyperFrames đã cài trong project.
