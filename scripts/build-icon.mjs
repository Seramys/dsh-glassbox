/**
 * Generate the 128×128 plugin icon: a brand-purple rounded square with a white
 * shield and a "glass box" inset. Pure Node builtins (zlib), no dependencies.
 *
 * Run: node scripts/build-icon.mjs
 */
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'

const W = 128
const H = 128
const px = Buffer.alloc(W * H * 4)

const purple = [99, 91, 255]
const white = [255, 255, 255]

function set(x, y, [r, g, b], a = 255) {
  if (x < 0 || y < 0 || x >= W || y >= H) return
  const i = (y * W + x) * 4
  px[i] = r
  px[i + 1] = g
  px[i + 2] = b
  px[i + 3] = a
}

/** Signed-distance rounded rectangle, radius 26. */
function inRounded(x, y, left, top, right, bottom, radius) {
  const cx = Math.max(left + radius, Math.min(x, right - radius))
  const cy = Math.max(top + radius, Math.min(y, bottom - radius))
  return (x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2
}

/** Point-in-polygon (ray cast). */
function inPoly(x, y, points) {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i]
    const [xj, yj] = points[j]
    const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi
    if (intersects) inside = !inside
  }
  return inside
}

const shield = [
  [64, 22],
  [98, 36],
  [98, 68],
  [64, 104],
  [30, 68],
  [30, 36],
]

for (let y = 0; y < H; y += 1) {
  for (let x = 0; x < W; x += 1) {
    if (inRounded(x, y, 4, 4, 123, 123, 26)) {
      const t = y / H
      set(x, y, [
        Math.round(purple[0] * (0.92 + 0.08 * (1 - t))),
        Math.round(purple[1] * (0.92 + 0.08 * (1 - t))),
        Math.round(purple[2] * (0.92 + 0.08 * (1 - t))),
      ])
    }
    if (inPoly(x + 0.5, y + 0.5, shield)) set(x, y, white)
  }
}

// "Glass box": a brand-purple inset outline suggesting a transparent pane.
for (let y = 50; y <= 72; y += 1) {
  for (let x = 46; x <= 82; x += 1) {
    const edge = x <= 50 || x >= 78 || y <= 54 || y >= 68
    if (edge) set(x, y, purple)
  }
}
// Two diagonal reflections inside the box.
for (let i = 0; i < 16; i += 1) set(56 + i, 66 - i, purple, 180)
for (let i = 0; i < 10; i += 1) set(62 + i, 66 - i, purple, 120)

// Encode PNG: one filter byte (0) per row, then RGBA.
const raw = Buffer.alloc((W * 4 + 1) * H)
for (let y = 0; y < H; y += 1) {
  raw[y * (W * 4 + 1)] = 0
  px.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4)
}

const crcTable = new Int32Array(256).map((_, n) => {
  let c = n
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c
})
function crc32(buf) {
  let c = -1
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ -1) >>> 0
}
function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, crc])
}

const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(W, 0)
ihdr.writeUInt32BE(H, 4)
ihdr[8] = 8 // bit depth
ihdr[9] = 6 // RGBA
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw)),
  chunk('IEND', Buffer.alloc(0)),
])

writeFileSync(new URL('../icon.png', import.meta.url), png)
console.log('wrote icon.png', png.length, 'bytes')
