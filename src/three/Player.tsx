import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { currentProc, actionSeq, useStore } from '../store'
import { evaluate, knobDelta, planStep, settledState, T, emptyCtl, type CtlState } from '../lib/timeline'
import { frame, fx, now, playhead } from '../lib/anim'

const get = (m: Map<string, CtlState>, id: string) => {
  let s = m.get(id)
  if (!s) {
    s = emptyCtl()
    m.set(id, s)
  }
  return s
}

/** Drives the animation: writes the shared `frame` once per rendered frame. */
export function Player() {
  const lastProgress = useRef(0)

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const s = useStore.getState()
    const proc = currentProc(s)

    if (s.mode === 'learn' || !proc) {
      let stepIdx = s.step
      if (proc) {
        let dur = planStep(proc.steps[stepIdx]).duration
        if (s.playing) {
          playhead.t += dt * s.speed
          if (playhead.t >= dur + T.gap) {
            if (stepIdx < proc.steps.length - 1) {
              stepIdx += 1
              playhead.t = 0
              useStore.setState({ step: stepIdx })
            } else if (s.loop) {
              stepIdx = 0
              playhead.t = 0
              useStore.setState({ step: 0 })
            } else {
              playhead.t = dur
              useStore.setState({ playing: false })
            }
            dur = planStep(proc.steps[stepIdx]).duration
          }
        }
        Object.assign(frame, evaluate(proc, stepIdx, Math.min(playhead.t, dur)))
        const progress = Math.min(1, playhead.t / dur)
        if (Math.abs(progress - lastProgress.current) > 0.015 || (progress === 1 && lastProgress.current !== 1) || (progress === 0 && lastProgress.current !== 0)) {
          lastProgress.current = progress
          useStore.setState({ progress })
        }
      } else {
        Object.assign(frame, evaluate(null, 0, 0))
      }
    } else {
      // practice mode: show the settled state plus what the learner has done so far
      const p = s.practice
      const step = proc.steps[s.step]
      const base = settledState(proc, p.stepDone || p.finished ? s.step + 1 : s.step)
      const ctl = new Map<string, CtlState>()
      for (const [id, a] of Object.entries(base.angles)) get(ctl, id).angle = a
      if (!p.stepDone && !p.finished) {
        for (const id of p.latched) {
          const c = get(ctl, id)
          c.hold = 1
          c.down = 1
        }
        const turns = { ...base.turns }
        for (const a of actionSeq(step).slice(0, p.seqIdx)) {
          if (a.kind !== 'turn') continue
          const k = turns[a.id] ?? 0
          turns[a.id] = k + 1
          get(ctl, a.id).angle += knobDelta(a.id, k)
        }
      }
      frame.ctl = ctl
      frame.lit = base.lit
      frame.display = base.display
      frame.displayBlink = base.displayBlink
      frame.power = 0
      frame.off = false
    }

    // transient effects (practice feedback, hints)
    const t = now()
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]
      const age = t - f.t0
      if (age > 2.2) {
        fx.splice(i, 1)
        continue
      }
      const c = get(frame.ctl, f.id)
      if (f.kind === 'ok' && age < 0.7) {
        c.press = Math.max(c.press, 1 - age / 0.7)
        c.ripple = age / 0.7
        c.down = Math.max(c.down, age < 0.25 ? 1 : 0)
      } else if (f.kind === 'err' && age < 0.8) {
        c.error = 1 - age / 0.8
      } else if (f.kind === 'hint') {
        c.target = Math.max(c.target, 1 - age / 2.2)
      }
    }
  }, -1)

  return null
}
