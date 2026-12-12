/*
 * Seven-segment rendering for the 4-digit display.
 * Segments:   a
 *           f   b
 *             g
 *           e   c
 *             d
 */
const MAP: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
  A: 'abcefg', a: 'abcdeg', B: 'cdefg', b: 'cdefg', C: 'adef', c: 'deg', D: 'bcdeg', d: 'bcdeg', E: 'adefg', e: 'abdefg',
  F: 'aefg', f: 'aefg', G: 'acdef', g: 'abcdfg', H: 'bcefg', h: 'cefg', I: 'ef', i: 'c', J: 'bcde', j: 'bcd', K: 'bcefg', k: 'bcefg',
  L: 'def', l: 'ef', M: 'abcef', m: 'aceg', N: 'abcef', n: 'ceg', O: 'abcdef', o: 'cdeg', P: 'abefg', p: 'abefg',
  Q: 'abcfg', q: 'abcfg', R: 'eg', r: 'eg', S: 'acdfg', s: 'acdfg', T: 'defg', t: 'defg', U: 'bcdef', u: 'cde',
  V: 'bcdef', v: 'cde', W: 'bcdef', w: 'cde', X: 'bcefg', x: 'bcefg', Y: 'bcdfg', y: 'bcdfg', Z: 'abdeg', z: 'abdeg',
  '-': 'g', _: 'd', ' ': '', '=': 'dg', "'": 'f',
}

export interface Digit {
  segs: string
  dp: boolean
}

/** Split a string such as "128.0" or "CLr.M" into 4 display cells. */
export function toDigits(text: string, cells = 4): Digit[] {
  const out: Digit[] = []
  for (const ch of text) {
    if (ch === '.') {
      if (out.length === 0) out.push({ segs: '', dp: true })
      else out[out.length - 1].dp = true
      continue
    }
    out.push({ segs: MAP[ch] ?? MAP[ch.toUpperCase()] ?? MAP[ch.toLowerCase()] ?? '', dp: false })
  }
  const numeric = /^[-\d. ]+$/.test(text)
  while (out.length < cells) {
    if (numeric) out.unshift({ segs: '', dp: false })
    else out.push({ segs: '', dp: false })
  }
  return out.slice(0, cells)
}

/** Draw the display onto a canvas context. */
export function drawSevenSeg(ctx: CanvasRenderingContext2D, w: number, h: number, text: string, lit: boolean) {
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = '#0d0405'
  ctx.fillRect(0, 0, w, h)
  const digits = toDigits(text)
  const padX = w * 0.06
  const cellW = (w - padX * 2) / 4
  const dh = h * 0.68
  const dw = cellW * 0.62
  const th = Math.max(4, dh * 0.11)
  const top = (h - dh) / 2
  const skew = 0.1

  const seg = (x0: number, y0: number, horizontal: boolean, len: number) => {
    ctx.beginPath()
    if (horizontal) {
      ctx.moveTo(x0, y0)
      ctx.lineTo(x0 + th / 2, y0 - th / 2)
      ctx.lineTo(x0 + len - th / 2, y0 - th / 2)
      ctx.lineTo(x0 + len, y0)
      ctx.lineTo(x0 + len - th / 2, y0 + th / 2)
      ctx.lineTo(x0 + th / 2, y0 + th / 2)
    } else {
      ctx.moveTo(x0, y0)
      ctx.lineTo(x0 + th / 2, y0 + th / 2)
      ctx.lineTo(x0 + th / 2, y0 + len - th / 2)
      ctx.lineTo(x0, y0 + len)
      ctx.lineTo(x0 - th / 2, y0 + len - th / 2)
      ctx.lineTo(x0 - th / 2, y0 + th / 2)
    }
    ctx.closePath()
    ctx.fill()
  }

  digits.forEach((d, i) => {
    const x = padX + i * cellW + (cellW - dw) / 2
    const half = dh / 2
    const pos: Record<string, [number, number, boolean, number]> = {
      a: [x, top, true, dw],
      b: [x + dw, top, false, half],
      c: [x + dw, top + half, false, half],
      d: [x, top + dh, true, dw],
      e: [x, top + half, false, half],
      f: [x, top, false, half],
      g: [x, top + half, true, dw],
    }
    for (const [name, [sx, sy, hor, len]] of Object.entries(pos)) {
      const on = lit && d.segs.includes(name)
      ctx.save()
      ctx.transform(1, 0, -skew, 1, skew * (top + dh), 0)
      ctx.fillStyle = on ? '#ff3b26' : 'rgba(255,60,40,0.045)'
      ctx.shadowColor = on ? 'rgba(255,40,20,0.9)' : 'transparent'
      ctx.shadowBlur = on ? th * 1.2 : 0
      seg(sx, sy, hor, len)
      ctx.restore()
    }
    ctx.save()
    ctx.fillStyle = lit && d.dp ? '#ff3b26' : 'rgba(255,60,40,0.07)'
    ctx.beginPath()
    ctx.arc(x + dw + th * 1.3, top + dh, th * 0.6, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  })
}
