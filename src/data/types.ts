/** a text in both languages */
export interface Txt {
  it: string
  en: string
}
export type Lang = keyof Txt

export type ControlKind = 'button' | 'round' | 'pad' | 'knob' | 'bigknob' | 'smallknob' | 'step'

export interface ControlDef {
  id: string
  kind: ControlKind
  /** centre on the panel, mm from the top-left corner (panel is 200 x 112) */
  x: number
  z: number
  w?: number
  d?: number
  r?: number
  /** text printed on the cap */
  cap?: string
  /** short name used in chips and lists */
  chip: string
  /** full name as written in the manual */
  name: Txt
  desc: Txt
  ring?: 'yellow' | 'white'
}

export type LedState = 'off' | 'dim' | 'on' | 'blink'
export type LitMap = Record<string, LedState>

export interface Step {
  text: Txt
  /** controls kept pressed for the whole step */
  hold?: string[]
  /** controls tapped, in order (repeat an id to press it twice) */
  press?: string[]
  /** knobs turned, in order */
  turn?: string[]
  /** when a step both turns and presses, turns come first unless this is set */
  pressFirst?: boolean
  /** override the chip label of a control for this step, e.g. { K_CS: 'C# (banco 2)' } */
  labels?: Record<string, Txt>
  /** switch the unit on (while holding `hold`) */
  power?: boolean
  /** what the display shows once the step is done */
  display?: string
  displayBlink?: boolean
  /** LED states once the step is done */
  lit?: LitMap
  result?: Txt
  note?: Txt
}

export interface Procedure {
  id: string
  chapter: string
  title: Txt
  summary: Txt
  /** id of the page in the online Roland manual */
  manual: string
  initial?: LitMap
  initialDisplay?: string
  steps: Step[]
}
