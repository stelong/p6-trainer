import { Fragment } from 'react'
import type { Step } from '../data/types'
import { CHAPTER_NAME, manualUrl } from '../data/procedures'
import { actionSeq, currentProc, useStore } from '../store'
import { chipOf } from '../lib/format'
import { useT } from './useT'
import { toDigits } from '../lib/sevenSeg'

function Chip({ kind, children }: { kind: 'hold' | 'press' | 'turn' | 'power'; children: React.ReactNode }) {
  const icon = kind === 'hold' ? '✋' : kind === 'turn' ? '⟳' : kind === 'power' ? '⏻' : '👆'
  return (
    <span className={`chip chip-${kind}`}>
      <span className="chip-icon">{icon}</span>
      {children}
    </span>
  )
}

/** Visual "key combination" for a step. */
export function Combo({ step }: { step: Step }) {
  const T = useT()
  const label = (id: string) => (step.labels?.[id] ? T(step.labels[id]) : chipOf(id))
  const hold = step.hold ?? []
  const press = (step.press ?? []).map((id) => ({ kind: 'press' as const, id }))
  const turn = (step.turn ?? []).map((id) => ({ kind: 'turn' as const, id }))
  const acts = step.pressFirst ? [...press, ...turn] : [...turn, ...press]
  // collapse repeated presses
  const grouped: { kind: 'press' | 'turn'; id: string; n: number }[] = []
  for (const a of acts) {
    const last = grouped[grouped.length - 1]
    if (last && last.id === a.id && last.kind === a.kind) last.n++
    else grouped.push({ ...a, n: 1 })
  }
  if (!hold.length && !acts.length && !step.power) return <div className="combo combo-none">{T('noControls')}</div>
  return (
    <div className="combo">
      {hold.map((id, i) => (
        <Fragment key={`h${id}`}>
          {i > 0 && <span className="plus">+</span>}
          <Chip kind="hold">{label(id)}</Chip>
        </Fragment>
      ))}
      {hold.length > 0 && (step.power || grouped.length > 0) && <span className="plus">+</span>}
      {step.power && <Chip kind="power">{T('power')}</Chip>}
      {step.power && grouped.length > 0 && <span className="arrow">→</span>}
      {grouped.map((a, i) => (
        <Fragment key={`${a.kind}${a.id}${i}`}>
          {i > 0 && <span className="arrow">→</span>}
          <Chip kind={a.kind}>
            {label(a.id)}
            {a.n > 1 && <b className="times">×{a.n}</b>}
          </Chip>
        </Fragment>
      ))}
    </div>
  )
}

function MiniDisplay({ text, blink }: { text: string; blink?: boolean }) {
  const T = useT()
  const digits = toDigits(text)
  return (
    <span className={`mini-display ${blink ? 'blink' : ''}`} title={T('display')}>
      {digits.map((d, i) => (
        <svg key={i} viewBox="-2 -2 16 26" className="seg">
          {(
            [
              ['a', 'M2 1 L10 1'],
              ['b', 'M11 2 L11 10'],
              ['c', 'M11 12 L11 20'],
              ['d', 'M2 21 L10 21'],
              ['e', 'M1 12 L1 20'],
              ['f', 'M1 2 L1 10'],
              ['g', 'M2 11 L10 11'],
            ] as const
          ).map(([s, path]) => (
            <path key={s} d={path} className={d.segs.includes(s) ? 'on' : 'off'} transform="skewX(-6)" />
          ))}
          <circle cx="13.2" cy="21" r="1.1" className={d.dp ? 'on' : 'off'} />
        </svg>
      ))}
    </span>
  )
}

function Welcome() {
  const T = useT()
  return (
    <div className="panel welcome">
      <h2>{T('welcomeTitle')}</h2>
      <p>
        {T('welcome1a')}
        <b className="t-hold">{T('welcome1hold')}</b>
        {T('welcome1b')}
        <b className="t-press">{T('welcome1press')}</b>
        {T('welcome1c')}
        <b className="t-turn">{T('welcome1turn')}</b>.
      </p>
      <p>
        {T('welcome2a')}
        <b>{T('tryItPlain')}</b>
        {T('welcome2b')}
      </p>
      <p className="keys">
        {T('shortcuts')} <kbd>{T('space')}</kbd> {T('playPause')} · <kbd>←</kbd> <kbd>→</kbd> {T('stepWord')} · <kbd>R</kbd> {T('replay')}
      </p>
    </div>
  )
}

function Transport() {
  const { playing, togglePlay, next, prev, replay, speed, setSpeed, loop, setLoop, progress } = useStore()
  const T = useT()
  return (
    <div className="transport">
      <button onClick={prev} title={T('prevStep')}>⏮</button>
      <button className="play" onClick={togglePlay} title={T('playPauseTip')}>
        {playing ? '⏸' : '▶'}
      </button>
      <button onClick={next} title={T('nextStep')}>⏭</button>
      <button onClick={replay} title={T('replayTip')}>↺</button>
      <div className="progress">
        <div style={{ width: `${progress * 100}%` }} />
      </div>
      <div className="speed">
        {[0.5, 1, 1.5].map((v) => (
          <button key={v} className={speed === v ? 'on' : ''} onClick={() => setSpeed(v)}>
            {v}×
          </button>
        ))}
      </div>
      <label className="loop">
        <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> {T('loopAll')}
      </label>
    </div>
  )
}

function PracticeBar({ step }: { step: Step }) {
  const { practice, practicePower, practiceHint, practiceRestart, practiceContinue } = useStore()
  const T = useT()
  const seq = actionSeq(step)
  const holdsDone = (step.hold ?? []).every((h) => practice.latched.includes(h))
  const needsPower = seq[practice.seqIdx]?.kind === 'power' && holdsDone
  const textOnly = !step.hold?.length && !seq.length
  return (
    <div className="practice-bar">
      {step.power && (
        <button className={`power-btn ${needsPower ? 'ready' : ''}`} onClick={practicePower} disabled={practice.stepDone}>
          {T('powerBtn')}
        </button>
      )}
      {textOnly && !practice.stepDone && (
        <button className="primary" onClick={practiceContinue}>
          {T('doneNext')}
        </button>
      )}
      <button onClick={practiceHint} disabled={practice.stepDone}>
        {T('hint')}
      </button>
      <button onClick={practiceRestart}>{T('restart')}</button>
      <span className={`msg ${practice.message?.kind ?? ''}`}>{practice.message?.text ?? T('practiceIdle')}</span>
      <span className="score">
        {T('mistakes')} {practice.mistakes} · {T('hints')} {practice.hints}
      </span>
    </div>
  )
}

export function StepPanel() {
  const state = useStore()
  const T = useT()
  const proc = currentProc(state)
  if (!proc) return <Welcome />
  const { step: idx, mode, setMode, setStep, practice, examMode, setExamMode } = state
  const step = proc.steps[idx]
  const hideHelp = mode === 'practice' && examMode

  return (
    <div className="panel">
      <div className="panel-head">
        <div className="titles">
          <div className="chapter">{T(CHAPTER_NAME[proc.chapter])}</div>
          <h2>{T(proc.title)}</h2>
          <div className="summary">{T(proc.summary)}</div>
        </div>
        <div className="head-actions">
          <div className="segmented">
            <button className={mode === 'learn' ? 'on' : ''} onClick={() => setMode('learn')}>
              {T('watch')}
            </button>
            <button className={mode === 'practice' ? 'on' : ''} onClick={() => setMode('practice')}>
              {T('tryIt')}
            </button>
          </div>
          <a className="manual-link" href={manualUrl(proc.manual, state.lang)} target="_blank" rel="noreferrer">
            {T('manual')}
          </a>
        </div>
      </div>

      <div className="steps">
        {proc.steps.map((s, i) => (
          <button
            key={i}
            className={`step-pill ${i === idx ? 'current' : ''} ${i < idx ? 'past' : ''}`}
            onClick={() => (mode === 'learn' ? setStep(i) : undefined)}
            disabled={mode === 'practice'}
            title={hideHelp ? `${T('step')} ${i + 1}` : T(s.text)}
          >
            {i < idx ? '✓' : i + 1}
          </button>
        ))}
        {mode === 'practice' && (
          <label className="exam">
            <input type="checkbox" checked={examMode} onChange={(e) => setExamMode(e.target.checked)} /> {T('examMode')}
          </label>
        )}
      </div>

      {practice.finished && mode === 'practice' ? (
        <div className="finished">
          {T('finished')} <b>{practice.mistakes}</b>, {T('finishedHints')} <b>{practice.hints}</b>.
          <button onClick={state.practiceRestart}>{T('redo')}</button>
          <button onClick={() => setMode('learn')}>{T('rewatch')}</button>
        </div>
      ) : (
        <div className="step-card">
          <div className="step-num">{idx + 1}</div>
          <div className="step-body">
            <p className="step-text">{hideHelp ? `${T('step')} ${idx + 1} ${T('of')} ${proc.steps.length}: ${T('examStep')}` : T(step.text)}</p>
            {!hideHelp && mode === 'learn' && <Combo step={step} />}
            {mode === 'learn' && (step.result || step.display !== undefined) && (
              <div className="result">
                {step.display !== undefined && step.display !== '' && <MiniDisplay text={step.display} blink={step.displayBlink} />}
                {step.result && <span>→ {T(step.result)}</span>}
              </div>
            )}
            {!hideHelp && step.note && <div className="note">ℹ️ {T(step.note)}</div>}
          </div>
        </div>
      )}

      {mode === 'learn' ? <Transport /> : !practice.finished && <PracticeBar step={step} />}
    </div>
  )
}
