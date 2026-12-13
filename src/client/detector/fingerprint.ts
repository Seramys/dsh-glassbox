/**
 * A stable, non-reversible fingerprint of one text.
 *
 * Two 32-bit FNV-1a lanes with different offsets, hex-joined: 64 bits of
 * collision space is plenty for "is this the same draft" inside one session,
 * and the value cannot be walked back to the text it came from.
 *
 * Both halves compute it: the host over the text it sees at a seam, the client
 * over the redacted draft it just produced. The two never coincide — a
 * redacted draft contains only placeholders — so this is a correlation aid,
 * not a join key.
 */
export function textFingerprint(text: string): string {
  let a = 0x811c9dc5
  let b = 0x01000193
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i)
    a ^= code
    a = Math.imul(a, 0x01000193)
    b ^= code + i
    b = Math.imul(b, 0x811c9dc5)
  }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0')
}
