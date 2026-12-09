"""Project Natural Earth (public domain) geometry for the Tonkin Gulf overview into SVG path data.
Usage: python -I geo_project.py <dir-with-ne-geojson> <out.json>
Deterministic. View: lon 103.9..109.4, lat (computed) so that 1280x720 fits."""
import json, math, sys
src, out = sys.argv[1], sys.argv[2]
LON0, LON1 = 103.9, 109.4
LAT_C = 21.3
COS = math.cos(math.radians(LAT_C))
K = 1280.0 / ((LON1 - LON0) * COS)          # px per degree latitude
LAT1 = 22.75                                  # top of view
def proj(lon, lat): return ((lon - LON0) * COS * K, (LAT1 - lat) * K)
def inv(x, y): return (LON0 + x / (COS * K), LAT1 - y / K)

def clip_poly(pts, xmin, ymin, xmax, ymax):
    def clip(pts, inside, inter):
        out = []
        for i in range(len(pts)):
            a, b = pts[i - 1], pts[i]
            ia, ib = inside(a), inside(b)
            if ib:
                if not ia: out.append(inter(a, b))
                out.append(b)
            elif ia: out.append(inter(a, b))
        return out
    def ix(xv):  return lambda a, b: (xv, a[1] + (b[1]-a[1])*(xv-a[0])/(b[0]-a[0]))
    def iy(yv):  return lambda a, b: (a[0] + (b[0]-a[0])*(yv-a[1])/(b[1]-a[1]), yv)
    for ins, it in ((lambda p: p[0] >= xmin, ix(xmin)), (lambda p: p[0] <= xmax, ix(xmax)),
                    (lambda p: p[1] >= ymin, iy(ymin)), (lambda p: p[1] <= ymax, iy(ymax))):
        if not pts: return []
        pts = clip(pts, ins, it)
    return pts

def dp(pts, eps):
    if len(pts) < 3: return pts
    def d(p, a, b):
        dx, dy = b[0]-a[0], b[1]-a[1]
        if dx == dy == 0: return math.hypot(p[0]-a[0], p[1]-a[1])
        t = max(0, min(1, ((p[0]-a[0])*dx + (p[1]-a[1])*dy) / (dx*dx + dy*dy)))
        return math.hypot(p[0]-a[0]-t*dx, p[1]-a[1]-t*dy)
    keep = [False]*len(pts); keep[0] = keep[-1] = True
    stack = [(0, len(pts)-1)]
    while stack:
        i, j = stack.pop(); mx, mi = 0, -1
        for k in range(i+1, j):
            dd = d(pts[k], pts[i], pts[j])
            if dd > mx: mx, mi = dd, k
        if mx > eps: keep[mi] = True; stack += [(i, mi), (mi, j)]
    return [p for p, kf in zip(pts, keep) if kf]

def path(rings, eps=0.6, close=True):
    s = []
    for r in rings:
        r = dp(r, eps)
        if len(r) < 3 and close: continue
        s.append('M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in r) + ('Z' if close else ''))
    return ''.join(s)

box = (-60, -60, 1340, 780)
res = {}
for f in json.load(open(f'{src}/ne_10m_admin_0_countries.geojson', encoding='utf-8'))['features']:
    a3 = f['properties'].get('ADM0_A3') or f['properties'].get('ADM0_A3_US')
    if a3 not in ('VNM', 'CHN', 'LAO', 'KHM', 'THA'): continue
    g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    rings = []
    for poly in polys:
        outer = [proj(lo, la) for lo, la in poly[0]]
        c = clip_poly(outer, *box)
        if len(c) >= 3: rings.append(c)
    res[a3] = path(rings)
rivers = []
names = set()
for f in json.load(open(f'{src}/ne_10m_rivers_lake_centerlines.geojson', encoding='utf-8'))['features']:
    g = f['geometry']; lines = g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]
    for ln in lines:
        pts = [proj(lo, la) for lo, la in ln]
        if any(-20 < x < 1300 and -20 < y < 740 for x, y in pts):
            names.add(f['properties'].get('name'))
            rivers.append((f['properties'].get('name'), pts))
res['rivers_names'] = sorted(n for n in names if n)
res['rivers'] = {}
for n, pts in rivers:
    res['rivers'].setdefault(n, [])
    res['rivers'][n].append(path([pts], 0.5, close=False))
places = {'Thang Long': (105.85, 21.03), 'Lang Son': (106.76, 21.85), 'Van Don': (107.43, 21.07),
          'Bach Dang': (106.78, 20.93), 'Mong Cai': (107.97, 21.53)}
res['places'] = {k: [round(v, 1) for v in proj(*ll)] for k, ll in places.items()}
res['meta'] = {'LON0': LON0, 'LON1': LON1, 'LAT1': LAT1, 'K': K, 'COS': COS}
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
print({k: (len(v) if isinstance(v, str) else v if k in ('places', 'meta', 'rivers_names') else len(v)) for k, v in res.items()})
