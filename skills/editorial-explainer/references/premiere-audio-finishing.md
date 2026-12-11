# Sound design và finishing trong Adobe Premiere Pro

Dùng khi người dùng chọn Premiere. Đọc skill computer-use hiện có trước khi điều khiển UI. Tôn trọng thư viện/công cụ người dùng chọn; không dùng phần mềm khác rồi báo là đã dựng trong Premiere.

## Khóa picture và voice

1. Lưu bản sao project; xác định sequence hiện hành, fps dạng phân số, frame count, kích thước, điểm bắt đầu, voice gốc và clip audio nhúng. Không suy fps từ tên file.
2. Giữ V1/picture và voice gốc đúng source, in/out, start/end, tốc độ, gain đã được duyệt. Khi có XML baseline, đối chiếu node picture và voice trước/sau; vẫn kiểm tra kết quả trong ứng dụng.
3. Lập ledger sự kiện từ hình thật và lời dẫn: start/landing/end frame, vật liệu, động tác, trọng lượng, foreground/background. Thiết kế âm từ sự kiện nhìn thấy, không rải whoosh theo nhịp tùy ý.

## Chọn âm và đặt cue

- Với EDITORNGHIEPDU/CR Composer: luôn gọi `sfx_status` trước, khám phá schema công cụ đang có; search Việt/Anh theo hành động và vật liệu, preview rồi resolve theo quyền hiện tại. Không tự mua, giả trạng thái subscription hoặc đóng gói lại âm thư viện vào skill.
- Search results/duration có thể thiếu; probe file thật. Kiểm tra attack, tail, noise và chất âm. Không chọn chỉ vì tên có “cinematic”.
- Motion: âm bám hướng và tốc độ; transient landing đúng frame vật thể dừng. Paper/highlight: âm giấy/bút tiết chế. Digital: click/data chỉ khi có sự kiện. Impact dành cho thay đổi trọng lượng/lập luận. Ambience cần lý do và không lấp mọi khoảng im.
- Không gắn SFX cho mọi chữ, mọi zoom. Tránh nhiều transient che phụ âm voice; dùng tương phản và khoảng nghỉ. Riser phải dẫn tới sự kiện rõ, tail không tràn sang ý mới vô cớ.
- Không tái dùng danh sách cue của phim mẫu cho phim khác. Các timecode phụ thuộc picture đã khóa.

## Timeline thật và mix

Tổ chức track gợi ý: VOICE Original; SFX Motion 1/2; Digital; Impact; Tension; Ambience; Paper; Highlights; MUSIC. Chỉ tạo nhóm có nội dung; không bắt phim nào cũng đủ mọi nhóm.

Import vào bin chưa phải chèn vào sequence. Xác nhận từng clip có trên timeline, media online, start/end frame đúng, waveform và track routing hoạt động. Có thể chuẩn bị WAV/XML ngoài ứng dụng để import nếu brief cho phép; finishing và export vẫn phải kiểm tra trong Premiere.

Voice làm chuẩn rõ lời. Music mới chỉ khi được yêu cầu; nếu cần bản nhạc gốc, dùng công cụ phù hợp quyền sử dụng, không lấy một loop thư viện rồi gọi là sáng tác mới. Bản đã duyệt dùng score tổng hợp cục bộ; không coi thư viện SFX là công cụ tạo nhạc AI.

Ưu tiên gain/fade/ducking có thể chỉnh trong Premiere. Nếu bake envelope vào WAV, ghi rõ đã bake; không báo có automation keyframe/pan khi không có. Giữ headroom và tránh clipping; mức loudness cuối tùy đích phát hành, không nâng voice bằng limiter quá mức.

UI có thể hiển thị tên mới nhưng chưa lưu thực sự. Nhập tên bằng thao tác commit thật, lưu, mở/đọc project để xác nhận. Không coi set_value hiển thị thành công là bằng chứng tên track đã được ghi.

## Kiểm tra và export

- Pass SFX riêng: cue/landing, tail, mật độ, cắt âm và tiếng không chủ ý.
- Pass voice + music: intelligibility, ducking, vào/ra nhạc, voice không đổi timing.
- Pass full mix: cân bằng, overload, đồng bộ, đầu/cuối, mọi đoạn nghỉ lời. Có thể solo/mute để kiểm tra nhưng khôi phục trạng thái export.
- Phân biệt nghe thực tế với chỉ quan sát playback/meter hoặc đo waveform. Nếu công cụ không trả audio nghe được, báo giới hạn; không khẳng định đã nghe.
- Export output mới; probe frame count/fps/resolution/duration, audio channels/sample rate, loudness/true peak và sync. Đọc audio QA reference cho Windows và AAC.
- Bàn giao MP4, project, manifest nguồn và cue sheet khi được yêu cầu. Asset có quyền phân phối mới được đưa vào gói bàn giao; không nhúng token/cache riêng.

## Bản mẫu đã duyệt — chỉ làm mốc tham khảo

Phim AI đỏ hoàn thiện có sequence 1920×1080, 30000/1001 fps, 1174 frame; 82 clip SFX rời và một score gốc, giữ picture/voice baseline. Đây là dữ kiện của một project, không phải số lượng cue hay định dạng mặc định cho phim mới. Người dùng đã duyệt kết quả; vẫn phải QC riêng mỗi project.
