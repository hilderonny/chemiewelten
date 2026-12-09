// Draws a generated map onto a canvas: ground, water, auto-tiled path,
// decorations, landmark. Nodes and the position marker are DOM elements on top.
import { TILE } from './generate.js'
import { drawSprite, spriteCanvas } from '../pixel/raster.js'
import { hex } from '../pixel/palette.js'

const PATH_MIN = 4 // path band covers pixels 4..11 of a tile
const PATH_SIZE = 8

/** Rectangles (tile-local px) of a path cell: centre plus an arm per connected side. */
export function pathRects(path, i) {
  const p = path[i]
  const rects = [[PATH_MIN, PATH_MIN, PATH_SIZE, PATH_SIZE]]
  for (const q of [path[i - 1], path[i + 1]]) {
    if (!q) continue
    if (q.x < p.x) rects.push([0, PATH_MIN, PATH_MIN, PATH_SIZE])
    if (q.x > p.x) rects.push([PATH_MIN + PATH_SIZE, PATH_MIN, TILE - PATH_MIN - PATH_SIZE, PATH_SIZE])
    if (q.y < p.y) rects.push([PATH_MIN, 0, PATH_SIZE, PATH_MIN])
    if (q.y > p.y) rects.push([PATH_MIN, PATH_MIN + PATH_SIZE, PATH_SIZE, TILE - PATH_MIN - PATH_SIZE])
  }
  return rects
}

/**
 * Draws rows [fromRow, fromRow + rows) of the map at integer `scale`;
 * the canvas must be map.width*16*scale × rows*16*scale.
 */
export function drawMap(ctx, map, biome, { scale = 1, fromRow = 0, rows = map.height } = {}) {
  const t = biome.tiles
  const S = TILE * scale
  ctx.imageSmoothingEnabled = false
  ctx.save()
  ctx.translate(0, -fromRow * S)
  const visible = (y, extra = 0) => y + extra >= fromRow && y - extra < fromRow + rows

  for (let y = 0; y < map.height; y++) {
    if (!visible(y)) continue
    for (let x = 0; x < map.width; x++) {
      const tile = map.water[y][x] ? t.water : t.ground[map.ground[y][x]]
      drawSprite(ctx, tile, x * S, y * S, { scale })
    }
  }

  // Path: 1 px edge first, then the texture on top.
  const tex = spriteCanvas(t.path)
  ctx.fillStyle = hex(biome.pathEdge)
  map.path.forEach((p, i) => {
    for (const [rx, ry, rw, rh] of pathRects(map.path, i)) {
      ctx.fillRect((p.x * TILE + rx - 1) * scale, (p.y * TILE + ry - 1) * scale, (rw + 2) * scale, (rh + 2) * scale)
    }
  })
  map.path.forEach((p, i) => {
    for (const [rx, ry, rw, rh] of pathRects(map.path, i)) {
      ctx.drawImage(tex, rx, ry, rw, rh, (p.x * TILE + rx) * scale, (p.y * TILE + ry) * scale, rw * scale, rh * scale)
    }
  })

  for (const d of map.decorations) {
    if (visible(d.y)) drawSprite(ctx, t.decorations[d.kind], d.x * S, d.y * S, { scale })
  }
  const lm = t.landmark
  if (visible(map.landmark.y, 1)) {
    drawSprite(ctx, lm, map.landmark.x * S + S / 2 - (lm.w * scale) / 2, (map.landmark.y + 1) * S - lm.h * scale, { scale })
  }
  ctx.restore()
}
