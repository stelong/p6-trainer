import type { Txt } from '../data/types'
import { tr, type UIKey } from '../i18n'
import { useStore } from '../store'

/** hook: translate a UI key or a bilingual text in the current language */
export function useT() {
  const lang = useStore((s) => s.lang)
  return (x: Txt | UIKey) => tr(lang, x)
}
