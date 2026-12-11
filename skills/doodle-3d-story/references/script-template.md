# Khuôn kịch bản đầy đủ (chạy `scripts/check-script.mjs` trên file này)

Mỗi `## Phần` dựng thành một video riêng và dài 10-15 phút (2.500-3.700 từ lời dẫn); ví dụ dưới đây chỉ là đoạn rút gọn (xem [script-craft.md](script-craft.md)). Ví dụ dưới đây là rút gọn từ phim mẫu đã dựng.

```markdown
# 100 người đại trà ở nơi đủ đầy vs 20 chuyên gia ở sa mạc: ai sống tốt hơn?

> Giả định đã chốt: (dán từ brief.md: ai, ở đâu, luật, thời gian)
> Nguồn dùng chung: US Army FM 21-76 (bản in lại 2006)

## Phần 1 — Ngày đầu tiên
Tóm tắt phần trước: (trống ở phần 1)
Móc cuối phần: Họ chưa có giọt nước nào, nhưng đêm xuống rất nhanh.

### Cảnh 1.1 — kit: sa-mac-dem — nhân vật: Lan, Bảo, Hà
Lời dẫn: Ban ngày nóng bỏng, nhưng sa mạc về đêm lạnh rất nhanh.
Hình: Ba người ngồi bên lửa, hơi thở thành khói, trăng sáng.
Biểu cảm: Lan trung tính, Bảo vui, Hà trung tính.
Nơi: trai_a
Hành động: Hà ngồi @lua, Bảo ngồi @lua; Lan nhặt thùng, khiêng thùng tới @lua, đặt thùng
Kiến thức: Đêm sa mạc có thể xuống tới 10 °C và làm lạnh người thiếu đồ ấm. [FM21-76 ch.13]

### Cảnh 1.2 — kit: sa-mac-dem — nhân vật: Lan, Bảo, Hà
Lời dẫn: Anh Bảo cười: lạnh gì mà lạnh! Rồi anh run lập cập.
Hình: Bảo khoe, rồi run, hà hơi; Lan đưa áo.
Biểu cảm: Bảo vui -> lạnh; Lan, Hà bất ngờ -> vui.
Hành động: Bảo mừng 3s, run; Lan nhặt bảng, đứng cạnh Bảo; Hà vẫy
Kiến thức: (không có, chỉ là hành vi minh họa) [GIẢ ĐỊNH]
```

## Quy tắc
- `Lời dẫn:` là đúng chữ sẽ đọc (một dòng, có thể nhiều câu). Đây là văn bản gửi TTS.
- `Hành động:` **bắt buộc cho cảnh có nhân vật**: ai làm gì, ở đâu (`@điểm`), bao lâu. Cú pháp, danh sách việc/điểm/đạo cụ và quy tắc: [actions.md](actions.md). Check báo lỗi nếu sai tên/việc/điểm.
- `Nơi:` **bắt buộc khi cảnh không ở trại**: id địa điểm (`suoi_kho`, `con_cat`, `hem_da`, `gieng`, `trai_a`, `trai_b`); phải khớp địa danh trong Lời dẫn/Hình. Check báo LỖI nếu lệch. Xem [actions.md](actions.md#địa-điểm-nơi--lời-dẫn-hành-động-cảnh-phải-khớp-nhau).
- `Cỡ cảnh:` (tuỳ chọn) `toan | trung | can | insert | keo-ra | cao`; xem [shots.md](shots.md). Cảnh đổi địa điểm nên là `toan`; cảnh mở đầu nên là `can`/`insert`/`keo-ra`; không hai cảnh liền cùng cỡ.
- `Treo:` (tuỳ chọn) câu hỏi/mối nguy đang treo (mở vòng lặp). Có trong ~45 s đầu, lặp ~3 phút một lần, và ở cảnh cuối phần (móc sang phần sau). Xem [hook.md](hook.md).
- `Nhớ:` (tuỳ chọn) câu quy tắc "nếu... thì..." 9-15 từ của một ý chính cần nhớ; tối đa 3 ý/phần, cảnh tổng kết truy hồi lại. Xem [learning.md](learning.md).
- `Minh họa:` (tuỳ chọn) `id | tiêu đề`: khung sơ đồ cơ chế ở góc phải-trên cho cảnh có kiến thức khoa học thật (vd `bay-hoi | Bẫy hơi nước`). Xem [actions.md](actions.md).
- `Suy luận:` **bắt buộc khi cảnh có dòng Kiến thức mang nguồn thật** (không áp cho `[GIẢ ĐỊNH]`): chuỗi *Thấy → Hiểu → Cân nhắc → Làm → Hệ quả (→ Sửa)* gắn với MỘT nhân vật và lĩnh vực của họ. Xem [character-depth.md](character-depth.md).
- `Hình:` mô tả việc nhân vật làm và máy quay thấy gì; `Biểu cảm:` ghi chuỗi biểu cảm (neu/vui/bất ngờ/lạnh; xem [visual-style.md](visual-style.md)).
- Mỗi dòng `Kiến thức:` kết thúc bằng thẻ nguồn `[tên nguồn + mục]` hoặc `[GIẢ ĐỊNH]` (xem [knowledge.md](knowledge.md)). Không có thẻ thì check báo lỗi.
- `kit:` là bộ cảnh 3D dùng cho cảnh đó (hiện chỉ có `sa-mac-dem`; bộ khác phải dựng thêm, xem [visual-style.md](visual-style.md)).
- Không dùng từ chỉ cái chết trong tựa/lời dẫn (check sẽ chặn).
