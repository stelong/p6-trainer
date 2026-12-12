import type { LitMap, Procedure, Step } from '../data/types'

/** durations in seconds at 1x speed */
export const T = {
  holdIn: 0.5,
  power: 1.6,
  press: 0.8,
  turn: 1.7,
  tail: 1.2,
  textOnly: 2.6,
  gap: 0.45,
}

export type ActionKind = 'hold' | 'power' | 'press' | 'turn'

export interface Action {
  kind: ActionKind
  id: string
  t0: number
  t1: number
  /** 1-based position among the step's actions, shown as a badge */
  order: number
}

export interface StepPlan {
  actions: Action[]
  /** when the last action has finished */
  actEnd: number
  duration: number
}

export function planStep(step: Step): StepPlan {
  const actions: Action[] = []
  let t = 0
  let order = 1
  for (const id of step.hold ?? []) {
    actions.push({ kind: 'hold', id, t0: t, t1: Infinity, order: order++ })
    t += T.holdIn
  }
  if (step.power) {
    actions.push({ kind: 'power', id: 'POWER', t0: t, t1: t + T.power, order: order++ })
    t += T.power
  }
  const presses = (step.press ?? []).map((id) => ({ kind: 'press' as const, id }))
  const turns = (step.turn ?? []).map((id) => ({ kind: 'turn' as const, id }))
  const seq = step.pressFirst ? [...presses, ...turns] : [...turns, ...presses]
  for (const a of seq) {
    const d = a.kind === 'press' ? T.press : T.turn
    actions.push({ kind: a.kind, id: a.id, t0: t, t1: t + d, order: order++ })
    t += d
  }
  const empty = actions.length === 0
  const actEnd = empty ? 0.3 : t
  const duration = empty ? T.textOnly : t + T.tail
  for (const a of actions) if (a.kind === 'hold') a.t1 = duration - 0.2
  return { actions, actEnd, duration }
}

export interface CtlState {
  /** 0 = up, 1 = fully pressed */
  down: number
  /** cyan "hold" highlight 0..1 */
  hold: number
  /** orange "press" flash 0..1 */
  press: number
  /** ripple progress 0..1, or -1 */
  ripple: number
  /** turn indicator opacity 0..1 */
  arc: number
  arcDir: number
  /** knob rotation in degrees */
  angle: number
  /** pulsing outline (next target / practice hint) */
  target: number
  /** red error flash 0..1 */
  error: number
}

export const emptyCtl = (): CtlState => ({ down: 0, hold: 0, press: 0, ripple: -1, arc: 0, arcDir: 1, angle: 0, target: 0, error: 0 })

export interface Frame {
  ctl: Map<string, CtlState>
  display: string
  displayBlink: boolean
  lit: LitMap
  /** power-cycle overlay 0..1 */
  power: number
  /** unit is switched off (display dark) */
  off: boolean
}

const DEFAULT_DISPLAY = '128.0'
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))

/** how far a knob turns per action, given how many times it was already turned */
export function knobDelta(id: string, k: number) {
  if (id === 'TEMPO') return 110
  return k % 2 === 0 ? 75 : -75
}

/** State of the panel after the first `upto` steps are complete. */
export function settledState(proc: Procedure | null, upto: number) {
  const lit: LitMap = { ...(proc?.initial ?? {}) }
  let display = proc?.initialDisplay ?? DEFAULT_DISPLAY
  let displayBlink = false
  const turns: Record<string, number> = {}
  const angles: Record<string, number> = {}
  if (proc) {
    for (let i = 0; i < upto && i < proc.steps.length; i++) {
      const st = proc.steps[i]
      Object.assign(lit, st.lit ?? {})
      if (st.display !== undefined) {
        display = st.display
        displayBlink = !!st.displayBlink
      }
      for (const id of st.turn ?? []) {
        const k = turns[id] ?? 0
        angles[id] = (angles[id] ?? 0) + knobDelta(id, k)
        turns[id] = k + 1
      }
    }
  }
  return { lit, display, displayBlink, turns, angles }
}

const get = (m: Map<string, CtlState>, id: string) => {
  let s = m.get(id)
  if (!s) {
    s = emptyCtl()
    m.set(id, s)
  }
  return s
}

/** Visual state of the whole panel at time `t` inside step `stepIdx`. */
export function evaluate(proc: Procedure | null, stepIdx: number, t: number): Frame {
  const base = settledState(proc, stepIdx)
  const ctl = new Map<string, CtlState>()
  for (const [id, a] of Object.entries(base.angles)) get(ctl, id).angle = a
  const frame: Frame = { ctl, display: base.display, displayBlink: base.displayBlink, lit: base.lit, power: 0, off: false }
  if (!proc || stepIdx >= proc.steps.length) return frame

  const step = proc.steps[stepIdx]
  const plan = planStep(step)
  const turnCount = { ...base.turns }

  for (const a of plan.actions) {
    if (a.kind === 'turn') {
      const k = turnCount[a.id] ?? 0
      turnCount[a.id] = k + 1
      if (t < a.t0) continue
      const s = get(ctl, a.id)
      const delta = knobDelta(a.id, k)
      const p = (t - a.t0) / (a.t1 - a.t0)
      s.angle += delta * ease(Math.min(1, p / 0.85))
      s.arcDir = Math.sign(delta)
      s.arc = p < 1 ? Math.min(1, p * 6, (1 - p) * 6) : 0
      continue
    }
    if (t < a.t0) continue
    if (a.kind === 'hold') {
      const s = get(ctl, a.id)
      const inP = (t - a.t0) / 0.22
      const outP = (t - a.t1) / 0.2
      const v = t < a.t1 ? ease(inP) : 1 - ease(outP)
      s.down = Math.max(s.down, v)
      s.hold = Math.max(s.hold, v)
    } else if (a.kind === 'press') {
      const s = get(ctl, a.id)
      const r = t - a.t0
      const dn = r < 0.12 ? ease(r / 0.12) : r < 0.3 ? 1 : 1 - ease((r - 0.3) / 0.15)
      s.down = Math.max(s.down, dn)
      s.press = Math.max(s.press, r < 0.55 ? 1 - Math.max(0, r - 0.2) / 0.35 : 0)
      if (r < 0.7) s.ripple = r / 0.7
    } else if (a.kind === 'power') {
      const r = (t - a.t0) / (a.t1 - a.t0)
      if (r < 1) {
        frame.power = Math.min(1, r * 5, (1 - r) * 5)
        frame.off = r < 0.55
      }
    }
  }

  // targets: controls that are about to be used get a soft outline
  for (const a of plan.actions) {
    if (a.kind === 'power') continue
    if (t < a.t0 && t > a.t0 - 0.6) get(ctl, a.id).target = 1 - (a.t0 - t) / 0.6
  }

  if (t >= plan.actEnd - 0.1) {
    Object.assign(frame.lit, step.lit ?? {})
    if (step.display !== undefined) {
      frame.display = step.display
      frame.displayBlink = !!step.displayBlink
    }
  }
  return frame
}

export const stepDuration = (step: Step) => planStep(step).duration
