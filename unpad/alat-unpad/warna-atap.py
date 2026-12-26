#!/usr/bin/env python3
"""Warna atap tiap gedung kampus dari pengukuran citra (id → [r,g,b]), dibersihkan dari rona hijau udara → src/kampus/nyata/gedung/warna-atap.ts.
Pakai: python3 alat-unpad/warna-atap.py atap.json"""
import json, os, sys
D = json.load(open(sys.argv[1])); L = []
for i, (r, g, b) in D.items():
    c = [r * .95, g * .89, b * .84]; t = sum(c) / 3
    # roofs in shade: the paint is the same as on their sunlit neighbours
    if t < 62: c = [v * .3 + w * .7 for v, w in zip([v * 66 / max(t, 8) for v in c], (82, 68, 60))]
    c = [min(236, round(v * (1.12 if t > 150 else 1))) for v in c]
    L.append(f"[{i}, 0x{c[0]:02x}{c[1]:02x}{c[2]:02x}]")
p = os.path.join(os.path.dirname(__file__), "../src/kampus/nyata/gedung/warna-atap.ts")
open(p, "w").write("/** Warna atap tiap gedung kampus, diukur dari citra udara (alat-unpad/warna-atap.py). */\nexport const WARNA_ATAP: ReadonlyMap<number, number> = new Map([\n" + ",\n".join("  " + ", ".join(L[k:k + 6]) for k in range(0, len(L), 6)) + "\n])\n")
