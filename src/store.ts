import { create } from 'zustand'
import { PROCEDURE_BY_ID } from './data/procedures'
import { CONTROL_BY_ID } from './data/controls'
import type { Lang, Procedure, Step } from './data/types'
import { tr, type UIKey } from './i18n'
import { planStep } from './lib/timeline'
import { playhead, pushFx } from './lib/anim'

export type Mode = 'learn' | 'practice'

export interface PracticeState {
  latched: string[]
  /** index into the step's non-hold actions */
  seqIdx: number
  mistakes: number
  hints: number
  message: { kind: 'ok' | 'err' | 'info'; text: string } | null
  stepDone: boolean
  finished: boolean
}

const freshPractice = (): PracticeState => ({ latched: [], seqIdx: 0, mistakes: 0, hints: 0, message: null, stepDone: false, finished: false })

const loadLang = (): Lang => {
  try {
    const v = localStorage.getItem('p6-lang')
    if (v === 'it' || v === 'en') return v
  } catch {
    /* ignore */
  }
  return 'en'
}

const loadCompleted = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem('p6-completed') ?? '[]')
  } catch {
    return []
  }
}

interface State {
  procId: string | null
  step: number
  playing: boolean
  speed: number
  loop: boolean
  mode: Mode
  examMode: boolean
  progress: number
  filterControl: string | null
  hover: string | null
  view: { name: 'persp' | 'top'; token: number }
  /** pixels from the top of the 3D area to just above the step panel */
  usableH: number | null
  practice: PracticeState
  completed: string[]
  lang: Lang

  setLang: (l: Lang) => void
  selectProc: (id: string | null) => void
  setStep: (i: number) => void
  next: () => void
  prev: () => void
  togglePlay: () => void
  replay: () => void
  setSpeed: (s: number) => void
  setLoop: (b: boolean) => void
  setMode: (m: Mode) => void
  setExamMode: (b: boolean) => void
  setFilter: (id: string | null) => void
  setHover: (id: string | null) => void
  setView: (name: 'persp' | 'top') => void
  setUsableH: (px: number) => void
  clickControl: (id: string) => void
  practicePower: () => void
  practiceContinue: () => void
  practiceHint: () => void
  practiceRestart: () => void
}

// keep <html lang> in step with the UI language (screen readers, hyphenation)
if (typeof document !== 'undefined') document.documentElement.lang = loadLang()

export const currentProc = (s: { procId: string | null }): Procedure | null => (s.procId ? PROCEDURE_BY_ID[s.procId] ?? null : null)

/** the non-hold actions of a step, in the order they must happen */
export const actionSeq = (step: Step) => planStep(step).actions.filter((a) => a.kind !== 'hold')


let advanceTimer: number | undefined

export const useStore = create<State>((set, get) => {
  const L = (k: UIKey) => tr(get().lang, k)
  const chip = (id: string) => (id === 'POWER' ? L('powerChip') : CONTROL_BY_ID[id]?.chip ?? id)

  const completeStep = () => {
    const s = get()
    const proc = currentProc(s)
    if (!proc) return
    set({ practice: { ...s.practice, stepDone: true, message: { kind: 'ok', text: L('correct') } } })
    window.clearTimeout(advanceTimer)
    advanceTimer = window.setTimeout(() => {
      const s2 = get()
      if (s2.mode !== 'practice' || s2.procId !== proc.id) return
      if (s2.step + 1 >= proc.steps.length) {
        const completed = Array.from(new Set([...s2.completed, proc.id]))
        localStorage.setItem('p6-completed', JSON.stringify(completed))
        set({ completed, practice: { ...s2.practice, finished: true, message: null } })
      } else {
        set({ step: s2.step + 1, practice: { ...s2.practice, latched: [], seqIdx: 0, stepDone: false, message: null } })
      }
    }, 750)
  }

  const fail = (id: string, text: string) => {
    pushFx(id, 'err')
    const p = get().practice
    set({ practice: { ...p, mistakes: p.mistakes + 1, message: { kind: 'err', text } } })
  }

  const resetPlayhead = () => {
    playhead.t = 0
  }

  return {
    procId: null,
    step: 0,
    playing: false,
    speed: 1,
    loop: false,
    mode: 'learn',
    examMode: false,
    progress: 0,
    filterControl: null,
    hover: null,
    view: { name: 'persp', token: 0 },
    usableH: null,
    practice: freshPractice(),
    completed: loadCompleted(),
    lang: loadLang(),

    setLang: (lang) => {
      try {
        localStorage.setItem('p6-lang', lang)
      } catch {
        /* ignore */
      }
      document.documentElement.lang = lang
      // a practice message was built in the old language: drop it
      set({ lang, practice: { ...get().practice, message: null } })
    },

    selectProc: (id) => {
      window.clearTimeout(advanceTimer)
      resetPlayhead()
      set({ procId: id, step: 0, playing: id !== null && get().mode === 'learn', practice: freshPractice() })
    },
    setStep: (i) => {
      const proc = currentProc(get())
      if (!proc) return
      const step = Math.max(0, Math.min(proc.steps.length - 1, i))
      resetPlayhead()
      window.clearTimeout(advanceTimer)
      set({ step, practice: { ...freshPractice(), mistakes: get().practice.mistakes, hints: get().practice.hints } })
    },
    next: () => get().setStep(get().step + 1),
    prev: () => get().setStep(get().step - 1),
    togglePlay: () => {
      const s = get()
      const proc = currentProc(s)
      if (!proc) return
      if (!s.playing) {
        const last = s.step === proc.steps.length - 1
        if (last && playhead.t >= planStep(proc.steps[s.step]).duration) {
          resetPlayhead()
          set({ step: 0 })
        }
      }
      set({ playing: !s.playing })
    },
    replay: () => {
      resetPlayhead()
      set({ playing: true })
    },
    setSpeed: (speed) => set({ speed }),
    setLoop: (loop) => set({ loop }),
    setMode: (mode) => {
      window.clearTimeout(advanceTimer)
      resetPlayhead()
      set({ mode, step: 0, playing: mode === 'learn' && get().procId !== null, practice: freshPractice() })
    },
    setExamMode: (examMode) => set({ examMode }),
    setFilter: (filterControl) => set({ filterControl }),
    setHover: (hover) => set({ hover }),
    setView: (name) => set({ view: { name, token: get().view.token + 1 } }),
    setUsableH: (px) => {
      const cur = get().usableH
      if (cur === null || Math.abs(cur - px) > 2) set({ usableH: px })
    },

    clickControl: (id) => {
      const s = get()
      const proc = currentProc(s)
      if (s.mode !== 'practice' || !proc) {
        set({ filterControl: s.filterControl === id ? null : id })
        return
      }
      const p = s.practice
      if (p.stepDone || p.finished) return
      const step = proc.steps[s.step]
      const holds = step.hold ?? []
      const remaining = holds.filter((h) => !p.latched.includes(h))
      const seq = actionSeq(step)

      if (remaining.includes(id)) {
        pushFx(id, 'ok')
        const latched = [...p.latched, id]
        set({ practice: { ...p, latched, message: { kind: 'info', text: `${L('holding')} ${chip(id)}…` } } })
        if (remaining.length === 1 && seq.length === 0) completeStep()
        return
      }
      if (p.latched.includes(id)) return
      if (remaining.length > 0) {
        fail(id, `${L('holdFirst')} ${remaining.map(chip).join(' + ')}`)
        return
      }
      const nextA = seq[p.seqIdx]
      if (!nextA) return
      if (nextA.kind === 'power') {
        fail(id, L('powerNow'))
        return
      }
      if (nextA.id !== id) {
        fail(id, `${L('notThis')} ${chip(id)}. ${L('tryAgain')}`)
        return
      }
      pushFx(id, 'ok')
      const seqIdx = p.seqIdx + 1
      set({ practice: { ...p, seqIdx, message: { kind: 'info', text: `${chip(id)} ${L(nextA.kind === 'turn' ? 'turned' : 'pressed')}` } } })
      if (seqIdx >= seq.length) completeStep()
    },

    practicePower: () => {
      const s = get()
      const proc = currentProc(s)
      if (!proc) return
      const p = s.practice
      const step = proc.steps[s.step]
      const remaining = (step.hold ?? []).filter((h) => !p.latched.includes(h))
      const seq = actionSeq(step)
      const nextA = seq[p.seqIdx]
      if (remaining.length > 0) {
        fail(remaining[0], `${L('holdBeforePower')} ${remaining.map(chip).join(' + ')}`)
        return
      }
      if (!nextA || nextA.kind !== 'power') {
        set({ practice: { ...p, mistakes: p.mistakes + 1, message: { kind: 'err', text: L('noPowerNeeded') } } })
        return
      }
      const seqIdx = p.seqIdx + 1
      set({ practice: { ...p, seqIdx } })
      if (seqIdx >= seq.length) completeStep()
    },
    practiceContinue: () => completeStep(),
    practiceHint: () => {
      const s = get()
      const proc = currentProc(s)
      if (!proc) return
      const p = s.practice
      const step = proc.steps[s.step]
      const remaining = (step.hold ?? []).filter((h) => !p.latched.includes(h))
      const target = remaining[0] ?? actionSeq(step)[p.seqIdx]?.id
      if (target && target !== 'POWER') pushFx(target, 'hint')
      set({ practice: { ...p, hints: p.hints + 1, message: target === 'POWER' ? { kind: 'info', text: L('powerHint') } : p.message } })
    },
    practiceRestart: () => {
      window.clearTimeout(advanceTimer)
      set({ step: 0, practice: freshPractice() })
    },
  }
})
