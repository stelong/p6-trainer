import type { ControlDef, Txt } from './types'
import { t } from '../i18n'

/**
 * Top-panel layout of the P-6, in millimetres from the top-left corner.
 * The panel is 200 mm wide and 112 mm deep.
 */
export const PANEL_W = 200
export const PANEL_D = 112

const B = (id: string, x: number, z: number, cap: string, chip: string, name: Txt, desc: Txt, w = 13, d = 6.5): ControlDef => ({
  id, kind: 'button', x, z, w, d, cap, chip, name, desc,
})

const KNOB = (id: string, x: number, z: number, chip: string, name: Txt, desc: Txt, ring: 'yellow' | 'white'): ControlDef => ({
  id, kind: 'knob', x, z, r: 4.6, chip, name, desc, ring,
})

const STEP_KEYS: [string, string, string, Txt][] = [
  ['K_C', 'C', 'EXIT', t('Tasto step 1. Con [SHIFT] o nei menu funziona da EXIT (uscire/annullare). Tenuto premuto all’accensione: modo solo batteria.', 'Step button 1. With [SHIFT] or in menus it works as EXIT (exit/cancel). Held at power-on: battery-only mode.')],
  ['K_CS', 'C#', 'ENTER', t('Tasto step 2. Nei menu funziona da ENTER (confermare).', 'Step button 2. In menus it works as ENTER (confirm).')],
  ['K_D', 'D', 'SHUFFLE', t('Tasto step 3. [SHIFT] + [D] = SHUFFLE (swing).', 'Step button 3. [SHIFT] + [D] = SHUFFLE (swing).')],
  ['K_DS', 'D#', 'LAST', t('Tasto step 4. [SHIFT] + [D#] = LAST (lunghezza del pattern).', 'Step button 4. [SHIFT] + [D#] = LAST (pattern length).')],
  ['K_E', 'E', '◄ PAGE', t('Tasto step 5. [SHIFT] + [E] = pagina precedente degli step.', 'Step button 5. [SHIFT] + [E] = previous step page.')],
  ['K_F', 'F', 'PAGE ►', t('Tasto step 6. [SHIFT] + [F] = pagina successiva degli step.', 'Step button 6. [SHIFT] + [F] = next step page.')],
  ['K_FS', 'F#', 'P.ENV', t('Tasto step 7. [SHIFT] + [F#] = SAMPLE EDIT (P.ENV), inviluppo dell’intonazione.', 'Step button 7. [SHIFT] + [F#] = SAMPLE EDIT (P.ENV), pitch envelope.')],
  ['K_G', 'G', 'VOICE', t('Tasto step 8. [SHIFT] + [G] = SAMPLE EDIT (VOICE).', 'Step button 8. [SHIFT] + [G] = SAMPLE EDIT (VOICE).')],
  ['K_GS', 'G#', 'FILTER', t('Tasto step 9. [SHIFT] + [G#] = SAMPLE EDIT (FILTER).', 'Step button 9. [SHIFT] + [G#] = SAMPLE EDIT (FILTER).')],
  ['K_A', 'A', 'MIXER', t('Tasto step 10. [SHIFT] + [A] = SAMPLE EDIT (MIXER).', 'Step button 10. [SHIFT] + [A] = SAMPLE EDIT (MIXER).')],
  ['K_AS', 'A#', 'DELAY/REVERB', t('Tasto step 11. [SHIFT] + [A#] = impostazioni DELAY/REVERB.', 'Step button 11. [SHIFT] + [A#] = DELAY/REVERB settings.')],
  ['K_B', 'B', 'ALL', t('Tasto step 12. Serigrafia PTN CLEAR: ALL.', 'Step button 12. Printed PTN CLEAR: ALL.')],
  ['K_C2', 'C', 'PAD', t('Tasto step 13. Serigrafia PTN CLEAR: PAD.', 'Step button 13. Printed PTN CLEAR: PAD.')],
  ['OCT_DN', 'OCT-', 'MOTION', t('Tasto step 14. In modo [KYBD] abbassa di un’ottava. [SHIFT] + [OCT-] = cancella i dati MOTION.', 'Step button 14. In [KYBD] mode it lowers by one octave. [SHIFT] + [OCT-] = clear MOTION data.')],
  ['OCT_UP', 'OCT+', 'MENU', t('Tasto step 15. In modo [KYBD] alza di un’ottava. [SHIFT] + [OCT+] = MENU.', 'Step button 15. In [KYBD] mode it raises by one octave. [SHIFT] + [OCT+] = MENU.')],
  ['TIE', 'TIE', 'WRITE', t('Tasto step 16. [SHIFT] + [TIE] = WRITE (salvare).', 'Step button 16. [SHIFT] + [TIE] = WRITE (save).')],
]

export const STEP_X0 = 13
export const STEP_PITCH = 11.6
export const STEP_Z = 92

const btn = (name: string) => t(`Tasto [${name}]`, `[${name}] button`)
const knob = (name: string) => t(`Manopola [${name}]`, `[${name}] knob`)

export const CONTROLS: ControlDef[] = [
  // --- left column -------------------------------------------------------
  { id: 'TEMPO', kind: 'bigknob', x: 33, z: 46.3, r: 6.6, chip: 'TEMPO/VALUE', name: knob('TEMPO/VALUE'),
    desc: t('Cambia i valori che appaiono nel display (tempo, parametri, voci dei menu). Con [SHIFT] regola il tempo in passi di 0,1.', 'Changes the values shown in the display (tempo, parameters, menu items). With [SHIFT] it adjusts the tempo in 0.1 steps.') },
  B('SHIFT', 15, 61, 'SHIFT', 'SHIFT', btn('SHIFT'), t('Usatelo in combinazione con altri controlli per richiamare le funzioni secondarie (scritte sotto ai tasti).', 'Use it together with other controls to access their secondary functions (printed below the buttons).'), 13, 6),
  B('PATTERN', 33, 61, 'PATTERN', 'PATTERN', btn('PATTERN'), t('Imposta l’unità sul modo di selezione del pattern. [SHIFT] + [PATTERN] = STEP LOOP.', 'Puts the unit in pattern select mode. [SHIFT] + [PATTERN] = STEP LOOP.'), 13, 6),
  B('PLAY', 15, 75, '▶', '▶ PLAY', t('Tasto [▶] (COPY)', '[▶] button (COPY)'), t('Riproduce il pattern; premete di nuovo per arrestare. [SHIFT] + [▶] = COPY.', 'Plays the pattern; press again to stop. [SHIFT] + [▶] = COPY.'), 13, 7),
  B('REC', 33, 75, '●', '● REC', t('Tasto [●] (QUANTIZE)', '[●] button (QUANTIZE)'), t('Pone in standby di registrazione in tempo reale; con [▶] avvia la registrazione. [SHIFT] + [●] = QUANTIZE.', 'Puts the unit in real-time recording standby; [▶] then starts recording. [SHIFT] + [●] = QUANTIZE.'), 13, 7),

  // --- effects -----------------------------------------------------------
  KNOB('CTRL1', 58, 27, 'CTRL1', knob('CTRL1'), t('Controlla il 1° parametro dell’effetto attivo ([SHIFT] + manopola: 4° parametro).', 'Controls the 1st parameter of the active effect ([SHIFT] + knob: 4th parameter).'), 'yellow'),
  KNOB('CTRL2', 76, 27, 'CTRL2', knob('CTRL2'), t('Controlla il 2° parametro dell’effetto attivo ([SHIFT] + manopola: 5° parametro).', 'Controls the 2nd parameter of the active effect ([SHIFT] + knob: 5th parameter).'), 'yellow'),
  KNOB('CTRL3', 94, 27, 'CTRL3', knob('CTRL3'), t('Controlla il 3° parametro dell’effetto attivo ([SHIFT] + manopola: 6° parametro).', 'Controls the 3rd parameter of the active effect ([SHIFT] + knob: 6th parameter).'), 'yellow'),
  B('LOOPER', 58, 43, 'LOOPER', 'LOOPER', btn('LOOPER'), t('Attiva e disattiva il DJFX Looper: ripete il suono in cicli brevi.', 'Turns the DJFX Looper on/off: repeats the sound in short cycles.')),
  B('FX_PITCH', 76, 43, 'PITCH', 'PITCH (fx)', t('Tasto [PITCH] (effetto)', '[PITCH] button (effect)'), t('Attiva e disattiva il Chromatic PS (pitch shifter).', 'Turns the Chromatic PS (pitch shifter) on/off.')),
  B('FX_DELAY', 94, 43, 'DELAY', 'DELAY', btn('DELAY'), t('Attiva e disattiva il Sync Delay (eco sincronizzato al tempo).', 'Turns the Sync Delay (tempo-synced echo) on/off.')),
  B('FX_FILTER', 58, 53, 'FILTER', 'FILTER (fx)', t('Tasto [FILTER] (effetto)', '[FILTER] button (effect)'), t('Attiva e disattiva il Filter+Drive (filtro con overdrive).', 'Turns the Filter+Drive (filter with overdrive) on/off.')),
  B('SCATTER', 76, 53, 'SCATTER', 'SCATTER', btn('SCATTER'), t('Attiva e disattiva lo Scatter: trasforma il suono in un loop a step.', 'Turns Scatter on/off: turns the sound into a stepped loop.')),
  B('MFX', 94, 53, 'MFX', 'MFX', btn('MFX'), t('Attiva e disattiva l’effetto MFX selezionato. Tenendolo premuto, [TEMPO/VALUE] o un tasto step selezionano l’effetto.', 'Turns the selected MFX effect on/off. While holding it, [TEMPO/VALUE] or a step button selects the effect.')),

  // --- sample section ----------------------------------------------------
  KNOB('PITCH', 118, 27, 'PITCH', knob('PITCH'), t('Imposta l’intonazione del sample (Coarse Tune). Nei menu SAMPLE EDIT controlla altri parametri.', 'Sets the pitch of the sample (Coarse Tune). In the SAMPLE EDIT menus it controls other parameters.'), 'white'),
  KNOB('START', 139, 27, 'START', knob('START'), t('Specifica la posizione da cui inizia la riproduzione del sample.', 'Specifies where sample playback starts.'), 'white'),
  KNOB('END', 161, 27, 'END', knob('END'), t('Specifica la posizione in cui termina la riproduzione del sample (Size).', 'Specifies where sample playback ends (Size).'), 'white'),
  KNOB('LEVEL', 183, 27, 'LEVEL', knob('LEVEL'), t('Imposta il volume del sample. In modo campionamento regola il livello d’ingresso.', 'Sets the sample volume. In sampling mode it adjusts the input level.'), 'white'),
  { id: 'SAMPLING', kind: 'round', x: 118, z: 52, r: 6, cap: 'SAMPLING', chip: 'SAMPLING', name: btn('SAMPLING'),
    desc: t('Entra nel modo di campionamento e avvia/arresta il campionamento. Tenuto premuto all’accensione: importazione dei sample.', 'Enters sampling mode and starts/stops sampling. Held at power-on: sample import.') },
  B('LOFI', 139, 43, 'LO-Fi', 'LO-Fi', btn('LO-Fi'), t('Attiva l’effetto Lo-Fi sul sample. [SHIFT] + [LO-Fi] = intensità del Lo-Fi.', 'Turns the Lo-Fi effect on the sample on/off. [SHIFT] + [LO-Fi] = Lo-Fi intensity.')),
  B('GATE', 155, 43, 'GATE', 'GATE', btn('GATE'), t('Cambia il modo di riproduzione (gate / one-shot). [SHIFT] + [GATE] = POLY (polifonia).', 'Switches the playback mode (gate / one-shot). [SHIFT] + [GATE] = POLY (polyphony).')),
  B('DELETE', 139, 53, 'DELETE', 'DELETE', btn('DELETE'), t('Cancella un sample. In modo campionamento silenzia il microfono (MIC MUTE).', 'Deletes a sample. In sampling mode it mutes the mic (MIC MUTE).')),
  B('LOOP', 155, 53, 'LOOP', 'LOOP', btn('LOOP'), t('Riproduce il sample in loop. [SHIFT] + [LOOP] = REVERSE (direzione di riproduzione).', 'Plays the sample in a loop. [SHIFT] + [LOOP] = REVERSE (playback direction).')),
  B('BANK_A', 171, 43, 'A/E', 'A/E', btn('A/E'), t('Seleziona il banco A (due volte: E). [SHIFT] + tasto = silenzia il banco.', 'Selects bank A (twice: E). [SHIFT] + button = mutes the bank.')),
  B('BANK_B', 187, 43, 'B/F', 'B/F', btn('B/F'), t('Seleziona il banco B (due volte: F). [SHIFT] + tasto = silenzia il banco.', 'Selects bank B (twice: F). [SHIFT] + button = mutes the bank.')),
  B('BANK_C', 171, 53, 'C/G', 'C/G', btn('C/G'), t('Seleziona il banco C (due volte: G). [SHIFT] + tasto = silenzia il banco.', 'Selects bank C (twice: G). [SHIFT] + button = mutes the bank.')),
  B('BANK_D', 187, 53, 'D/H', 'D/H', btn('D/H'), t('Seleziona il banco D (due volte: H). [SHIFT] + tasto = silenzia il banco.', 'Selects bank D (twice: H). [SHIFT] + button = mutes the bank.')),

  // --- pads ----------------------------------------------------------------
  ...[1, 2, 3, 4, 5, 6].map((n): ControlDef => ({
    id: `PAD${n}`, kind: 'pad', x: 55 + (n - 1) * 19.5, z: 72.5, w: 16, d: 15, cap: String(n), chip: `PAD ${n}`,
    name: t(`Sample pad [${n}]`, `Sample pad [${n}]`),
    desc: t('Riproduce il sample assegnato. Con [PATTERN]: seleziona il pad senza suonarlo. Con [SHIFT]: silenzia il pad.', 'Plays the assigned sample. With [PATTERN]: selects the pad without playing it. With [SHIFT]: mutes the pad.'),
  })),
  B('GRANULAR', 180, 67, 'GRANULAR', 'GRANULAR', t('Pad [GRANULAR]', '[GRANULAR] pad'), t('Suona il campionatore granulare. Con [PATTERN] + sample pad sceglie il sample da usare.', 'Plays the granular sampler. With [PATTERN] + a sample pad it picks the sample to use.'), 15, 7.5),
  B('KYBD', 180, 78, 'KYBD', 'KYBD', btn('KYBD'), t('Trasforma i tasti step in una tastiera. Sample pad + [KYBD] = HOLD.', 'Turns the step buttons into a keyboard. Sample pad + [KYBD] = HOLD.'), 15, 7),

  // --- step keys -----------------------------------------------------------
  ...STEP_KEYS.map(([id, cap, sub, desc], i): ControlDef => ({
    id, kind: 'step', x: STEP_X0 + i * STEP_PITCH, z: STEP_Z, w: 9, d: 10.5, cap,
    chip: sub && !sub.includes('PAGE') ? `${cap} (${sub})` : cap,
    name: sub ? t(`Tasto [${cap}] (${sub})`, `[${cap}] button (${sub})`) : btn(cap),
    desc,
  })),

  // --- top strip -----------------------------------------------------------
  { id: 'VOLUME', kind: 'smallknob', x: 186, z: 9, r: 4, chip: 'VOLUME', name: knob('VOLUME'), desc: t('Regola il volume dell’audio dalla presa [MIX OUT].', 'Adjusts the volume of the audio from the [MIX OUT] jack.') },
]

export const CONTROL_BY_ID: Record<string, ControlDef> = Object.fromEntries(CONTROLS.map((c) => [c.id, c]))

/** labels printed under each step key */
export const STEP_SUBLABELS = STEP_KEYS.map(([, , sub]) => sub)
