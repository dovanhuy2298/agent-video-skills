# Bộ skill làm video YouTube cho AI coding agent

[English](README.md) | **Tiếng Việt**

Năm skill làm video (cùng một skill để tuỳ biến chúng) giúp biến một ý tưởng thành video YouTube hoàn chỉnh (MP4), dựng bằng [HyperFrames](https://www.npmjs.com/package/hyperframes). Dùng được với **Claude Code, Codex, OpenCode, Antigravity**, vì cả bốn đều đọc skill dạng thư mục có `SKILL.md`. Skill viết bằng tiếng Việt và giọng đọc mặc định là tiếng Việt. Quy trình dùng được cho mọi chủ đề.

| Skill | Làm ra gì | Phong cách |
|---|---|---|
| [`doodle-3d-story`](skills/doodle-3d-story) | Video hoạt hình "Nếu... thì sao?" có kiến thức sinh tồn/thực tế thật: kịch bản nhiều phần, giọng đọc, phụ đề, thumbnail | Nhân vật vẽ nguệch đi lại và làm việc trong cảnh 3D ban đêm |
| [`relief-map-video`](skills/relief-map-video) | Video bản đồ lịch sử/chiến dịch trên địa hình thật | Bản đồ nổi khối relief 2.5D, camera nghiêng, tuyến hành quân phát sáng, cờ, số liệu lớn |
| [`pixel-art-video`](skills/pixel-art-video) | Video pixel art 8-bit kèm nhạc chiptune: cảnh, nhân vật và nhạc mô tả trong một file JSON, vẽ bằng engine dùng chung | Pixel art cổ điển, phóng lên 1080p |
| [`cutout-shorts`](skills/cutout-shorts) | YouTube Shorts dọc 9:16: nhân vật 2D cut-out, truyện kể ngôi thứ nhất có twist, cảnh chat và hội thoại, giọng tổng hợp, nhạc và SFX, từ một file JSON | Búp bê và thú cắt giấy phẳng, phụ đề to |
| [`editorial-explainer`](skills/editorial-explainer) | Video tài liệu giải thích có bản đồ, tài liệu highlight, ảnh cắt collage | Chất liệu giấy, ảnh cắt, typography, kèm quy trình hoàn thiện âm thanh |


### Xem trước

| | |
|---|---|
| ![doodle-3d-story preview](docs/media/doodle-3d-story.webp)<br>`doodle-3d-story` · [▶ xem có tiếng](docs/media/doodle-3d-story.mp4) | ![relief-map-video preview](docs/media/relief-map-video.webp)<br>`relief-map-video` · [▶ xem có tiếng](docs/media/relief-map-video.mp4) |
| ![pixel-art-video preview](docs/media/pixel-art-video.webp)<br>`pixel-art-video` · [▶ xem có tiếng](docs/media/pixel-art-video.mp4) | ![editorial-explainer preview](docs/media/editorial-explainer.webp)<br>`editorial-explainer` · [▶ xem có tiếng](docs/media/editorial-explainer.mp4) |
| ![cutout-shorts preview](docs/media/cutout-shorts.webp)<br>`cutout-shorts` · [▶ xem có tiếng](docs/media/cutout-shorts.mp4) | |

Các đoạn ngắn render từ project mẫu của từng skill (khoảng 8 giây, không có giọng đọc), không phải video hoàn chỉnh. Tiếng là giọng tiếng Việt tổng hợp (VieNeu-TTS, chạy bằng container `tts-local`) và nhạc chiptune của pixel-art-video, đều do máy tạo, không dùng âm thanh của bên thứ ba.

### Tuỳ biến theo ý bạn: `custom-video-skill`

Skill thứ tư, [`custom-video-skill`](skills/custom-video-skill), giúp bạn chỉnh ba skill trên. Nói "tuỳ biến skill doodle-3d-story" (hoặc `/custom-video-skill`), agent sẽ hỏi bạn muốn chỉnh skill nào, hỏi nhanh từng mảng (giọng và ngôn ngữ, font và màu, nhân vật, kiểu bản đồ, độ dài kịch bản, thumbnail, các cổng duyệt...), đưa kế hoạch thay đổi, rồi áp dụng vào **bản sao riêng** nên cập nhật skill gốc không ghi đè thay đổi của bạn. Sau đó kiểm tra bằng preview ngắn và ghi nhật ký thay đổi.

## Cài đặt nhanh

Yêu cầu: Node.js 20+, ffmpeg, Chrome/Chromium (HyperFrames dùng để render), Python 3.10+ (`pip install numpy pillow` cho `pixel-art-video` và `cutout-shorts`). Docker kèm card NVIDIA chỉ cần nếu muốn tạo giọng đọc ngay trên máy.

```bash
git clone <repo-url> agent-video-skills
cd agent-video-skills
node install.mjs --tool <claude|codex|opencode|antigravity|antigravity-cli> [--global] [--docker]
```

Script copy skill vào đúng thư mục mà agent của bạn đọc, và sửa các đường dẫn trong tài liệu skill cho khớp nơi cài. Chạy ở thư mục project của bạn (hoặc thêm `--target <đường-dẫn-project>`), rồi **khởi động lại agent**.

| `--tool` | Cài theo project (mặc định) | Cài toàn cục (`--global`) |
|---|---|---|
| `claude` (Claude Code) | `skills/` | `~/skills/` |
| `codex` (Codex CLI) | `.codex/skills/` | `~/.agents/skills/` |
| `opencode` | `.opencode/skills/` | `~/.config/opencode/skills/` |
| `antigravity` (IDE) | `.agent/skills/` | `~/.gemini/antigravity/skills/` |
| `antigravity-cli` | `.agents/skills/` | `~/.gemini/antigravity-cli/skills/` |
| `agents` (chuẩn chung) | `.agents/skills/` | `~/.agents/skills/` |

Ghi chú: OpenCode còn đọc `skills/` và `.agents/skills/`. Nếu bạn dùng nhiều agent, cài một lần vào `.agents/skills/` (`--tool agents`) là đủ cho OpenCode và Antigravity CLI.

Tuỳ chọn: `--skills doodle-3d-story,editorial-explainer` để chỉ cài một phần (`relief-map-video` luôn kéo theo `editorial-explainer`), `--dry` để xem trước mà không ghi gì.

`pixel-art-video` và `cutout-shorts` còn cần engine nằm trong project làm video: `lib/pixel/` + `tools/pixel-art-video.py`, và `lib/toon/` + `tools/toon-video.py` (engine toon lấy font từ `lib/pixel/`). Cài theo project sẽ tự chép giúp, thư mục engine đã có thì không ghi đè. Với cài `--global`, chạy một lần trong project: `node install.mjs --tool <tool> --skills pixel-art-video,cutout-shorts --engine`. Giọng tổng hợp của `cutout-shorts` cần Docker (xem mục Giọng đọc); không có Docker vẫn làm được bản nháp không tiếng bằng `--fake`.

### Cài thủ công (không dùng script)

Copy thư mục `skills/<tên-skill>` vào đường dẫn ở bảng trên. Nhớ cài `editorial-explainer` cùng `relief-map-video`. Trong tài liệu skill, đường dẫn dạng `skills/<tên>/...` là thư mục của skill đó, hãy thay bằng nơi bạn đã cài.

### Giọng đọc (tuỳ chọn)

`doodle-3d-story` và `relief-map-video` tạo giọng qua Docker: VieNeu-TTS (tiếng Việt) và Kokoro (tiếng Anh), sau đó Whisper căn mốc từng từ. Không cần tài khoản hay API key. Cần có `docker-compose.yml` và thư mục `docker/` ở gốc project làm video (`--docker` sẽ copy giúp):

```bash
docker compose build tts-local ai
```

Không có Docker thì tự cung cấp `narration.mp3` cùng mốc thời gian từng từ và bỏ qua bước này.

## Sử dụng

Mở agent trong project và nhờ bằng lời thường:

- "Làm video what-if: 100 người bình thường vs 20 chuyên gia ở sa mạc" → `doodle-3d-story`
- "Làm video bản đồ chiến dịch về trận Bạch Đằng" → `relief-map-video`
- "Làm video giải thích kiểu Vox về ..." → `editorial-explainer`

Mỗi skill sẽ phỏng vấn bạn trước, rồi đi qua các cổng duyệt trước khi render. Đọc `SKILL.md` của từng skill để biết chi tiết các bước. Nếu agent không tự nhận skill, gọi tên skill trong câu lệnh (ví dụ "dùng skill doodle-3d-story").

Muốn agent tự cài đặt giúp, hãy chỉ nó tới [SETUP_FOR_AGENT.md](SETUP_FOR_AGENT.md).

## Giấy phép

[Agent Video Skills License](LICENSE) (mã nguồn mở công khai nhưng có hạn chế, không phải open source chuẩn OSI):

- Bạn được dùng skill để làm video, kể cả video kiếm tiền. Sản phẩm bạn làm ra thuộc về bạn.
- Bạn được chỉnh sửa skill và bán bản đã chỉnh sửa của mình.
- Bạn không được bán bản gốc (nguyên bản hoặc chỉ đổi nhẹ), dù bán riêng hay nằm trong gói, khoá học, listing trả phí. Tặng miễn phí thì được.

Font và thư viện đi kèm giữ giấy phép riêng (xem file license). Tóm tắt này không phải tư vấn pháp lý; nội dung file license mới là căn cứ.
