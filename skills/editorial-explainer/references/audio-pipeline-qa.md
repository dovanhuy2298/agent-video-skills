# Audio pipeline, Windows và kiểm chứng

## Audit trước render

Liệt kê tất cả voice/music/SFX/ambience, audio của footage và pre-render; source path, offset/in/out, tốc độ, gain, fade, mute/solo, routing. Phân biệt voice tách riêng với voice đã mix. Voice-only phải dùng nguồn voice gốc; mute mixed track không tự giữ được giọng.

Giữ voice cùng timing; không regenerate, time-stretch, pitch hoặc thêm hiệu ứng nếu không được yêu cầu. So sánh waveform/correlation khi cần xác minh, tính đúng offset và channel mapping. Không suy “chỉ voice” từ một audio stream: nhiều lớp có thể đã trộn vào đó.

## EPERM và file tạm trên Windows

1. Chạy `npx hyperframes doctor` trong đúng môi trường; xác minh binary FFmpeg/FFprobe và đọc log đầy đủ. Kiểm tra help/schema của phiên bản đang dùng.
2. Ghi source/destination tuyệt đối của thao tác thất bại và stage tạo/ghi/rename. Kiểm tra file tồn tại, output trùng source, quyền thư mục, file readonly, path dài/ký tự Unicode, process render song song, player/indexer/antivirus giữ file. EPERM một mình chưa chứng minh nguyên nhân nào.
3. Dùng thư mục temp riêng mỗi job và tên riêng mỗi process/attempt; giữ phần mở rộng đúng cho encoder. Không chia sẻ tên cố định giữa nhiều worker. Khi cần atomic rename, staging cùng volume đích.
4. Đợi FFmpeg kết thúc, lấy exit code và stderr, đóng toàn bộ handle/stream rồi mới rename. Không chỉ đợi sự kiện spawn hay dùng một khoảng sleep cố định thay cho xác nhận hoàn tất.
5. Kiểm tra audio tạm hợp lệ rồi mới publish output. Retry có giới hạn/backoff chỉ cho lock tạm thời đã nhận diện; log từng lần, không nuốt warning. Cleanup đúng file của job sau khi handle được giải phóng; không kill tất cả FFmpeg hoặc xóa file của job khác.
6. Đối số subprocess là mảng riêng, tránh chuỗi shell có dấu cách/Unicode; không tự thêm dấu quote vào giá trị path API. Kiểm tra asset path local và output mới bằng thử đọc/ghi an toàn.
7. Báo nguyên nhân “đã xác nhận” chỉ khi có bằng chứng log/process/handle hoặc tái hiện kiểm soát. Không tắt audio correctness check, bỏ audio hoặc đổi engine để né lỗi.

## Export và sync

Giữ fps dạng phân số, số frame và timing sequence hiện tại. Probe file thật, decode audio, kiểm tra cả đầu/giữa/cuối và đoạn không lời. Frame preview HTML và exit code wrapper không đủ chứng minh MP4 hoàn chỉnh.

AAC có thể có priming/timestamp offset. Đo tương quan audio decoded với reference đã align tại nhiều vị trí để phân biệt offset cố định với drift. Không áp dụng một số bù cố định cho mọi export. Nếu cần remux sửa timestamp, chỉ bù lượng đã đo, giữ codec-copy video và xác minh packet hash video, frame count, audio đầu/cuối không bị cắt.

Trong bản mẫu đã duyệt, raw Premiere AAC có offset cố định 1023 sample ở 48 kHz; đã đo và sửa bằng remux, giữ H.264 packet hash. Con số này chỉ thuộc export đó, không phải quy tắc Premiere. Final đo được khoảng -20 LUFS integrated và -4.2 dBFS true peak mỗi kênh stereo; đây là kết quả mẫu, không phải target bắt buộc.

Khi yêu cầu hình tuyệt đối không đổi: đối chiếu clip/timing baseline và hình xuất tại các mốc; nếu codec-copy thì đối chiếu compressed packet hash. Không đòi pixel-hash giống khi video được encode lại lossy; giải thích phương pháp so sánh.
