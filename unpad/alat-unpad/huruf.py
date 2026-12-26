#!/usr/bin/env python3
"""Garis tepi huruf untuk tulisan timbul di gedung: public/nyata/huruf.json.

    python3 alat-unpad/huruf.py Poppins-Bold.ttf LiberationSerif-Bold.ttf Poppins-Regular.ttf

Yang ketiga hanya huruf besarnya. Semua huruf berlisensi SIL Open Font License. Satuannya seperseribu em, kurvanya sudah diluruskan."""
import json, sys
from pathlib import Path
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont

HURUF = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,-&/()'·"


class Pena(BasePen):
    def __init__(s, gs, k):
        super().__init__(gs); s.k, s.c, s.q = k, [], None

    def _moveTo(s, p): s.q = [p]
    def _lineTo(s, p): s.q.append(p)

    def _qCurveToOne(s, a, b):
        p = s.q[-1]
        for i in range(1, 5): t = i / 4; s.q.append(tuple((1 - t) ** 2 * p[k] + 2 * t * (1 - t) * a[k] + t * t * b[k] for k in (0, 1)))

    def _curveToOne(s, a, b, c):
        p = s.q[-1]
        for i in range(1, 6): t = i / 5; s.q.append(tuple((1 - t) ** 3 * p[k] + 3 * t * (1 - t) ** 2 * a[k] + 3 * t * t * (1 - t) * b[k] + t ** 3 * c[k] for k in (0, 1)))

    def _closePath(s):
        q = [(round(x * s.k), round(y * s.k)) for x, y in s.q]; r = []
        for p in q:
            if not r or p != r[-1]: r.append(p)
        if len(r) > 1 and r[0] == r[-1]: r.pop()
        if len(r) > 2: s.c.append([v for p in r for v in p])


out = {}
for nama, f in zip(("tebal", "serif", "tipis"), sys.argv[1:4]):
    F = TTFont(f); gs, cm, k = F.getGlyphSet(), F.getBestCmap(), 1000 / F["head"].unitsPerEm; h = {}
    for c in HURUF if nama != "tipis" else HURUF[:26] + " ":
        if ord(c) not in cm: continue
        g = cm[ord(c)]; p = Pena(gs, k); gs[g].draw(p); h[c] = {"l": round(gs[g].width * k), "k": p.c}
    tinggi = max(h["H"]["k"][0][1::2])
    out[nama] = {"tinggi": tinggi, "h": h}
p = Path(__file__).resolve().parent.parent / "public/nyata/huruf.json"
p.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False)); print(p, p.stat().st_size // 1024, "KiB", {k: v["tinggi"] for k, v in out.items()})
