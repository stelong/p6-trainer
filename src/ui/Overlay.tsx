import { CONTROL_BY_ID } from '../data/controls'
import { PROCEDURES, controlsOf } from '../data/procedures'
import { useStore } from '../store'
import type { Lang } from '../data/types'
import { useT } from './useT'

const usage: Record<string, number> = {}
for (const p of PROCEDURES) for (const id of controlsOf(p)) usage[id] = (usage[id] ?? 0) + 1

export function InfoBox() {
  const hover = useStore((s) => s.hover)
  const mode = useStore((s) => s.mode)
  const procId = useStore((s) => s.procId)
  const T = useT()
  const c = hover ? CONTROL_BY_ID[hover] : null
  if (!c) return null
  // in practice mode, don't give away what controls do
  if (mode === 'practice' && procId) return <div className="infobox">{T(c.name)}</div>
  return (
    <div className="infobox">
      <div className="infobox-name">{T(c.name)}</div>
      <div className="infobox-desc">{T(c.desc)}</div>
      <div className="infobox-usage">
        {T('usedIn')} {usage[c.id] ?? 0} {T('procedures')} · <i>{T('clickToFilter')}</i>
      </div>
    </div>
  )
}

const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: 'it', label: 'IT', name: 'Italiano' },
  { id: 'en', label: 'EN', name: 'English' },
]

export function LangToggle() {
  const lang = useStore((s) => s.lang)
  const setLang = useStore((s) => s.setLang)
  const T = useT()
  return (
    <span className="lang-toggle" role="radiogroup" aria-label={T('language')}>
      {LANGS.map((l) => (
        <button key={l.id} role="radio" aria-checked={lang === l.id} className={lang === l.id ? 'on' : ''} onClick={() => setLang(l.id)} title={l.name}>
          {l.label}
        </button>
      ))}
    </span>
  )
}

export function Legend() {
  const setView = useStore((s) => s.setView)
  const T = useT()
  return (
    <div className="legend">
      <span className="lg lg-hold">{T('legendHold')}</span>
      <span className="lg lg-press">{T('legendPress')}</span>
      <span className="lg lg-turn">{T('legendTurn')}</span>
      <span className="lg lg-led">{T('legendLed')}</span>
      <span className="views">
        <button onClick={() => setView('persp')}>{T('viewPersp')}</button>
        <button onClick={() => setView('top')}>{T('viewTop')}</button>
      </span>
      <LangToggle />
    </div>
  )
}
