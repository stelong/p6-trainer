import { useEffect, useRef } from 'react'
import { Scene } from './three/Scene'
import { Sidebar } from './ui/Sidebar'
import { StepPanel } from './ui/StepPanel'
import { InfoBox, Legend } from './ui/Overlay'
import { useStore } from './store'

function useKeyboard() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return
      const s = useStore.getState()
      if (!s.procId || s.mode !== 'learn') return
      if (e.code === 'Space') {
        e.preventDefault()
        s.togglePlay()
      } else if (e.key === 'ArrowRight') s.next()
      else if (e.key === 'ArrowLeft') s.prev()
      else if (e.key.toLowerCase() === 'r') s.replay()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

/** Measures the free space above the step panel, so the camera can keep the device there. */
function usePanelSpace(stage: React.RefObject<HTMLElement | null>, panel: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const st = stage.current
    const pn = panel.current
    if (!st || !pn) return
    const measure = () => {
      const top = pn.getBoundingClientRect().top - st.getBoundingClientRect().top
      useStore.getState().setUsableH(Math.max(120, top - 12))
    }
    const ro = new ResizeObserver(measure)
    ro.observe(st)
    ro.observe(pn)
    measure()
    return () => ro.disconnect()
  }, [stage, panel])
}

export default function App() {
  useKeyboard()
  const stage = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  usePanelSpace(stage, panel)
  return (
    <div className="app">
      <Sidebar />
      <main className="stage" ref={stage}>
        <Scene />
        <Legend />
        <InfoBox />
        <div className="panel-wrap" ref={panel}>
          <StepPanel />
        </div>
      </main>
    </div>
  )
}
