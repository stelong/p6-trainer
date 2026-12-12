import * as THREE from 'three'
import { CONTROLS, PANEL_D, PANEL_W, STEP_PITCH, STEP_SUBLABELS, STEP_X0, STEP_Z } from '../data/controls'

const PX = 12 // pixels per millimetre
const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif'

function finish(canvas: HTMLCanvasElement) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

/** The printed top panel: labels, lines, frames. */
export function makePanelTexture() {
  const c = document.createElement('canvas')
  c.width = PANEL_W * PX
  c.height = PANEL_D * PX
  const g = c.getContext('2d')!
  g.scale(PX, PX)

  // inner panel
  g.fillStyle = '#1c1d20'
  g.strokeStyle = '#34363b'
  g.lineWidth = 0.5
  g.beginPath()
  g.roundRect(4, 19.5, 192, 89, 3)
  g.fill()
  g.stroke()

  const text = (s: string, x: number, z: number, size = 2.3, align: CanvasTextAlign = 'center', color = '#d9d9d9', weight = 700) => {
    g.font = `${weight} ${size}px ${FONT}`
    g.fillStyle = color
    g.textAlign = align
    g.textBaseline = 'middle'
    g.fillText(s, x, z)
  }
  const line = (x1: number, z1: number, x2: number, z2: number, color = '#8a8c90', w = 0.3) => {
    g.strokeStyle = color
    g.lineWidth = w
    g.beginPath()
    g.moveTo(x1, z1)
    g.lineTo(x2, z2)
    g.stroke()
  }

  // top strip
  text('P-6', 9, 12, 7.5, 'left', '#f2f2f2', 800)
  text('CHARGE', 93, 8.6, 2.1, 'left')
  text('IN — SYNC — OUT', 125, 15.3, 2.1)
  text('IN — MIX — OUT', 157, 15.3, 2.1)
  text('VOLUME', 186, 15.6, 2.1)

  // separators
  line(45, 22, 45, 84, '#4a4c51', 0.35)
  line(105, 22, 105, 58, '#4a4c51', 0.35)
  // EFFECTS rule
  line(47, 61.5, 66, 61.5)
  line(86, 61.5, 103, 61.5)
  text('EFFECTS', 76, 61.5, 2.2)
  // sample-section rule with BANK tag
  line(107, 61.5, 171, 61.5)
  g.fillStyle = '#e8e8e8'
  g.beginPath()
  g.roundRect(172, 59.9, 15, 3.2, 0.6)
  g.fill()
  text('BANK', 179.5, 61.6, 2.1, 'center', '#1c1d20', 800)
  line(188, 61.5, 194, 61.5)

  // knob labels
  for (const c of CONTROLS) {
    if (c.kind === 'knob') text(c.chip, c.x, c.z + 8.6, 2.3)
  }
  text('TEMPO/VALUE', 33, 55.4, 2.2)
  text('STEP LOOP', 33, 66.9, 2.0)
  text('COPY', 15, 81.6, 2.1)
  text('QUANTIZE', 33, 81.6, 2.1)
  text('MIC', 124.5, 40.6, 2.0, 'left')
  text('POLY', 155, 48.1, 2.0)
  text('MIC MUTE', 139, 58.4, 2.0)
  text('REVERSE', 155, 58.4, 2.0)
  text('HOLD', 180, 84.3, 2.0)

  // SAMPLING red ring is part of the model; mic hole
  g.fillStyle = '#050505'
  g.beginPath()
  g.arc(121, 40.6, 0.9, 0, Math.PI * 2)
  g.fill()

  // step-key sub labels
  const sz = STEP_Z + 11.4
  STEP_SUBLABELS.forEach((s, i) => {
    const x = STEP_X0 + i * STEP_PITCH
    if (s.includes('PAGE')) return
    text(s, x, sz, s.length > 8 ? 1.55 : 2.0)
  })
  const xe = STEP_X0 + 4 * STEP_PITCH
  const xf = STEP_X0 + 5 * STEP_PITCH
  text('◄', xe - 1.5, sz, 2.0)
  text('PAGE', (xe + xf) / 2, sz, 2.0)
  text('►', xf + 1.5, sz, 2.0)
  // group rules
  const gz = STEP_Z + 7.6
  const xfs = STEP_X0 + 6 * STEP_PITCH
  const xa = STEP_X0 + 9 * STEP_PITCH
  line(xfs - 4, gz, xa + 4, gz)
  g.fillStyle = '#1c1d20'
  g.fillRect((xfs + xa) / 2 - 8.5, gz - 1.3, 17, 2.6)
  text('SAMPLE EDIT', (xfs + xa) / 2, gz, 1.9)
  const xb = STEP_X0 + 11 * STEP_PITCH
  const xc2 = STEP_X0 + 12 * STEP_PITCH
  line(xb - 4, gz, xc2 + 4, gz)
  g.fillStyle = '#1c1d20'
  g.fillRect((xb + xc2) / 2 - 7, gz - 1.3, 14, 2.6)
  text('PTN CLEAR', (xb + xc2) / 2, gz, 1.9)

  return finish(c)
}

const labelCache = new Map<string, THREE.Texture>()

/** Text printed on a cap: transparent background. */
export function makeCapLabel(textValue: string, w: number, d: number, color: string, scale = 1) {
  const key = `${textValue}|${w}|${d}|${color}|${scale}`
  const hit = labelCache.get(key)
  if (hit) return hit
  const px = 24
  const c = document.createElement('canvas')
  c.width = Math.round(w * px)
  c.height = Math.round(d * px)
  const g = c.getContext('2d')!
  g.scale(px, px)
  let size = Math.min(d * 0.42, 2.6) * scale
  g.font = `800 ${size}px ${FONT}`
  while (g.measureText(textValue).width > w * 0.86 && size > 0.8) {
    size -= 0.1
    g.font = `800 ${size}px ${FONT}`
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = color
  g.fillText(textValue, w / 2, d / 2 + size * 0.04)
  const tex = finish(c)
  labelCache.set(key, tex)
  return tex
}
