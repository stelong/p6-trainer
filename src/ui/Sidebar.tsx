import { useMemo, useState } from 'react'
import Fuse from 'fuse.js'
import { CHAPTERS, CHAPTER_NAME, PROCEDURES, controlsOf } from '../data/procedures'
import { CONTROL_BY_ID } from '../data/controls'
import { useStore } from '../store'
import { chipOf, procCombo } from '../lib/format'
import { useT } from './useT'
import type { Txt } from '../data/types'

// one index over both languages, so a search in either language works whatever the UI language is
const both = (x: Txt) => [x.it, x.en]
const docs = PROCEDURES.map((p) => ({
  id: p.id,
  title: both(p.title),
  summary: both(p.summary),
  chapter: both(CHAPTER_NAME[p.chapter]),
  text: [p.steps.map((s) => s.text.it).join(' '), p.steps.map((s) => s.text.en).join(' ')],
  controls: [...controlsOf(p)].map(chipOf).join(' '),
}))

const fuse = new Fuse(docs, {
  keys: [
    { name: 'title', weight: 3 },
    { name: 'summary', weight: 1.5 },
    { name: 'controls', weight: 1.2 },
    { name: 'chapter', weight: 1 },
    { name: 'text', weight: 0.6 },
  ],
  threshold: 0.38,
  ignoreLocation: true,
})

export function Sidebar() {
  const [query, setQuery] = useState('')
  const procId = useStore((s) => s.procId)
  const selectProc = useStore((s) => s.selectProc)
  const filter = useStore((s) => s.filterControl)
  const setFilter = useStore((s) => s.setFilter)
  const completed = useStore((s) => s.completed)
  const lang = useStore((s) => s.lang)
  const T = useT()

  const visible = useMemo(() => {
    let list = query.trim() ? fuse.search(query.trim()).map((r) => r.item.id) : PROCEDURES.map((p) => p.id)
    if (filter) list = list.filter((id) => controlsOf(PROCEDURES.find((p) => p.id === id)!).has(filter))
    return new Set(list)
  }, [query, filter])

  const byChapter = CHAPTERS.map((ch) => ({ ch, items: PROCEDURES.filter((p) => p.chapter === ch.id && visible.has(p.id)) })).filter((g) => g.items.length)

  return (
    <aside className="sidebar">
      <header className="brand">
        <div className="logo">P-6</div>
        <div>
          <div className="brand-title">{T('brandTitle')}</div>
          <div className="brand-sub">
            {PROCEDURES.length} {T('procedures')} · {completed.length} {T('completed')}
          </div>
        </div>
      </header>

      <div className="search">
        <input placeholder={T('searchPlaceholder')} value={query} onChange={(e) => setQuery(e.target.value)} />
        {query && (
          <button className="clear" onClick={() => setQuery('')} aria-label={T('clearSearch')}>
            ×
          </button>
        )}
      </div>

      {filter && (
        <div className="filter-chip">
          <span>
            {T('proceduresWith')} <b>{CONTROL_BY_ID[filter]?.chip ?? filter}</b>
          </span>
          <button onClick={() => setFilter(null)} aria-label={T('removeFilter')}>
            ×
          </button>
        </div>
      )}

      <nav className="proc-list">
        {byChapter.length === 0 && <div className="empty">{T('noResults')}</div>}
        {byChapter.map(({ ch, items }) => (
          <section key={ch.id}>
            <h3>{T(ch.name)}</h3>
            {items.map((p) => (
              <button key={p.id} className={`proc ${p.id === procId ? 'active' : ''}`} onClick={() => selectProc(p.id)}>
                <span className="proc-title">
                  {T(p.title)}
                  {completed.includes(p.id) && <span className="done" title={T('practiceDone')}>✓</span>}
                </span>
                <span className="proc-combo">{procCombo(p, lang)}</span>
              </button>
            ))}
          </section>
        ))}
      </nav>
      <footer className="disclaimer">{T('disclaimer')}</footer>
    </aside>
  )
}
