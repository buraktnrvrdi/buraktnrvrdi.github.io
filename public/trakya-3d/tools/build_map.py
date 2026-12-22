"""Builds data/map.json: district borders, terrain, rivers, roads, railways and settlements of Turkish Thrace.

Inputs (not kept in the repository):
  --tiles   folder with Terrarium elevation tiles, zoom 9, saved as X_Y.png (x 292-296, y 189-192)
            https://s3.amazonaws.com/elevation-tiles-prod/terrarium/9/X/Y.png
  --borders geoBoundaries-TUR-ADM2_simplified.geojson   (github.com/wmgeolab/geoBoundaries)
  --ne      folder with ne_10m_roads.json and ne_10m_railroads.json   (github.com/nvkelso/natural-earth-vector)
Needs: numpy, pillow, shapely, geonamescache
"""
import argparse, base64, heapq, json, math, os, zlib
import numpy as np
from PIL import Image
from shapely.geometry import LineString, Point, shape
from shapely.ops import linemerge, nearest_points, unary_union

ap = argparse.ArgumentParser()
ap.add_argument('--tiles', required=True); ap.add_argument('--borders', required=True)
ap.add_argument('--ne', required=True); ap.add_argument('--out', default='data/map.json')
A = ap.parse_args()

# name used on the page -> name in the border file
PROV = {
    'edirne': ['Edirne Merkez', 'Keşan', 'Uzunköprü', 'İpsala', 'Havsa', 'Meriç', 'Enez', 'Süloğlu', 'Lalapaşa'],
    'kirklareli': ['Kırklareli Merkez', 'Lüleburgaz', 'Babaeski', 'Vize', 'Pınarhisar', 'Demirköy', 'Pehlivanköy', 'Kofçaz'],
    'tekirdag': ['Süleymanpaşa', 'Çorlu', 'Çerkezköy', 'Kapaklı', 'Ergene', 'Hayrabolu', 'Malkara', 'Marmaraereğlisi', 'Muratlı', 'Saray', 'Şarköy'],
}
# rough places of the landmark models, in the order used in js/content.js
PLACES = {
    'Edirne Merkez': [(26.6, 41.675), (26.5, 41.7), (26.53, 41.62), (26.57, 41.77)],
    'Keşan': [(26.45, 40.63), (26.63, 40.855), (26.62, 40.66)],
    'Uzunköprü': [(26.685, 41.27), (26.62, 41.35), (26.72, 41.12)],
    'İpsala': [(26.33, 40.95), (26.30, 40.915), (26.385, 40.92)],
    'Havsa': [(26.82, 41.55), (26.90, 41.62)],
    'Meriç': [(26.42, 41.19), (26.50, 41.10)],
    'Enez': [(26.085, 40.725), (26.10, 40.66), (26.22, 40.76)],
    'Süloğlu': [(26.93, 41.80), (26.91, 41.75)],
    'Lalapaşa': [(26.73, 41.84), (26.85, 41.92)],
    'Kırklareli Merkez': [(27.225, 41.735), (27.12, 41.70), (27.33, 41.95)],
    'Lüleburgaz': [(27.355, 41.405), (27.45, 41.33), (27.47, 41.50)],
    'Babaeski': [(27.095, 41.432), (27.08, 41.42), (27.14, 41.37)],
    'Vize': [(27.765, 41.573), (27.72, 41.52), (28.09, 41.635), (27.7, 41.62)],
    'Pınarhisar': [(27.52, 41.625), (27.55, 41.76)],
    'Demirköy': [(27.557, 41.84), (27.97, 41.83), (27.77, 41.82), (28.0, 41.88)],
    'Pehlivanköy': [(26.925, 41.345), (26.92, 41.36)],
    'Kofçaz': [(27.16, 41.945), (27.25, 42.0)],
    'Süleymanpaşa': [(27.509, 40.982), (27.4667, 40.9156), (27.545, 40.99), (27.53, 41.0), (27.36, 41.0), (27.33, 41.09)],
    'Çorlu': [(27.8, 41.16), (27.915, 41.14), (27.8656, 41.1885)],
    'Çerkezköy': [(27.971, 41.2954), (28.005, 41.272)],
    'Kapaklı': [(27.985, 41.33), (27.9, 41.31), (27.9056, 41.3533)],
    'Ergene': [(27.7527, 41.2769), (27.875, 41.245), (27.64, 41.33)],
    'Hayrabolu': [(27.17, 41.13), (27.105, 41.215), (27.02, 41.1)],
    'Malkara': [(26.9, 40.893), (26.97, 40.99), (26.88, 40.81)],
    'Marmaraereğlisi': [(27.952, 40.978), (27.9539, 40.9682), (27.84, 41.02)],
    'Muratlı': [(27.5, 41.18), (27.4838, 41.2), (27.44, 41.125)],
    'Saray': [(27.8918, 41.4813), (28.1151, 41.5888), (27.98, 41.5), (27.8, 41.42)],
    'Şarköy': [(27.246, 40.685), (27.3, 40.712), (27.36, 40.79), (27.06, 40.62)],
}
X0, Y0, NX, NY = 292, 189, 5, 4
M = np.zeros((NY * 256, NX * 256))
for j in range(NY):
    for i in range(NX):
        a = np.asarray(Image.open(os.path.join(A.tiles, f'{X0+i}_{Y0+j}.png')).convert('RGB')).astype(float)
        M[j*256:j*256+256, i*256:i*256+256] = a[..., 0]*256 + a[..., 1] + a[..., 2]/256 - 32768
R, C = M.shape
WORLD = 512 * 256


def height(lon, lat):
    x = (lon + 180) / 360 * WORLD - X0*256 - .5
    y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * WORLD - Y0*256 - .5
    x, y = min(max(x, 0), C-1.001), min(max(y, 0), R-1.001)
    i, j = int(x), int(y); u, v = x-i, y-j
    return (M[j, i]*(1-u) + M[j, i+1]*u)*(1-v) + (M[j+1, i]*(1-u) + M[j+1, i+1]*u)*v


def lonlat(k):
    j, i = divmod(int(k), C)
    return (X0*256 + i + .5)/WORLD*360 - 180, math.degrees(math.atan(math.sinh(math.pi*(1 - 2*(Y0*256 + j + .5)/WORLD))))


r4 = lambda pts: [[round(x, 4), round(y, 4)] for x, y in pts]
D = {}
border = {f['properties']['shapeName']: shape(f['geometry']) for f in json.load(open(A.borders))['features']
          if 25.9 < shape(f['geometry']).centroid.x < 28.4 and 40.4 < shape(f['geometry']).centroid.y < 42.2}
for names in PROV.values():
    for n in names:
        D[n] = border[n] if n in border else border[n.replace('Merkez', 'merkez')]
ALL = unary_union([g.buffer(.0005) for g in D.values()])

W, E, S, N, dx, dy = 25.85, 28.32, 40.40, 42.14, .0042, .00315
nx, ny = int((E-W)/dx) + 1, int((N-S)/dy) + 1
Q = np.array([[round(min(max(height(W+i*dx, N-j*dy), -60), 1300)) for i in range(nx)] for j in range(ny)], '<i2')
d = Q.copy(); d[:, 1:] -= Q[:, :-1]
dem = base64.b64encode(zlib.compress(d.tobytes(), 9)).decode()

# Rivers: fill the pits, follow the steepest way down, and count the cells that drain through each cell.
seen, to, order, q = np.zeros((R, C), bool), -np.ones(R*C, int), [], []
for j in range(R):
    for i in range(C):
        if j in (0, R-1) or i in (0, C-1) or M[j, i] <= 0:
            heapq.heappush(q, (M[j, i], j*C+i)); seen[j, i] = True
while q:
    e, k = heapq.heappop(q); order.append(k); j, i = divmod(k, C)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            J, I = j+a, i+b
            if 0 <= J < R and 0 <= I < C and not seen[J, I]:
                seen[J, I] = True; to[J*C+I] = k; heapq.heappush(q, (max(e, M[J, I]), J*C+I))
acc = np.ones(R*C)
for k in reversed(order):
    if to[k] >= 0: acc[to[k]] += acc[k]
cell = (360/WORLD*111.32*math.cos(math.radians(41.2)))**2
big = (acc > 170/cell) & (M.ravel() > 0); up = np.zeros(R*C, int)
for k in np.where(big)[0]:
    if to[k] >= 0: up[to[k]] += 1
near, rivers = ALL.buffer(.02), []
for k in np.where(big)[0]:
    if up[k] == 1: continue
    line, a = [k], acc[k]
    while to[line[-1]] >= 0:
        line.append(to[line[-1]])
        if not big[line[-1]] or up[line[-1]] != 1: break
    if len(line) > 4:
        s = np.array([lonlat(x) for x in line])
        for _ in range(4): s[1:-1] = (s[:-2] + 2*s[1:-1] + s[2:])/4
        L = LineString(s).simplify(.0015)
        if L.intersects(near): rivers.append([round(a*cell), r4(L.coords)])


def lines(name, ok):
    out = []
    for f in json.load(open(os.path.join(A.ne, name)))['features']:
        if f['geometry'] and ok(f['properties']):
            g = shape(f['geometry'])
            if g.intersects(ALL):
                b = g.intersection(ALL.buffer(.03)); out += [l for l in getattr(b, 'geoms', [b]) if l.length > .002]
    m = linemerge(out) if len(out) > 1 else out[0]
    return [l.simplify(.0006) for l in getattr(m, 'geoms', [m])]


roads = [[1, r4(l.coords)] for l in lines('ne_10m_roads.json', lambda p: p['type'] == 'Major Highway')]
roads += [[0, r4(l.coords)] for l in lines('ne_10m_roads.json', lambda p: p['type'] != 'Major Highway')]
rail = [r4(l.coords) for l in sorted(lines('ne_10m_railroads.json', lambda p: True), key=lambda l: -l.length)]

import geonamescache
SAME = {'Tekirdağ': 'Süleymanpaşa', 'Marmara Ereğlisi': 'Marmaraereğlisi', 'Edirne': 'Edirne Merkez', 'Kırklareli': 'Kırklareli Merkez'}
towns = [('Mürefte', 27.2463, 40.6705), ('Hoşköy', 27.2985, 40.7125), ('İğneada', 27.976, 41.876), ('Kıyıköy', 28.093, 41.635), ('Erikli', 26.46, 40.645), ('Alpullu', 27.145, 41.37)]
for c in geonamescache.GeonamesCache(min_city_population=500).get_cities().values():
    if c['countrycode'] in ('TR', 'BG', 'GR'): towns.append((SAME.get(c['name'], c['name']), c['longitude'], c['latitude']))
settle, used = [], set()
for t, o, a in towns:
    for n, g in D.items():
        if g.contains(Point(o, a)) and t not in used: settle.append([t, round(o, 4), round(a, 4), n]); used.add(t)
for n, g in D.items():      # a district whose centre is missing from the list gets one at its first landmark
    if n not in used and n != 'Ergene': settle.append([n, *PLACES[n][0], n]); print('centre added:', n)

out = {}
for p, names in PROV.items():
    for n in names:
        g = D[n]; b = g.bounds; inner = g.buffer(-.005); pts = []
        for a in PLACES[n]:
            v = Point(a); v = v if inner.contains(v) else nearest_points(inner, v)[0]; pts.append([round(v.x, 4), round(v.y, 4)])
        best = (-1, 0)
        x0, x1 = int((b[0]+180)/360*WORLD) - X0*256, int((b[2]+180)/360*WORLD) - X0*256 + 1
        for j in range(R):
            la = lonlat(j*C)[1]
            if b[1] <= la <= b[3]:
                for i in range(max(0, x0), min(C, x1+1)):
                    if M[j, i] > best[0] and g.contains(Point(lonlat(j*C+i)[0], la)): best = (M[j, i], j*C+i)
        out[n] = {'prov': p, 'ring': r4(g.exterior.simplify(.001).coords), 'c': [round(g.centroid.x, 4), round(g.centroid.y, 4)], 'pts': pts,
                  'area': round(g.area*111.32*111.1*math.cos(math.radians(g.centroid.y))), 'top': round(best[0]), 'topAt': r4([lonlat(best[1])])[0]}
        print(f"{p:11}{n:19}{out[n]['area']:6} km2 {out[n]['top']:5} m  ring {len(out[n]['ring'])}")
json.dump({'W': W, 'N': N, 'dx': dx, 'dy': dy, 'nx': nx, 'ny': ny, 'dem': dem, 'riv': rivers, 'road': roads, 'rail': rail, 'set': settle, 'd': out},
          open(A.out, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(settle), 'settlements,', len(rivers), 'river parts,', len(roads), 'roads, rail', [round(LineString(l).length*95) for l in rail], os.path.getsize(A.out)//1024, 'KB')
