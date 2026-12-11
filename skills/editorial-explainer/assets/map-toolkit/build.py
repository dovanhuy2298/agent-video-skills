"""Inject generated assets into composition sources. Deterministic. Usage: python -I tools/build.py (from film/)."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
geo = json.load(open(root / 'assets/maps/tonkin.json', encoding='utf-8'))
sym = (root / 'tools/symbols.frag.svg').read_text(encoding='utf-8')
rep = {
  '{{SYMBOLS}}': sym,
  '{{VNM}}': geo['VNM'], '{{CHN}}': geo['CHN'], '{{LAO}}': geo['LAO'],
  '{{HONG}}': ''.join(geo['rivers'].get('Hong', [])), '{{DA}}': ''.join(geo['rivers'].get('Da', [])),
  '{{META}}': json.dumps(geo['meta']), '{{PLACES}}': json.dumps(geo['places']),
}
for src in sorted((root / 'tools').glob('*.src.html')):
    s = src.read_text(encoding='utf-8')
    for k, v in rep.items(): s = s.replace(k, v)
    out = root / 'compositions' / src.name.replace('.src.html', '.html')
    out.write_text(s, encoding='utf-8'); print('built', out.name, len(s))
