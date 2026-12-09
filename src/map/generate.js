// Pure, deterministic area map generator. Same input → same map.
//
// Grid is WIDTH tiles wide; rows grow with the lesson count. The path starts
// at the bottom and winds upwards: node i sits on row H-2-2i, the row between
// two nodes carries the horizontal connection. A landmark (32×32, centred on
// its anchor cell) marks the end of the path at the top.

export const WIDTH = 8
export const TILE = 16

/** Seeded PRNG (mulberry32) from a string. */
export function seededRandom(seed) {
  let h = 1779033703 ^ seed.length
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  let s = h >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * @param {{ lessonCount: number, biome: { tiles: { ground: any[], decorations: any[] } }, seed: string }} input
 * seed is the area id.
 * @returns {{ width, height, ground: number[][], water: boolean[][], path: {x,y}[],
 *   nodes: {x,y,pathIndex}[], landmark: {x,y}, decorations: {x,y,kind}[] }}
 */
export function generateMap({ lessonCount, biome, seed }) {
  const rand = seededRandom(seed)
  const int = (min, max) => min + Math.floor(rand() * (max - min + 1))
  const n = Math.max(0, lessonCount)
  const height = 2 * Math.max(n, 1) + 4

  // Waypoints: one per lesson (or a virtual start without lessons), then the landmark.
  const xs = []
  let x = int(1, WIDTH - 2)
  for (let i = 0; i < Math.max(n, 1); i++) {
    if (i > 0) {
      let nx
      do nx = int(1, WIDTH - 2); while (Math.abs(nx - x) < 2)
      x = nx
    }
    xs.push(x)
  }
  const last = xs.length - 1
  const lx = (() => { let v; do v = int(1, WIDTH - 2); while (v === xs[last] && WIDTH > 3 && rand() < 0.5); return v })()

  const path = []
  const nodes = []
  const step = (px, py) => path.push({ x: px, y: py })
  xs.forEach((nx, i) => {
    const y = height - 2 - 2 * i
    if (i > 0) {
      // up from the previous node, across, then up onto this node
      const prevX = xs[i - 1]
      const dir = Math.sign(nx - prevX)
      for (let cx = prevX; cx !== nx; cx += dir) step(cx, y + 1)
      step(nx, y + 1)
    }
    step(nx, y)
    if (i < n) nodes.push({ x: nx, y, pathIndex: path.length - 1 })
  })
  const topY = height - 2 - 2 * last
  const dir = Math.sign(lx - xs[last])
  for (let cx = xs[last]; cx !== lx; cx += dir) step(cx, topY - 1)
  step(lx, topY - 1)
  step(lx, topY - 2)
  const landmark = { x: lx, y: topY - 2 }

  // Cells that stay free of water and decorations.
  const blocked = new Set(path.map((p) => `${p.x},${p.y}`))
  for (let dy = -1; dy <= 0; dy++) for (let dx = -1; dx <= 1; dx++) blocked.add(`${lx + dx},${landmark.y + dy}`)
  for (const nd of nodes) for (let dx = -1; dx <= 1; dx++) blocked.add(`${nd.x + dx},${nd.y - 1}`) // position marker stands here

  const groundKinds = biome.tiles.ground.length
  const decoKinds = biome.tiles.decorations.length
  const ground = []
  const water = []
  const decorations = []
  for (let y = 0; y < height; y++) {
    ground.push([])
    water.push([])
    for (let gx = 0; gx < WIDTH; gx++) {
      const r = rand()
      ground[y].push(r < 0.6 ? 0 : 1 + Math.floor(rand() * (groundKinds - 1)))
      water[y].push(false)
    }
  }
  // Small ponds: a seed cell plus a neighbour, only on free cells.
  const ponds = Math.max(1, Math.floor(height / 10))
  for (let i = 0; i < ponds; i++) {
    const px = int(0, WIDTH - 2)
    const py = int(0, height - 1)
    for (const [cx, cy] of [[px, py], [px + 1, py]]) if (!blocked.has(`${cx},${cy}`)) water[cy][cx] = true
  }
  for (let y = 0; y < height; y++) {
    for (let gx = 0; gx < WIDTH; gx++) {
      if (blocked.has(`${gx},${y}`) || water[y][gx]) continue
      if (rand() < 0.28) decorations.push({ x: gx, y, kind: Math.floor(rand() * decoKinds) })
    }
  }
  return { width: WIDTH, height, ground, water, path, nodes, landmark, decorations }
}
