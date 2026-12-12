import { CONTROL_BY_ID } from '../data/controls'
import type { Lang, Procedure, Step } from '../data/types'

export const chipOf = (id: string) => CONTROL_BY_ID[id]?.chip ?? id
const chipOfControl = chipOf

/** "SHIFT + LOOP", "SHIFT + ⟳ TEMPO/VALUE", "KYBD + ⏻" */
export function stepCombo(step: Step, lang: Lang): string {
  const chipOf = (id: string) => step.labels?.[id]?.[lang] ?? chipOfControl(id)
  const parts: string[] = []
  const hold = (step.hold ?? []).map(chipOf)
  const acts: string[] = []
  if (step.power) acts.push('⏻')
  const press = (step.press ?? []).map(chipOf)
  const turn = (step.turn ?? []).map((id) => `⟳ ${chipOf(id)}`)
  acts.push(...(step.pressFirst ? [...press, ...turn] : [...turn, ...press]))
  if (hold.length) parts.push(hold.join(' + '))
  if (acts.length) parts.push(dedupe(acts).join(' → '))
  return parts.join(' + ')
}

/** collapse "C (EXIT) → C (EXIT)" into "C (EXIT) ×2" */
function dedupe(list: string[]) {
  const out: string[] = []
  for (const s of list) {
    const last = out[out.length - 1]
    const m = last?.match(/^(.*) ×(\d+)$/)
    if (last === s) out[out.length - 1] = `${s} ×2`
    else if (m && m[1] === s) out[out.length - 1] = `${s} ×${Number(m[2]) + 1}`
    else out.push(s)
  }
  return out
}

/** the most representative key combination of a procedure */
export function procCombo(p: Procedure, lang: Lang): string {
  const withHold = p.steps.find((s) => s.hold?.length && (s.press?.length || s.turn?.length || s.power))
  const first = withHold ?? p.steps.find((s) => s.press?.length || s.turn?.length || s.hold?.length)
  return first ? stepCombo(first, lang) : ''
}
