import { emptyCtl, type CtlState, type Frame } from './timeline'

/**
 * Mutable, per-frame state shared between the player (which writes it once per
 * frame) and the 3D components (which read it in their own useFrame), so the
 * animation never goes through React re-renders.
 */
export const frame: Frame = {
  ctl: new Map(),
  display: '128.0',
  displayBlink: false,
  lit: {},
  power: 0,
  off: false,
}

const EMPTY: CtlState = emptyCtl()
export const ctlState = (id: string): CtlState => frame.ctl.get(id) ?? EMPTY

/** time-based effects used in practice mode */
export interface Fx {
  id: string
  kind: 'ok' | 'err' | 'hint'
  t0: number
}
export const fx: Fx[] = []
export const now = () => performance.now() / 1000
export const pushFx = (id: string, kind: Fx['kind']) => fx.push({ id, kind, t0: now() })

/** playhead inside the current step (seconds) */
export const playhead = { t: 0 }
