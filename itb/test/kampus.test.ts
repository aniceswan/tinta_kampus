import assert from "node:assert/strict"
import { test } from "node:test"
import { loadCampus } from "../src/kampus/campus.ts"
import { WalkGraph } from "../src/kampus/walk.ts"
import { buildingInfo, infoOf } from "../src/kampus/data/info.ts"

const campus = loadCampus()
const graph = new WalkGraph(campus)
const named = (re: RegExp) => campus.buildings.find((b) => re.test(b.name))

test("the campus's landmarks are on the map, on campus, at their surveyed size", () => {
  const sizes: Array<[RegExp, number, number]> = [
    // the halls to the stone pillars of their galleries, from the aerial survey and the photographs
    [/^Aula Barat/, 64.2, 38.1],
    [/^Aula Timur/, 70.4, 38.1],
    // the twins to their eaves, and the deck of the Campus Center, as measured in photographs and the aerial survey
    [/^Labtek V$/, 106.5, 28.7],
    [/^Labtek VIII$/, 106.7, 28.7],
    // the walls of the hall; its roof reaches 4.6 m past them
    [/^Masjid Salman ITB$/, 26.9, 26.8],
    [/^Sasana Budaya Ganesha$/, 158.6, 141.1],
    [/^Perpustakaan Pusat ITB$/, 54.2, 50.8],
    [/^Campus Center Timur$/, 53, 20.6],
    [/^GKU Timur$/, 66.5, 29]
  ]
  const [x0, y0, x1, y1] = campus.data.area
  for (const [re, length, width] of sizes) {
    const b = named(re)
    assert.ok(b, `${re} is on the map`)
    assert.ok(b.campus, `${b.name} belongs to the campus`)
    assert.ok(b.centre[0] > x0 && b.centre[0] < x1 && b.centre[1] > y0 && b.centre[1] < y1, `${b.name} is inside the area`)
    assert.ok(Math.abs(b.rect.length - length) < 2.5 && Math.abs(b.rect.width - width) < 2.5, `${b.name} is ${b.rect.length.toFixed(1)} × ${b.rect.width.toFixed(1)} m, surveyed ${length} × ${width}`)
  }
  assert.equal(named(/^Aula Barat/)!.style, "aula")
  assert.equal(named(/^Labtek V$/)!.style, "labtek")
  assert.equal(named(/^Masjid Salman ITB$/)!.style, "salman")
  assert.equal(named(/^Sasana Budaya Ganesha$/)!.style, "sabuga")
  // the Aulas face each other across the Boulevard: west and east of it
  assert.ok(named(/^Aula Barat/)!.centre[0] < 0 && named(/^Aula Timur/)!.centre[0] > 0)
})

test("the walkers' network reaches every building's door from every street", () => {
  assert.equal(graph.doors.size, campus.buildings.length)
  assert.ok(graph.sources.length >= 4, "people come from several streets")
  assert.ok(graph.sources.some((s) => /Ganesha/.test(s.label)) || graph.sources.some((s) => /Tamansari/.test(s.label)))
  for (const s of graph.sources)
    for (const b of campus.buildings) {
      if (!b.campus) continue
      const path = graph.path(s.node, graph.doors.get(b.id)!.node)
      assert.ok(path.length > 0, `${b.label} is reachable from ${s.label}`)
    }
  // a walk across campus is about as long as it should be: Aula Barat to the central library, ±550 m
  const a = graph.doors.get(named(/^Aula Barat/)!.id)!, l = graph.doors.get(named(/^Perpustakaan Pusat/)!.id)!
  const route = graph.path(a.node, l.node)
  let length = 0
  for (let i = 1; i < route.length; i++) length += Math.hypot(graph.points[route[i]!]![0] - graph.points[route[i - 1]!]![0], graph.points[route[i]!]![1] - graph.points[route[i - 1]!]![1])
  assert.ok(length > 450 && length < 800, `${Math.round(length)} m`)
})

test("every building history entry finds its building and cites https sources", () => {
  const campus = loadCampus()
  for (const [re, info] of buildingInfo) {
    assert.ok(campus.buildings.some((b) => re.test(b.name)), `no building for ${re}`)
    assert.ok(info.sources.length > 0 && info.history.length > 0, `${re} needs history and sources`)
    for (const s of info.sources) assert.match(s.url, /^https:\/\//)
  }
  const named = (n: string) => campus.buildings.find((b) => b.name.startsWith(n))!
  assert.match(infoOf(named("Aula Barat"))!.architect!, /Maclaine Pont/)
  assert.match(infoOf(named("Masjid Salman"))!.architect!, /Noe'man/)
  // Labtek I's entry is not Labtek II's, IV's or IX's
  for (const b of campus.buildings.filter((b) => /^Labtek (II|IV|IX)/.test(b.name))) assert.notEqual(infoOf(b)?.official, "Labtek I")
})

