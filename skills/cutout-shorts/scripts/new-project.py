#!/usr/bin/env python3
"""python skills/cutout-shorts/scripts/new-project.py NNN-slug [--example NAME]
Tạo shorts/NNN-slug/ với brief.md, feedback.md, publish.md, spec.json (từ ví dụ hoặc khung trống)."""
import json, os, shutil, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
a = sys.argv[1:]
if not a: sys.exit(__doc__)
name = a[0]; ex = a[a.index('--example') + 1] if '--example' in a else None
d = os.path.join(ROOT, 'shorts', name)
if os.path.exists(d): sys.exit(f'Đã có {d}')
os.makedirs(os.path.join(d, 'out'))
if ex:
    shutil.copy(os.path.join(ROOT, 'lib', 'toon', 'examples', ex, 'spec.json'), os.path.join(d, 'spec.json'))
else:
    json.dump({'title': name, 'badge': '', 'speed': 1.1, 'voices': {'narrator': {'pitch': 1.0}}, 'music': {'mood': 'cheery'},
               'lines': [{'text': 'Câu mở đầu (hook ≤ 8 từ).', 'voice': 'narrator'}], 'bg': [{'at': 0, 'type': 'hearts'}],
               'actors': [{'id': 'ti', 'look': 'ti', 'voice': 'narrator', 'x': 360, 'y': 1215, 's': 0.75, 'pop': False, 'track': [{'at': 0, 'mood': 'neutral'}]}],
               'layers': [], 'sfx': []}, open(os.path.join(d, 'spec.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(d, 'brief.md'), 'w', encoding='utf-8').write("""# Brief
- Loạt / nhân vật kể:
- Tình huống (1 câu):
- Hook (≤ 8 từ, 2 giây đầu):
- Twist (dòng cuối):
- Câu cuối nối về câu đầu (loop)? 
- Cầu nối sang video dài (bình luận ghim / mô tả):
- Loại cảnh: chat điện thoại / hội thoại / list / gag thú / khác:
- Rủi ro: bản quyền, từ cấm (chết, tử vong, xác...), nội dung lặp:
""")
open(os.path.join(d, 'feedback.md'), 'w', encoding='utf-8').write('# Góp ý của người dùng\n\n(ghi theo ngày, mỗi mục: nhận xét -> đã sửa gì)\n')
open(os.path.join(d, 'publish.md'), 'w', encoding='utf-8').write("""# Gói đăng
- Tiêu đề (3-8 từ, không từ chỉ cái chết):
- Mô tả (link video dài, khai báo nội dung hoạt hình/tổng hợp):
- Tag:
- Bình luận ghim:
- Chữ thumbnail:
- Nguồn nhạc/asset: nhạc + SFX tự tổng hợp (lib/toon), nhân vật tự vẽ bằng code
""")
print(d)
