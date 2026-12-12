import type { Lang, Procedure, Step, Txt } from './types'
import { t } from '../i18n'

/*
 * Procedures transcribed from the online manual of the P-6
 * (Italian: https://static.roland.com/manuals/p-6/it-IT/index.html,
 *  English: https://static.roland.com/manuals/p-6/en-US/index.html).
 * `manual` is the id of the source page (the same in both languages).
 */

const ENTER = 'K_CS'
const EXIT = 'K_C'

const selectValue = (display: string, what = ''): Step => ({
  text: t(
    `Ruotate [TEMPO/VALUE] per selezionare “${display}”${what ? ` (${what})` : ''}.`,
    `Use the [TEMPO/VALUE] knob to select “${display}”${what ? ` (${what})` : ''}.`,
  ),
  turn: ['TEMPO'],
  display,
})
const enter = (result?: Txt, display?: string): Step => ({ text: t('Premete [C#] (ENTER) per confermare.', 'Press the [C#] (ENTER) button to confirm.'), press: [ENTER], result, display })
const exitTwice = (): Step => ({ text: t('Per uscire, premete due volte [C] (EXIT).', 'To exit, press the [C] (EXIT) button twice.'), press: [EXIT, EXIT], display: '128.0' })
const menu = (): Step => ({
  text: t('Tenendo premuto [SHIFT], premete [OCT+] (MENU).', 'Press the [OCT+] (MENU) button while holding down the [SHIFT] button.'),
  hold: ['SHIFT'], press: ['OCT_UP'], display: 'vOL',
  result: t('Il display mostra la prima voce del MENU.', 'The display shows the first MENU item.'),
})
const editStep = (): Step => ({
  text: t('Premete [●] per modificare le note negli step.', 'Press the [●] button to edit the notes in the steps.'),
  press: ['REC'], display: 'St. 1', lit: { REC: 'on' },
  result: t('“St.” e il numero dello step da modificare appaiono nel display.', '“St.” and the number of the step to edit appear in the display.'),
})
const pickStep = (what: Txt): Step => ({
  text: t(
    `Ruotate [TEMPO/VALUE] per selezionare lo step ${what.it} (oppure premete direttamente il tasto step).`,
    `Use the [TEMPO/VALUE] knob to select the step ${what.en} (or press its step button directly).`,
  ),
  turn: ['TEMPO'], display: 'St. 5',
})
const selectPatternFirst = (): Step => ({ text: t('Selezionate il pattern su cui volete lavorare (vedi “Selezionare un pattern”).', 'Select the pattern you want to work on (see “Selecting a pattern”).') })
/** “Hold SHIFT, press X” sentence */
const shiftPress = (it: string, en: string): Txt => t(`Tenendo premuto [SHIFT], premete ${it}.`, `Press ${en} while holding down the [SHIFT] button.`)
const pressEnter = (): Txt => t('Premete [C#] (ENTER).', 'Press the [C#] (ENTER) button.')
const pressExit = (): Txt => t('Premete [C] (EXIT).', 'Press the [C] (EXIT) button.')
const pressPadToEdit = (): Step => ({ text: t('Premete il sample pad da modificare.', 'Press the sample pad you want to edit.'), press: ['PAD1'], lit: { PAD1: 'on' } })
const selectParam = (display: string): Step => ({
  text: t('Ruotate [TEMPO/VALUE] per scegliere un parametro e premete [C#] (ENTER).', 'Use the [TEMPO/VALUE] knob to select a parameter, and press the [C#] (ENTER) button.'),
  turn: ['TEMPO'], press: [ENTER], display,
})
const setValue = (display: string): Step => ({ text: t('Ruotate [TEMPO/VALUE] per il valore.', 'Use the [TEMPO/VALUE] knob to edit the value.'), turn: ['TEMPO'], display })
const kybdOct = (): Step => ({ text: t('Tenendo premuto [KYBD], premete [OCT+].', 'Press the [OCT+] button while holding down the [KYBD] button.'), hold: ['KYBD'], press: ['OCT_UP'] })
const connectUsb = (): Step => ({ text: t('Collegate il computer alla porta USB del P-6.', 'Connect your computer to the P-6’s USB port.') })

export const CHAPTERS: { id: string; name: Txt }[] = [
  { id: 'play', name: t('Suonare i sample', 'Playing the samples') },
  { id: 'sampling', name: t('Campionare', 'Sampling') },
  { id: 'edit', name: t('Modificare i sample', 'Editing samples') },
  { id: 'granular', name: t('Campionatore granulare', 'Granular sampler') },
  { id: 'pattern', name: t('Riprodurre i pattern', 'Playing patterns') },
  { id: 'rec', name: t('Registrare in tempo reale', 'Real-time recording') },
  { id: 'stepinput', name: t('Step input', 'Step input') },
  { id: 'patmgmt', name: t('Gestire i pattern', 'Managing patterns') },
  { id: 'fx', name: t('Effetti', 'Effects') },
  { id: 'save', name: t('Salvare e MENU', 'Saving and the MENU') },
  { id: 'system', name: t('Computer, backup e reset', 'Computer, backup and reset') },
]
export const CHAPTER_NAME: Record<string, Txt> = Object.fromEntries(CHAPTERS.map((c) => [c.id, c.name]))

export const PROCEDURES: Procedure[] = [
  // ======================================================================
  // Playing the samples
  // ======================================================================
  {
    id: 'suonare-sample', chapter: 'play', manual: '114038283114165131',
    title: t('Suonare i sample', 'Playing the samples'),
    summary: t('Premete i sample pad per riprodurre i sample assegnati.', 'Press the sample pads to play the samples assigned to them.'),
    steps: [
      { text: t('Premete i sample pad per riprodurre i sample.', 'Press the sample pads to play the samples.'), press: ['PAD1', 'PAD3', 'PAD5'],
        result: t('Suonano i sample assegnati ai pad. Il display mostra il tempo del pattern corrente.', 'The samples assigned to the pads play. The display shows the tempo of the current pattern.') },
    ],
  },
  {
    id: 'cambiare-banco', chapter: 'play', manual: '120774539120825611',
    title: t('Cambiare i banchi di sample', 'Switching between sample banks'),
    summary: t('8 banchi (A–H) × 6 pad = 48 sample. Banchi A–D: tasto acceso; E–H: tasto lampeggiante.', '8 banks (A–H) × 6 pads = 48 samples. Banks A–D: button lit; E–H: button blinking.'),
    initial: { BANK_A: 'on' },
    steps: [
      { text: t('Premete uno dei tasti [A/E]–[D/H] per selezionare il banco A–D.', 'Press one of the [A/E]–[D/H] buttons to select bank A–D.'), press: ['BANK_B'], lit: { BANK_A: 'off', BANK_B: 'on' },
        result: t('Banco B selezionato: il tasto è acceso.', 'Bank B is selected: the button is lit.') },
      { text: t('Premete due volte lo stesso tasto per selezionare il banco E–H.', 'Press the same button twice to select bank E–H.'), press: ['BANK_B', 'BANK_B'], lit: { BANK_B: 'blink' },
        result: t('Banco F selezionato: il tasto lampeggia.', 'Bank F is selected: the button blinks.') },
    ],
  },
  {
    id: 'lofi', chapter: 'play', manual: '128767627128880011',
    title: t('Effetto Lo-Fi sul sample', 'Applying a lo-fi effect to a sample'),
    summary: t('Degrada la qualità del suono del sample riducendone il bit rate.', 'Degrades the sound quality of the sample by lowering its bit rate.'),
    steps: [
      { text: t('Premete il sample pad (o il pad [GRANULAR]) a cui applicare il Lo-Fi.', 'Press the sample pad (or the [GRANULAR] pad) to which you want to apply Lo-Fi.'), press: ['PAD2'], lit: { PAD2: 'on' } },
      { text: t('Premete [LO-Fi] per attivare/disattivare l’effetto.', 'Press the [LO-Fi] button to turn the effect on/off.'), press: ['LOFI'], lit: { LOFI: 'on' },
        result: t('Acceso: Lo-Fi applicato. Spento: Lo-Fi disattivato.', 'Lit: Lo-Fi is applied. Unlit: Lo-Fi is off.') },
    ],
  },
  {
    id: 'lofi-intensita', chapter: 'play', manual: '145252363145651467',
    title: t('Intensità dell’effetto Lo-Fi', 'Lo-fi effect intensity'),
    summary: t('Regolate quanto il Lo-Fi degrada il suono.', 'Set how strongly Lo-Fi degrades the sound.'),
    steps: [
      { text: shiftPress('[LO-Fi]', 'the [LO-Fi] button'), hold: ['SHIFT'], press: ['LOFI'] },
      selectValue('LoFi'),
      { text: pressEnter(), press: [ENTER] },
      { text: t('Ruotate [TEMPO/VALUE] per scegliere l’intensità dell’effetto.', 'Use the [TEMPO/VALUE] knob to set the effect intensity.'), turn: ['TEMPO'] },
      { text: t('Per uscire, premete [C] (EXIT).', 'To exit, press the [C] (EXIT) button.'), press: [EXIT], display: '128.0',
        note: t('Selezionando “SMP.r” al punto 2 e premendo ENTER vedete la frequenza di campionamento del sample.', 'If you select “SMP.r” in step 2 and press ENTER, you can see the sampling frequency of the sample.') },
    ],
  },
  {
    id: 'gate', chapter: 'play', manual: '120728459122077835',
    title: t('Modo gate / one-shot', 'Gate / one-shot mode'),
    summary: t('Gate: il sample suona finché tenete premuto il pad. One-shot: suona fino alla fine.', 'Gate: the sample plays only while you hold the pad. One-shot: it plays to the end.'),
    steps: [
      { text: t('Premete il sample pad di cui cambiare il modo di riproduzione.', 'Press the sample pad whose playback mode you want to change.'), press: ['PAD1'], lit: { PAD1: 'on' } },
      { text: t('Premete [GATE].', 'Press the [GATE] button.'), press: ['GATE'], lit: { GATE: 'on' },
        result: t('[GATE] acceso = modo gate. Spento = one-shot.', '[GATE] lit = gate mode. Unlit = one-shot.') },
    ],
  },
  {
    id: 'direzione', chapter: 'play', manual: '120767371120824843',
    title: t('Direzione di riproduzione (REVERSE)', 'Playback direction (REVERSE)'),
    summary: t('Avanti, al contrario o alternato: [SHIFT] + [LOOP] a ogni pressione.', 'Forward, reverse or alternate: [SHIFT] + [LOOP] each time.'),
    steps: [
      { text: shiftPress('[LOOP]', 'the [LOOP] button'), hold: ['SHIFT'], press: ['LOOP'], display: 'Frwd', lit: { LOOP: 'dim' },
        result: t('Forward: riproduzione in avanti (LOOP illuminato debolmente).', 'Forward: normal playback (LOOP dimly lit).') },
      { text: t('Ripetete [SHIFT] + [LOOP].', 'Repeat [SHIFT] + [LOOP].'), hold: ['SHIFT'], press: ['LOOP'], display: 'rvrS', lit: { LOOP: 'on' },
        result: t('Reverse: riproduzione al contrario (LOOP acceso).', 'Reverse: the sample plays backwards (LOOP lit).') },
      { text: t('Ripetete ancora [SHIFT] + [LOOP].', 'Repeat [SHIFT] + [LOOP] once more.'), hold: ['SHIFT'], press: ['LOOP'], display: 'ALt', lit: { LOOP: 'blink' },
        result: t('Alternate: avanti e indietro, ripetutamente (LOOP lampeggia).', 'Alternate: forwards and backwards, repeatedly (LOOP blinks).') },
    ],
  },
  {
    id: 'loop', chapter: 'play', manual: '120760587120824075',
    title: t('Riprodurre i sample in loop', 'Playing back samples in a loop'),
    summary: t('Il sample viene ripetuto continuamente.', 'The sample plays back repeatedly.'),
    steps: [
      { text: t('Premete il sample pad.', 'Press the sample pad.'), press: ['PAD1'], lit: { PAD1: 'on' } },
      { text: t('Premete [LOOP].', 'Press the [LOOP] button.'), press: ['LOOP'], lit: { LOOP: 'on' }, result: t('Riproduzione in loop attiva.', 'Loop playback is on.'),
        note: t('Con [GATE] spento (one-shot) il loop continua anche dopo aver lasciato il pad: premete di nuovo il pad per fermarlo.', 'With [GATE] off (one-shot) the loop keeps playing after you release the pad: press the pad again to stop it.') },
    ],
  },
  {
    id: 'poly', chapter: 'play', manual: '123440779123454603',
    title: t('Polifonia (POLY)', 'Polyphonic mode (POLY)'),
    summary: t('Sovrapponete fino a 16 note dello stesso sample (accordi).', 'Layer up to 16 notes of the same sample (chords).'),
    steps: [
      { text: t('Premete un sample pad per selezionare il sample.', 'Press a sample pad to select the sample.'), press: ['PAD1'], lit: { PAD1: 'on' } },
      { text: shiftPress('[GATE]', 'the [GATE] button'), hold: ['SHIFT'], press: ['GATE'], display: 'PoLy', result: t('Modo polifonico attivo.', 'Polyphonic mode is on.') },
      { text: t('Per tornare al modo monofonico, ripetete [SHIFT] + [GATE].', 'To return to monophonic mode, repeat [SHIFT] + [GATE].'), hold: ['SHIFT'], press: ['GATE'], display: 'MonO', result: t('Modo monofonico.', 'Monophonic mode.') },
    ],
  },
  {
    id: 'kybd', chapter: 'play', manual: '120749195120823307',
    title: t('Suonare con i tasti della tastiera', 'Playing samples with the keyboard buttons'),
    summary: t('I tasti step diventano una tastiera per suonare il sample in scala.', 'The step buttons become a keyboard for playing the sample at different pitches.'),
    steps: [
      { text: t('Premete il sample pad (o il pad [GRANULAR]).', 'Press the sample pad (or the [GRANULAR] pad).'), press: ['PAD1'], lit: { PAD1: 'on' } },
      { text: t('Premete [KYBD].', 'Press the [KYBD] button.'), press: ['KYBD'], lit: { KYBD: 'on' }, result: t('I tasti step funzionano come tasti di una tastiera.', 'The step buttons work as keyboard buttons.') },
      { text: t('Premete i tasti della tastiera per suonare il sample.', 'Press the keyboard buttons to play the sample.'), press: ['K_C', 'K_E', 'K_G', 'K_C2'] },
      { text: t('Premete di nuovo [KYBD] per tornare ai tasti step.', 'Press [KYBD] again to go back to the step buttons.'), press: ['KYBD'], lit: { KYBD: 'off' } },
    ],
  },
  {
    id: 'ottave', chapter: 'play', manual: '120741259120822539',
    title: t('Cambiare le ottave della tastiera', 'Changing the keyboard octave'),
    summary: t('[OCT-] / [OCT+] spostano la tastiera di un’ottava.', '[OCT-] / [OCT+] shift the keyboard by one octave.'),
    steps: [
      { text: t('Premete [KYBD].', 'Press the [KYBD] button.'), press: ['KYBD'], lit: { KYBD: 'on' } },
      { text: t('Premete [OCT-] per scendere di un’ottava.', 'Press the [OCT-] button to go down one octave.'), press: ['OCT_DN'],
        result: t('Il display mostra di quante ottave è trasposta la tastiera.', 'The display shows by how many octaves the keyboard is shifted.') },
      { text: t('Premete [OCT+] per salire di un’ottava.', 'Press the [OCT+] button to go up one octave.'), press: ['OCT_UP', 'OCT_UP'] },
    ],
  },
  {
    id: 'hold-pad', chapter: 'play', manual: '121904267121939723',
    title: t('Mantenere premuto un pad (HOLD)', 'Holding a pad (HOLD)'),
    summary: t('Sample pad + [KYBD] mantengono il pad nella condizione “premuta”.', 'Sample pad + [KYBD] keeps the pad in the “pressed” state.'),
    steps: [
      { text: t('Tenendo premuto il sample pad, premete [KYBD].', 'Press the [KYBD] button while holding down the sample pad.'), hold: ['PAD1'], press: ['KYBD'],
        result: t('Il pad resta “premuto” anche dopo averlo lasciato.', 'The pad stays “pressed” even after you release it.') },
    ],
  },
  {
    id: 'silenzia-tutto', chapter: 'play', manual: '121625483121935883',
    title: t('Silenziare tutti i sample che suonano', 'Silencing all samples that are playing'),
    summary: t('Scorciatoia: [SHIFT] + [C] (EXIT).', 'Shortcut: [SHIFT] + [C] (EXIT).'),
    steps: [
      { text: shiftPress('[C] (EXIT)', 'the [C] (EXIT) button'), hold: ['SHIFT'], press: ['K_C'],
        result: t('Tutti i sample che stanno suonando vengono silenziati.', 'All samples that are playing are silenced.') },
    ],
  },
  {
    id: 'reload-pad', chapter: 'play', manual: '127921163127949451',
    title: t('Ripristinare le impostazioni del pad', 'Restoring the sample pad settings'),
    summary: t('Riporta il sample pad selezionato all’ultimo stato salvato (Reload Pad).', 'Returns the selected sample pad to its last saved state (Reload Pad).'),
    steps: [
      menu(),
      selectValue('rL.Pd', 'Reload Pad'),
      enter(t('Le impostazioni del sample pad tornano ai valori precedenti alla modifica.', 'The sample pad settings return to how they were before you edited them.'), '128.0'),
    ],
  },

  // ======================================================================
  // Sampling
  // ======================================================================
  {
    id: 'campionare', chapter: 'sampling', manual: '109730699114018699',
    title: t('Campionare (registrare un sample)', 'Sampling (recording a sample)'),
    summary: t('Registrate l’audio in ingresso e assegnatelo a un sample pad libero.', 'Record the incoming audio and assign it to an empty sample pad.'),
    steps: [
      { text: t('Premete [SAMPLING] per entrare nel modo di campionamento.', 'Press the [SAMPLING] button to enter sampling mode.'), press: ['SAMPLING'], lit: { SAMPLING: 'on', PAD4: 'blink', PAD6: 'blink' },
        result: t('[SAMPLING] si accende; i pad liberi lampeggiano.', '[SAMPLING] lights up; empty pads blink.'),
        note: t('I tasti step indicano il livello d’ingresso audio.', 'The step buttons show the audio input level.') },
      { text: t('Premete un sample pad libero (uno che lampeggia).', 'Press an empty sample pad (one that is blinking).'), press: ['PAD4'], lit: { PAD4: 'on', PAD6: 'off', SAMPLING: 'blink' },
        result: t('Il pad si accende e [SAMPLING] lampeggia.', 'The pad lights up and [SAMPLING] blinks.'),
        note: t('Non potete campionare su un pad che contiene già un sample: cancellatelo prima.', 'You can’t sample onto a pad that already holds a sample: delete it first.') },
      { text: t('Premete [SAMPLING] per iniziare.', 'Press the [SAMPLING] button to start sampling.'), press: ['SAMPLING'], lit: { SAMPLING: 'on' },
        result: t('Inizia il campionamento (il momento dipende dal trigger impostato).', 'Sampling starts (exactly when depends on the trigger setting).') },
      { text: t('Premete [SAMPLING] per terminare.', 'Press the [SAMPLING] button to stop sampling.'), press: ['SAMPLING'], lit: { SAMPLING: 'off' },
        result: t('Il sample viene salvato e assegnato al pad.', 'The sample is saved and assigned to the pad.') },
    ],
  },
  {
    id: 'livello-ingresso', chapter: 'sampling', manual: '113319947114021515',
    title: t('Regolare il livello d’ingresso', 'Adjusting the input level'),
    summary: t('Controllate il livello sui tasti step e regolatelo con [LEVEL].', 'Check the level on the step buttons and adjust it with [LEVEL].'),
    steps: [
      { text: t('Premete [SAMPLING].', 'Press the [SAMPLING] button.'), press: ['SAMPLING'], lit: { SAMPLING: 'on', K_C: 'on', K_CS: 'on', K_D: 'on', K_DS: 'on', K_E: 'on', K_F: 'on', K_FS: 'on', K_G: 'on' },
        result: t('I tasti step fanno da indicatore del livello d’ingresso.', 'The step buttons act as an input level meter.') },
      { text: t('Ruotate [LEVEL] finché i tasti [C]–[TIE] di destra (da -3 a 0 dB) si accendono solo occasionalmente.', 'Turn the [LEVEL] knob so that the right-hand [C]–[TIE] buttons (-3 to 0 dB) light up only occasionally.'),
        turn: ['LEVEL'], display: 'G.128', lit: { K_GS: 'on', K_A: 'on', K_AS: 'on', K_B: 'on', K_C2: 'blink' } },
    ],
  },
  {
    id: 'impostazioni-campionamento', chapter: 'sampling', manual: '109731851114019211',
    title: t('Impostazioni del campionamento', 'Sampling settings'),
    summary: t('Frequenza, mic mute, mono/stereo, durata, trigger e sensibilità.', 'Frequency, mic mute, mono/stereo, length, trigger and sensitivity.'),
    steps: [
      { text: t('Premete [SAMPLING] per entrare nel modo di campionamento.', 'Press the [SAMPLING] button to enter sampling mode.'), press: ['SAMPLING'], lit: { SAMPLING: 'on' } },
      { text: t('[LO-Fi] cambia la frequenza di campionamento a ogni pressione (44.1k → 22.0k → 14.7k → 11.0k).', 'Each press of [LO-Fi] changes the sampling frequency (44.1k → 22.0k → 14.7k → 11.0k).'), press: ['LOFI'], display: '22.0k', lit: { LOFI: 'on' } },
      { text: t('[DELETE] attiva/disattiva il microfono (MIC MUTE).', '[DELETE] mutes/unmutes the mic (MIC MUTE).'), press: ['DELETE'], lit: { DELETE: 'on' }, result: t('[DELETE] acceso = microfono silenziato.', '[DELETE] lit = mic muted.') },
      { text: t('[PITCH] sceglie mono o stereo.', '[PITCH] selects mono or stereo.'), turn: ['PITCH'], display: 'StEr' },
      { text: t('[START] imposta la durata: FREE oppure numero di battute.', '[START] sets the length: FREE or a number of measures.'), turn: ['START'], display: 'M. 1' },
      { text: t('[END] sceglie il trigger: t.OFF (tasto SAMPLING), SynC, oppure una soglia da -3 a -24 dB.', '[END] selects the trigger: t.OFF ([SAMPLING] button), SynC, or a threshold from -3 to -24 dB.'), turn: ['END'], display: 'SynC' },
      { text: t('[LEVEL] regola la sensibilità del microfono.', '[LEVEL] adjusts the mic sensitivity.'), turn: ['LEVEL'], display: 'G.100' },
      { text: t('Tenendo premuto [SHIFT], ruotate [PITCH] per lo step sampling (numero di suddivisioni).', 'Turn [PITCH] while holding down [SHIFT] to set step sampling (number of divisions).'), hold: ['SHIFT'], turn: ['PITCH'], display: 'S. 16' },
    ],
  },
  {
    id: 'step-sampling', chapter: 'sampling', manual: '112489355114020747',
    title: t('Step sampling (suddivisioni uguali)', 'Step sampling (equal divisions)'),
    summary: t('Più sample su un solo pad, suonabili con la tastiera.', 'Several samples on a single pad, playable from the keyboard.'),
    steps: [
      { text: t('Premete [SAMPLING].', 'Press the [SAMPLING] button.'), press: ['SAMPLING'], lit: { SAMPLING: 'on', PAD2: 'blink' } },
      { text: t('Tenendo premuto [SHIFT], ruotate [PITCH] per scegliere il numero di sample (S. 2–S. 64).', 'Turn the [PITCH] knob while holding down [SHIFT] to select the number of samples (S. 2–S. 64).'), hold: ['SHIFT'], turn: ['PITCH'], display: 'S. 8',
        note: t('Impostate anche frequenza, mono/stereo, durata e trigger se serve.', 'Set the frequency, mono/stereo, length and trigger too, if needed.') },
      { text: t('Premete il sample pad a cui assegnare i sample.', 'Press the sample pad to which you want to assign the samples.'), press: ['PAD2'], lit: { PAD2: 'on', SAMPLING: 'blink' }, result: t('[SAMPLING] lampeggia.', '[SAMPLING] blinks.') },
      { text: t('Premete [SAMPLING] per campionare la prima parte.', 'Press the [SAMPLING] button to sample the first part.'), press: ['SAMPLING'] },
      { text: t('Ripetete [SAMPLING] per ogni parte successiva.', 'Press [SAMPLING] again for each following part.'), press: ['SAMPLING', 'SAMPLING'], display: 'End', displayBlink: true, lit: { SAMPLING: 'off' },
        result: t('Raggiunto il numero impostato, “End” lampeggia: ogni sample riceve un note number (dal C4 in su).', 'When the specified number is reached, “End” blinks: each sample gets a note number (from C4 upwards).') },
    ],
  },
  {
    id: 'copia-sample', chapter: 'sampling', manual: '121623179121672459',
    title: t('Copiare un sample', 'Copying a sample'),
    summary: t('Pad sorgente + [SHIFT] + [▶] (COPY), poi “COPY”.', 'Source pad + [SHIFT] + [▶] (COPY), then “COPY”.'),
    steps: [
      { text: t('Tenendo premuto il pad da copiare e [SHIFT], premete [▶] (COPY).', 'Press the [▶] (COPY) button while holding down the pad to copy and the [SHIFT] button.'), hold: ['PAD1', 'SHIFT'], press: ['PLAY'] },
      selectValue('COPY'),
      { text: pressEnter(), press: [ENTER], lit: { PAD3: 'blink', PAD5: 'blink' } },
      { text: t('Premete il pad di destinazione (uno che lampeggia).', 'Press the copy-destination pad (one that is blinking).'), press: ['PAD3'], lit: { PAD3: 'on', PAD5: 'off' } },
      enter(t('Il sample viene copiato.', 'The sample is copied.'), '128.0'),
    ],
  },
  {
    id: 'scambia-sample', chapter: 'sampling', manual: '121997963123750027',
    title: t('Scambiare due sample', 'Exchanging (swapping) samples'),
    summary: t('Come la copia, ma scegliete “EXCG”.', 'Like copying, but select “EXCG”.'),
    steps: [
      { text: t('Tenendo premuto il primo pad e [SHIFT], premete [▶] (COPY).', 'Press the [▶] (COPY) button while holding down the first pad and the [SHIFT] button.'), hold: ['PAD1', 'SHIFT'], press: ['PLAY'] },
      selectValue('EXCG', 'exchange'),
      { text: pressEnter(), press: [ENTER], lit: { PAD3: 'blink' } },
      { text: t('Premete il secondo pad (uno che lampeggia).', 'Press the second pad (one that is blinking).'), press: ['PAD3'], lit: { PAD3: 'on' } },
      enter(t('I due sample vengono scambiati (la sequenza del pattern non viene scambiata).', 'The two samples are swapped (the pattern sequence is not swapped).'), '128.0'),
    ],
  },
  {
    id: 'cancella-sample', chapter: 'sampling', manual: '112169355114019979',
    title: t('Cancellare un sample', 'Deleting a sample'),
    summary: t('[DELETE] → pad → [DELETE].', '[DELETE] → pad → [DELETE].'),
    steps: [
      { text: t('Premete [DELETE].', 'Press the [DELETE] button.'), press: ['DELETE'], display: 'dEL', lit: { DELETE: 'on', PAD1: 'blink', PAD2: 'blink', PAD3: 'blink' } },
      { text: t('Premete il sample pad (che lampeggia) da cancellare.', 'Press the (blinking) sample pad that you want to delete.'), press: ['PAD2'], lit: { PAD2: 'on', PAD1: 'off', PAD3: 'off' },
        note: t('Potete cambiare banco se serve.', 'You can switch banks if needed.') },
      { text: t('Premete di nuovo [DELETE].', 'Press the [DELETE] button again.'), press: ['DELETE'], display: '128.0', lit: { DELETE: 'off', PAD2: 'off' }, result: t('Il sample viene cancellato.', 'The sample is deleted.') },
    ],
  },

  // ======================================================================
  // Editing samples
  // ======================================================================
  {
    id: 'modifica-suono', chapter: 'edit', manual: '130545803130564363',
    title: t('Modificare il suono di un sample', 'Editing the sound of a sample'),
    summary: t('SHIFT + F# (P.ENV) / G (VOICE) / G# (FILTER) / A (MIXER).', 'SHIFT + F# (P.ENV) / G (VOICE) / G# (FILTER) / A (MIXER).'),
    steps: [
      pressPadToEdit(),
      { text: t('Tenendo premuto [SHIFT], premete [G] (VOICE). In alternativa: [F#] P.ENV, [G#] FILTER, [A] MIXER.', 'Press the [G] (VOICE) button while holding down [SHIFT]. Alternatively: [F#] P.ENV, [G#] FILTER, [A] MIXER.'), hold: ['SHIFT'], press: ['K_G'], display: 'C.tUn' },
      { text: t('Ruotate [TEMPO/VALUE] per scegliere il parametro, poi premete [C#] (ENTER).', 'Use the [TEMPO/VALUE] knob to select the parameter, then press the [C#] (ENTER) button.'), turn: ['TEMPO'], press: [ENTER], display: 'F.tUn' },
      { text: t('Ruotate [TEMPO/VALUE] per cambiare il valore.', 'Use the [TEMPO/VALUE] knob to change the value.'), turn: ['TEMPO'], display: '12',
        note: t('Alcuni parametri si regolano anche con [CTRL1]–[CTRL3] e [PITCH]–[LEVEL].', 'Some parameters can also be set with [CTRL1]–[CTRL3] and [PITCH]–[LEVEL].') },
      exitTwice(),
    ],
  },
  {
    id: 'edit-penv', chapter: 'edit', manual: '135364235138914059',
    title: t('SAMPLE EDIT: P.ENV (inviluppo d’intonazione)', 'SAMPLE EDIT: P.ENV (pitch envelope)'),
    summary: t('[SHIFT] + [F#]. Le manopole controllano direttamente A-D-S-R.', '[SHIFT] + [F#]. The knobs control A-D-S-R directly.'),
    steps: [
      pressPadToEdit(),
      { text: shiftPress('[F#] (P.ENV)', 'the [F#] (P.ENV) button'), hold: ['SHIFT'], press: ['K_FS'], display: 'P.Env' },
      selectParam('P.Atk'),
      setValue('64'),
      { text: t('Oppure usate le manopole: [PITCH] Attack, [START] Decay, [END] Sustain, [LEVEL] Release.', 'Or use the knobs: [PITCH] Attack, [START] Decay, [END] Sustain, [LEVEL] Release.'), turn: ['PITCH', 'START', 'END', 'LEVEL'] },
      { text: t('[CTRL1] Time Key Follow, [CTRL2] Velocity Sens, [CTRL3] Envelope Depth.', '[CTRL1] Time Key Follow, [CTRL2] Velocity Sens, [CTRL3] Envelope Depth.'), turn: ['CTRL1', 'CTRL2', 'CTRL3'] },
      exitTwice(),
    ],
  },
  {
    id: 'edit-voice', chapter: 'edit', manual: '124729099126665227',
    title: t('SAMPLE EDIT: VOICE', 'SAMPLE EDIT: VOICE'),
    summary: t('[SHIFT] + [G]: intonazione, chop, start/size, inviluppo di volume (T.Env).', '[SHIFT] + [G]: tuning, chop, start/size, volume envelope (T.Env).'),
    steps: [
      pressPadToEdit(),
      { text: shiftPress('[G] (VOICE)', 'the [G] (VOICE) button'), hold: ['SHIFT'], press: ['K_G'], display: 'C.tUn' },
      { text: t('Ruotate [TEMPO/VALUE] per scegliere il parametro (es. ChoP) e premete [C#] (ENTER).', 'Use the [TEMPO/VALUE] knob to select the parameter (e.g. ChoP), and press the [C#] (ENTER) button.'), turn: ['TEMPO'], press: [ENTER], display: 'ChoP' },
      setValue('8'),
      { text: t('Le manopole [PITCH]–[LEVEL] regolano T.Env Attack, Decay, Sustain, Release.', 'The [PITCH]–[LEVEL] knobs set T.Env Attack, Decay, Sustain, Release.'), turn: ['PITCH', 'START', 'END', 'LEVEL'] },
      exitTwice(),
    ],
  },
  {
    id: 'edit-filter', chapter: 'edit', manual: '137189259138914571',
    title: t('SAMPLE EDIT: FILTER', 'SAMPLE EDIT: FILTER'),
    summary: t('[SHIFT] + [G#]: tipo, cutoff, risonanza, profondità dell’inviluppo.', '[SHIFT] + [G#]: type, cutoff, resonance, envelope depth.'),
    steps: [
      pressPadToEdit(),
      { text: shiftPress('[G#] (FILTER)', 'the [G#] (FILTER) button'), hold: ['SHIFT'], press: ['K_GS'], display: 'TyPE' },
      { text: t('[PITCH] tipo di filtro (OFF/LPF/BPF/HPF/PKG).', '[PITCH] filter type (OFF/LPF/BPF/HPF/PKG).'), turn: ['PITCH'], display: 'LPF' },
      { text: t('[START] frequenza di taglio, [END] risonanza, [LEVEL] profondità dell’inviluppo.', '[START] cutoff frequency, [END] resonance, [LEVEL] envelope depth.'), turn: ['START', 'END', 'LEVEL'] },
      { text: t('[CTRL1] Cutoff Key Follow, [CTRL2] Velocity Sens.', '[CTRL1] Cutoff Key Follow, [CTRL2] Velocity Sens.'), turn: ['CTRL1', 'CTRL2'] },
      exitTwice(),
    ],
  },
  {
    id: 'edit-mixer', chapter: 'edit', manual: '137266315138915083',
    title: t('SAMPLE EDIT: MIXER', 'SAMPLE EDIT: MIXER'),
    summary: t('[SHIFT] + [A]: pan, mandate delay/riverbero, livello, bus di uscita.', '[SHIFT] + [A]: pan, delay/reverb sends, level, output bus.'),
    steps: [
      pressPadToEdit(),
      { text: shiftPress('[A] (MIXER)', 'the [A] (MIXER) button'), hold: ['SHIFT'], press: ['K_A'], display: 'LEvL' },
      { text: t('[PITCH] Pan, [START] Send Delay, [END] Send Reverb, [LEVEL] Level.', '[PITCH] Pan, [START] Send Delay, [END] Send Reverb, [LEVEL] Level.'), turn: ['PITCH', 'START', 'END', 'LEVEL'] },
      { text: t('Per altri parametri (Auto Pan, Output Bus…): [TEMPO/VALUE] e [C#] (ENTER).', 'For other parameters (Auto Pan, Output Bus…): [TEMPO/VALUE] and [C#] (ENTER).'), turn: ['TEMPO'], press: [ENTER], display: 'OUt.b' },
      exitTwice(),
    ],
  },
  {
    id: 'edit-delay-reverb', chapter: 'edit', manual: '137307659138915595',
    title: t('Impostazioni DELAY/REVERB', 'DELAY/REVERB settings'),
    summary: t('[SHIFT] + [A#]: tempo e livello del delay, tempo e livello del riverbero.', '[SHIFT] + [A#]: delay time and level, reverb time and level.'),
    steps: [
      { text: shiftPress('[A#] (DELAY/REVERB)', 'the [A#] (DELAY/REVERB) button'), hold: ['SHIFT'], press: ['K_AS'], display: 'd.Syn' },
      { text: t('[PITCH] Delay Time, [START] Delay Level, [END] Reverb Time, [LEVEL] Reverb Level.', '[PITCH] Delay Time, [START] Delay Level, [END] Reverb Time, [LEVEL] Reverb Level.'), turn: ['PITCH', 'START', 'END', 'LEVEL'] },
      { text: t('Altri parametri: [TEMPO/VALUE] per scegliere, [C#] (ENTER) per modificarli.', 'Other parameters: [TEMPO/VALUE] to select, [C#] (ENTER) to edit.'), turn: ['TEMPO'], press: [ENTER], display: 'r.tyP' },
      exitTwice(),
    ],
  },
  {
    id: 'valori-manopole', chapter: 'edit', manual: '121781515121936651',
    title: t('Vedere il valore di una manopola', 'Viewing a knob’s value'),
    summary: t('[PATTERN] + manopola mostra il valore corrente senza cambiarlo.', '[PATTERN] + knob shows the current value without changing it.'),
    steps: [
      { text: t('Tenendo premuto [PATTERN], toccate una manopola.', 'Operate a knob while holding down the [PATTERN] button.'), hold: ['PATTERN'], turn: ['START'], display: '0.000',
        result: t('Il display mostra il valore corrente della manopola.', 'The display shows the current value of the knob.') },
    ],
  },

  // ======================================================================
  // Granular sampler
  // ======================================================================
  {
    id: 'usa-granulare', chapter: 'granular', manual: '121803531122845323',
    title: t('Usare il campionatore granulare', 'Using the granular sampler'),
    summary: t('[PATTERN] + [GRANULAR] + sample pad sceglie il materiale.', '[PATTERN] + [GRANULAR] + sample pad selects the source material.'),
    steps: [
      { text: t('Tenendo premuti [PATTERN] e il pad [GRANULAR], premete il sample pad da usare come materiale.', 'While holding down [PATTERN] and the [GRANULAR] pad, press the sample pad to use as the source material.'), hold: ['PATTERN', 'GRANULAR'], press: ['PAD2'],
        result: t('Il sample del pad viene assegnato al pad [GRANULAR].', 'The pad’s sample is assigned to the [GRANULAR] pad.') },
      { text: t('Premete il pad [GRANULAR].', 'Press the [GRANULAR] pad.'), press: ['GRANULAR'], lit: { GRANULAR: 'on' }, result: t('Suona il campionatore granulare.', 'The granular sampler plays.'),
        note: t('Con [KYBD] potete suonarlo anche in scala.', 'With [KYBD] you can also play it at different pitches.') },
    ],
  },
  {
    id: 'granelli', chapter: 'granular', manual: '124689675124716299',
    title: t('Controllare i granelli', 'Controlling the grains'),
    summary: t('[SHIFT] + [G] (VOICE) con il pad [GRANULAR] selezionato.', '[SHIFT] + [G] (VOICE) with the [GRANULAR] pad selected.'),
    steps: [
      { text: t('Selezionate il pad [GRANULAR] (con il sample già assegnato).', 'Select the [GRANULAR] pad (with its sample already assigned).'), press: ['GRANULAR'], lit: { GRANULAR: 'on' } },
      { text: shiftPress('[G] (VOICE)', 'the [G] (VOICE) button'), hold: ['SHIFT'], press: ['K_G'], display: 'SMPL' },
      selectParam('GrnS'),
      setValue('4.0'),
      { text: t('Manopole: [CTRL1] Spread, [CTRL2] Grains, [CTRL3] Grain Shape.', 'Knobs: [CTRL1] Spread, [CTRL2] Grains, [CTRL3] Grain Shape.'), turn: ['CTRL1', 'CTRL2', 'CTRL3'] },
      exitTwice(),
    ],
  },
  {
    id: 'granulare-manopole', chapter: 'granular', manual: '143079947144241035',
    title: t('Manopole con il pad [GRANULAR]', 'Knobs with the [GRANULAR] pad'),
    summary: t('Schermata iniziale: PITCH = Coarse Tune, START = Head Position, END = Grain Size, LEVEL = Level.', 'Top screen: PITCH = Coarse Tune, START = Head Position, END = Grain Size, LEVEL = Level.'),
    steps: [
      { text: t('Selezionate il pad [GRANULAR].', 'Select the [GRANULAR] pad.'), press: ['GRANULAR'], lit: { GRANULAR: 'on' } },
      { text: t('[PITCH] Coarse Tune, [START] Head Position, [END] Grain Size, [LEVEL] Level.', '[PITCH] Coarse Tune, [START] Head Position, [END] Grain Size, [LEVEL] Level.'), turn: ['PITCH', 'START', 'END', 'LEVEL'] },
    ],
  },
  {
    id: 'reload-granular', chapter: 'granular', manual: '127975051128907915',
    title: t('Ripristinare il pad [GRANULAR]', 'Restoring the [GRANULAR] pad settings'),
    summary: t('Riporta il granulare all’ultimo stato salvato (Reload Granular).', 'Returns the granular pad to its last saved state (Reload Granular).'),
    steps: [menu(), selectValue('rL.Gr', 'Reload Granular Pad'), enter(t('Le impostazioni del pad [GRANULAR] tornano all’ultimo stato salvato.', 'The [GRANULAR] pad settings return to their last saved state.'), '128.0')],
  },

  // ======================================================================
  // Playing patterns
  // ======================================================================
  {
    id: 'play-pattern', chapter: 'pattern', manual: '120707979120821259',
    title: t('Riprodurre un pattern', 'Playing a pattern'),
    summary: t('[▶] avvia e arresta il pattern corrente.', '[▶] starts and stops the current pattern.'),
    steps: [
      { text: t('Premete [▶].', 'Press the [▶] button.'), press: ['PLAY'], lit: { PLAY: 'on' }, result: t('Il pattern selezionato suona.', 'The selected pattern plays.') },
      { text: t('Premete di nuovo [▶] per arrestare.', 'Press the [▶] button again to stop.'), press: ['PLAY'], lit: { PLAY: 'off' } },
    ],
  },
  {
    id: 'tempo', chapter: 'pattern', manual: '104308107114049931',
    title: t('Impostare il tempo', 'Setting the tempo'),
    summary: t('40.0–300.0 BPM. Con [SHIFT] in passi di 0,1.', '40.0–300.0 BPM. With [SHIFT] in steps of 0.1.'),
    steps: [
      { text: t('Ruotate [TEMPO/VALUE] per impostare il tempo.', 'Turn the [TEMPO/VALUE] knob to set the tempo.'), turn: ['TEMPO'], display: '120.0' },
      { text: t('Tenendo premuto [SHIFT], ruotate [TEMPO/VALUE] per la regolazione fine (0,1).', 'Turn the [TEMPO/VALUE] knob while holding down [SHIFT] for fine adjustment (0.1).'), hold: ['SHIFT'], turn: ['TEMPO'], display: '120.5' },
    ],
  },
  {
    id: 'seleziona-pattern', chapter: 'pattern', manual: '112346123114022795',
    title: t('Selezionare un pattern', 'Selecting a pattern'),
    summary: t('4 banchi × 16 pattern. [PATTERN] + i 4 tasti di sinistra = banco; tasti step = numero.', '4 banks × 16 patterns. [PATTERN] + the 4 leftmost buttons = bank; step buttons = number.'),
    initialDisplay: '1-01',
    steps: [
      { text: t('Premete [PATTERN].', 'Press the [PATTERN] button.'), press: ['PATTERN'], lit: { PATTERN: 'on', K_C: 'on' }, result: t('Modo di selezione del pattern.', 'Pattern select mode.') },
      { text: t('Tenendo premuto [PATTERN], premete uno dei 4 tasti step di sinistra per il banco (qui banco 2).', 'While holding down [PATTERN], press one of the 4 leftmost step buttons to select the bank (here bank 2).'),
        hold: ['PATTERN'], press: ['K_CS'], labels: { K_CS: t('C# (banco 2)', 'C# (bank 2)') }, display: '2-01', lit: { K_C: 'off' } },
      { text: t('Lasciate [PATTERN] e premete un tasto step per il numero del pattern (qui 5).', 'Release [PATTERN] and press a step button to select the pattern number (here 5).'),
        press: ['K_E'], labels: { K_E: t('E (pattern 5)', 'E (pattern 5)') }, display: '2-05', lit: { K_E: 'on' },
        result: t('Acceso = pattern in riproduzione; lampeggiante = prossimo pattern.', 'Lit = pattern playing; blinking = next pattern.') },
      { text: t('Premete [PATTERN] per uscire.', 'Press the [PATTERN] button to exit.'), press: ['PATTERN'], lit: { PATTERN: 'off', K_E: 'off' }, display: '128.0' },
    ],
  },
  {
    id: 'silenzia-pad', chapter: 'pattern', manual: '121626891122846219',
    title: t('Silenziare un pad o un banco', 'Muting a sample pad or bank'),
    summary: t('[SHIFT] + pad silenzia il pad; [SHIFT] + tasto banco silenzia il banco.', '[SHIFT] + pad mutes the pad; [SHIFT] + bank button mutes the bank.'),
    steps: [
      { text: t('Tenendo premuto [SHIFT], premete il sample pad (o [GRANULAR]).', 'Press the sample pad (or [GRANULAR]) while holding down [SHIFT].'), hold: ['SHIFT'], press: ['PAD3'], result: t('Il pad viene silenziato.', 'The pad is muted.') },
      { text: t('Ripetete [SHIFT] + pad per annullare il silenziamento.', 'Repeat [SHIFT] + pad to unmute it.'), hold: ['SHIFT'], press: ['PAD3'] },
      { text: t('[SHIFT] + [A/E]–[D/H] silenzia tutti i pad di un banco.', '[SHIFT] + [A/E]–[D/H] mutes all pads in a bank.'), hold: ['SHIFT'], press: ['BANK_A'] },
    ],
  },
  {
    id: 'step-loop', chapter: 'pattern', manual: '138888203138886411',
    title: t('Step loop', 'Step loop'),
    summary: t('Ripetete in loop uno o più step durante la riproduzione.', 'Loop one or more steps during playback.'),
    steps: [
      { text: t('Premete [▶] per avviare la riproduzione.', 'Press the [▶] button to start playback.'), press: ['PLAY'], lit: { PLAY: 'on' } },
      { text: t('Tenendo premuto [SHIFT], premete [PATTERN] (STEP LOOP).', 'Press the [PATTERN] (STEP LOOP) button while holding down [SHIFT].'), hold: ['SHIFT'], press: ['PATTERN'], lit: { PATTERN: 'blink' },
        result: t('[PATTERN] lampeggia: modo step loop.', '[PATTERN] blinks: step loop mode.') },
      { text: t('Tenete premuti i tasti step da ripetere.', 'Hold down the step buttons you want to repeat.'), hold: ['K_E', 'K_F'], result: t('Gli step selezionati suonano ripetutamente.', 'The selected steps play repeatedly.') },
      { text: t('Premete [PATTERN] per uscire.', 'Press the [PATTERN] button to exit.'), press: ['PATTERN'], lit: { PATTERN: 'off' } },
    ],
  },
  {
    id: 'pattern-scale', chapter: 'pattern', manual: '119857419121342731',
    title: t('Pattern Scale (durata di uno step)', 'Pattern Scale (length of a step)'),
    summary: t('[PATTERN] + [TEMPO/VALUE]: 1/8, 1/16, 1/32 o terzine.', '[PATTERN] + [TEMPO/VALUE]: 1/8, 1/16, 1/32 or triplets.'),
    steps: [
      { text: t('Tenendo premuto [PATTERN], ruotate [TEMPO/VALUE].', 'Turn the [TEMPO/VALUE] knob while holding down [PATTERN].'), hold: ['PATTERN'], turn: ['TEMPO'], display: '1_16' },
    ],
  },
  {
    id: 'metronomo', chapter: 'pattern', manual: '121781515121936651',
    title: t('Metronomo (scorciatoia)', 'Metronome (shortcut)'),
    summary: t('[PATTERN] + [●] attiva/disattiva il metronomo.', '[PATTERN] + [●] turns the metronome on/off.'),
    steps: [
      { text: t('Tenendo premuto [PATTERN], premete [●].', 'Press the [●] button while holding down [PATTERN].'), hold: ['PATTERN'], press: ['REC'], display: 'M.PLY',
        result: t('Metronomo attivo durante registrazione e riproduzione.', 'The metronome sounds during recording and playback.') },
      { text: t('Ripetete per disattivarlo.', 'Repeat to turn it off.'), hold: ['PATTERN'], press: ['REC'], display: 'M.OFF' },
    ],
  },

  // ======================================================================
  // Real-time recording
  // ======================================================================
  {
    id: 'rec-realtime', chapter: 'rec', manual: '112171659114050955',
    title: t('Registrare in tempo reale', 'Recording in real time'),
    summary: t('[●] → [▶] → suonate i pad → [●].', '[●] → [▶] → play the pads → [●].'),
    steps: [
      { text: t('Premete [●].', 'Press the [●] button.'), press: ['REC'], lit: { REC: 'on' }, result: t('Standby di registrazione.', 'Recording standby.') },
      { text: t('Premete [▶].', 'Press the [▶] button.'), press: ['PLAY'], lit: { PLAY: 'on' }, result: t('La registrazione si avvia.', 'Recording starts.') },
      { text: t('Suonate i sample pad (o [GRANULAR]).', 'Play the sample pads (or [GRANULAR]).'), press: ['PAD1', 'PAD2', 'PAD1', 'PAD3'],
        result: t('Note e temporizzazione vengono registrate nel pattern.', 'The notes and their timing are recorded into the pattern.') },
      { text: t('Premete [●] per terminare la registrazione.', 'Press the [●] button to stop recording.'), press: ['REC'], lit: { REC: 'off' } },
    ],
  },
  {
    id: 'quantize', chapter: 'rec', manual: '121625483121935883',
    title: t('Quantizzazione in registrazione', 'Quantize while recording'),
    summary: t('[SHIFT] + [●] (QUANTIZE).', '[SHIFT] + [●] (QUANTIZE).'),
    steps: [
      { text: shiftPress('[●] (QUANTIZE)', 'the [●] (QUANTIZE) button'), hold: ['SHIFT'], press: ['REC'],
        result: t('Cambia l’impostazione di quantizzazione per l’immissione in tempo reale.', 'Changes the quantize setting for real-time input.') },
    ],
  },
  {
    id: 'play-quantize-pad', chapter: 'rec', manual: '121904267121939723',
    title: t('Play Quantize per un pad', 'Play Quantize for a pad'),
    summary: t('Pad + [●] attiva/disattiva la quantizzazione in riproduzione di quel pad.', 'Pad + [●] turns playback quantize on/off for that pad.'),
    steps: [
      { text: t('Tenendo premuto il sample pad, premete [●].', 'Press the [●] button while holding down the sample pad.'), hold: ['PAD1'], press: ['REC'], result: t('Cambia Play Quantize per quel pad.', 'Toggles Play Quantize for that pad.') },
    ],
  },
  {
    id: 'rec-motion', chapter: 'rec', manual: '119046795122846987',
    title: t('Registrare i movimenti delle manopole', 'Recording knob movements (motion)'),
    summary: t('Durante la registrazione, muovete [PITCH], [START], [END], [LEVEL].', 'While recording, turn [PITCH], [START], [END], [LEVEL].'),
    steps: [
      { text: t('Premete [●].', 'Press the [●] button.'), press: ['REC'], lit: { REC: 'on' } },
      { text: t('Premete [▶] per avviare la registrazione.', 'Press the [▶] button to start recording.'), press: ['PLAY'], lit: { PLAY: 'on' } },
      { text: t('Muovete le manopole [PITCH], [START], [END] o [LEVEL].', 'Turn the [PITCH], [START], [END] or [LEVEL] knobs.'), turn: ['PITCH', 'END'], result: t('I movimenti (motion) vengono registrati.', 'The knob movements (motion) are recorded.') },
      { text: t('Premete [●] per terminare.', 'Press the [●] button to stop.'), press: ['REC'], lit: { REC: 'off' } },
    ],
  },
  {
    id: 'clear-motion', chapter: 'rec', manual: '119048459122847499',
    title: t('Cancellare i movimenti delle manopole', 'Clearing recorded knob movements'),
    summary: t('[SHIFT] + [OCT-] (MOTION), poi ENTER.', '[SHIFT] + [OCT-] (MOTION), then ENTER.'),
    steps: [
      { text: shiftPress('[OCT-] (MOTION)', 'the [OCT-] (MOTION) button'), hold: ['SHIFT'], press: ['OCT_DN'], display: 'CLr.M', displayBlink: true },
      { text: t('Premete [C#] (ENTER). Per annullare premete invece [C] (EXIT).', 'Press the [C#] (ENTER) button. To cancel, press [C] (EXIT) instead.'), press: [ENTER], display: '128.0',
        result: t('Tutti i movimenti delle manopole nel pattern vengono cancellati.', 'All knob movements in the pattern are cleared.') },
    ],
  },

  // ======================================================================
  // Step input
  // ======================================================================
  {
    id: 'step-input', chapter: 'stepinput', manual: '112172811114051723',
    title: t('Immettere le note con i tasti step', 'Entering notes with the step buttons'),
    summary: t('Scegliete il pad e accendete i tasti degli step in cui deve suonare.', 'Choose the pad and light up the steps where it should play.'),
    steps: [
      { text: t('Premete un sample pad (o [GRANULAR]).', 'Press a sample pad (or [GRANULAR]).'), press: ['PAD1'], lit: { PAD1: 'on' },
        note: t('[PATTERN] + pad seleziona il pad senza suonarlo.', '[PATTERN] + pad selects the pad without playing it.') },
      { text: t('Premete i tasti step in cui il pad deve suonare.', 'Press the step buttons where the pad should play.'), press: ['K_C', 'K_E', 'K_GS', 'K_C2'], lit: { K_C: 'on', K_E: 'on', K_GS: 'on', K_C2: 'on' },
        result: t('I tasti si accendono: note immesse.', 'The buttons light up: the notes are entered.') },
      { text: t('Premete un tasto acceso per cancellare quella nota.', 'Press a lit button to delete that note.'), press: ['K_GS'], lit: { K_GS: 'off' } },
    ],
  },
  {
    id: 'pagine', chapter: 'stepinput', manual: '112173963114052491',
    title: t('Cambiare pagina degli step', 'Switching step pages'),
    summary: t('64 step = 4 pagine da 16. [SHIFT] + [E] / [F].', '64 steps = 4 pages of 16. [SHIFT] + [E] / [F].'),
    steps: [
      { text: shiftPress('[F] (PAGE ►)', 'the [F] (PAGE ►) button'), hold: ['SHIFT'], press: ['K_F'], display: '_o__', result: t('Pagina 2: step 17–32.', 'Page 2: steps 17–32.') },
      { text: shiftPress('[E] (◄ PAGE)', 'the [E] (◄ PAGE) button'), hold: ['SHIFT'], press: ['K_E'], display: 'o___', result: t('Pagina 1: step 1–16.', 'Page 1: steps 1–16.') },
    ],
  },
  {
    id: 'legatura', chapter: 'stepinput', manual: '112297355114054027',
    title: t('Immettere una legatura', 'Entering a tie'),
    summary: t('Tasto step + [KYBD] allunga la nota fino allo step successivo.', 'Step button + [KYBD] extends the note into the next step.'),
    steps: [
      { text: t('Avviate lo step input selezionando un pad.', 'Start step input by selecting a pad.'), press: ['PAD1'], lit: { PAD1: 'on', K_C: 'on' } },
      { text: t('Tenendo premuto il tasto step da allungare, premete [KYBD].', 'Press the [KYBD] button while holding down the step button whose note you want to lengthen.'),
        hold: ['K_C'], press: ['KYBD'], labels: { K_C: t('C (step 1)', 'C (step 1)') }, lit: { K_CS: 'on' }, result: t('La nota si estende allo step successivo.', 'The note extends into the next step.') },
    ],
  },
  {
    id: 'note-step', chapter: 'stepinput', manual: '112348555114054795',
    title: t('Immettere note (scala) per ogni step', 'Entering notes (pitches) for each step'),
    summary: t('[●] → scegliete lo step → [KYBD] → tasti della tastiera.', '[●] → choose the step → [KYBD] → keyboard buttons.'),
    steps: [
      { text: t('Controllate che [KYBD] sia spento (se acceso, premetelo).', 'Make sure [KYBD] is unlit (if it is lit, press it).') },
      editStep(),
      pickStep(t('da modificare', 'to edit')),
      { text: t('Premete [KYBD].', 'Press the [KYBD] button.'), press: ['KYBD'], lit: { KYBD: 'on' }, result: t('I tasti step funzionano come tastiera.', 'The step buttons work as a keyboard.') },
      { text: t('Premete un tasto della tastiera per inserire la nota (di nuovo per toglierla).', 'Press a keyboard button to enter the note (press it again to remove it).'), press: ['K_E'], lit: { K_E: 'on' } },
    ],
  },
  {
    id: 'motion-step', chapter: 'stepinput', manual: '134297867134345611',
    title: t('Registrare una manopola in uno step', 'Recording a knob setting into a step'),
    summary: t('Tasto step + manopola [PITCH]–[LEVEL].', 'Step button + [PITCH]–[LEVEL] knob.'),
    steps: [
      { text: t('Avviate lo step input selezionando un pad.', 'Start step input by selecting a pad.'), press: ['PAD1'], lit: { PAD1: 'on' } },
      { text: t('Tenendo premuto il tasto step, ruotate una manopola ([PITCH]–[LEVEL]).', 'Turn a knob ([PITCH]–[LEVEL]) while holding down the step button.'), hold: ['K_E'], turn: ['PITCH'],
        result: t('Il valore viene registrato nello step.', 'The value is recorded into the step.'), note: t('Non si possono registrare [CTRL1]–[CTRL3].', '[CTRL1]–[CTRL3] can’t be recorded.') },
    ],
  },
  {
    id: 'clear-motion-step', chapter: 'stepinput', manual: '134305547134454027',
    title: t('Cancellare il motion di uno step', 'Clearing the motion of a step'),
    summary: t('[●] → step → [SHIFT] + [OCT-] → ENTER.', '[●] → step → [SHIFT] + [OCT-] → ENTER.'),
    steps: [
      editStep(),
      pickStep(t('con i dati motion', 'that has the motion data')),
      { text: shiftPress('[OCT-] (MOTION)', 'the [OCT-] (MOTION) button'), hold: ['SHIFT'], press: ['OCT_DN'], display: 'CLr.M', displayBlink: true },
      { text: t('Premete [C#] (ENTER) (oppure [C] EXIT per annullare).', 'Press the [C#] (ENTER) button (or [C] EXIT to cancel).'), press: [ENTER], display: 'St. 5', result: t('I movimenti registrati nello step vengono cancellati.', 'The motion recorded in the step is cleared.') },
    ],
  },
  {
    id: 'copia-step', chapter: 'stepinput', manual: '135834507136101899',
    title: t('Copiare uno step', 'Copying a step'),
    summary: t('[KYBD] + [OCT+] → “COPY”.', '[KYBD] + [OCT+] → “COPY”.'),
    steps: [
      editStep(),
      pickStep(t('da copiare', 'to copy')),
      kybdOct(),
      selectValue('COPY'),
      enter(t('Lo step viene copiato nella memoria temporanea.', 'The step is copied to temporary memory.'), 'donE'),
    ],
  },
  {
    id: 'incolla-step', chapter: 'stepinput', manual: '135860363136102411',
    title: t('Incollare uno step', 'Pasting a step'),
    summary: t('[KYBD] + [OCT+] → “PStE”.', '[KYBD] + [OCT+] → “PStE”.'),
    steps: [
      editStep(),
      pickStep(t('di destinazione', 'to paste into')),
      kybdOct(),
      selectValue('PStE', 'paste'),
      enter(t('Lo step copiato sovrascrive quello selezionato.', 'The copied step overwrites the selected step.'), 'donE'),
    ],
  },
  {
    id: 'inserisci-step', chapter: 'stepinput', manual: '135873803136102923',
    title: t('Inserire uno step vuoto', 'Inserting an empty step'),
    summary: t('[KYBD] + [OCT+] → “Insr”.', '[KYBD] + [OCT+] → “Insr”.'),
    steps: [
      editStep(),
      pickStep(t('dove inserire', 'where you want to insert')),
      kybdOct(),
      selectValue('Insr', 'insert'),
      enter(t('Viene inserito uno step vuoto nella posizione corrente.', 'An empty step is inserted at the current position.'), 'donE'),
    ],
  },
  {
    id: 'raddoppia-step', chapter: 'stepinput', manual: '135887627136103435',
    title: t('Raddoppiare gli step', 'Doubling the steps'),
    summary: t('[●] → [KYBD] + [OCT+] → “DUPL”.', '[●] → [KYBD] + [OCT+] → “DUPL”.'),
    steps: [
      editStep(),
      kybdOct(),
      selectValue('DUPL', 'duplicate'),
      enter(t('Tutti gli step vengono copiati dopo l’ultimo: la lunghezza raddoppia.', 'All steps are copied after the last step: the length doubles.'), 'donE'),
    ],
  },
  {
    id: 'modifica-note', chapter: 'stepinput', manual: '112175115114053259',
    title: t('Modificare le note di uno step', 'Editing the notes in a step'),
    summary: t('Tasto step + [GRANULAR] scorre i dati; tasto step + [TEMPO/VALUE] li modifica.', 'Step button + [GRANULAR] cycles through the data; step button + [TEMPO/VALUE] edits it.'),
    steps: [
      { text: t('Tenete premuto a lungo il tasto step da modificare.', 'Long-press the step button you want to edit.'), hold: ['K_E'], labels: { K_E: t('E (step 5)', 'E (step 5)') }, display: 'n. C4',
        result: t('Vengono mostrati i dati dello step.', 'The step’s data is shown.') },
      { text: t('Tenendo premuto il tasto step, premete [GRANULAR] per scegliere il dato.', 'While holding down the step button, press [GRANULAR] to choose the data to edit.'), hold: ['K_E'], press: ['GRANULAR', 'GRANULAR'], display: 'P.100',
        result: t('Ordine: note number → velocity → probability → gate time → micro-timing → sub step.', 'Order: note number → velocity → probability → gate time → micro-timing → sub step.') },
      { text: t('Tenendo premuto il tasto step, ruotate [TEMPO/VALUE] per il valore.', 'While holding down the step button, turn [TEMPO/VALUE] to edit the value.'), hold: ['K_E'], turn: ['TEMPO'], display: 'P. 50' },
    ],
  },
  {
    id: 'dinamica-step', chapter: 'stepinput', manual: '121802379121937419',
    title: t('Dinamica di uno step', 'Velocity of a step'),
    summary: t('Tasto step + pad: forte → medio → debole.', 'Step button + pad: strong → medium → weak.'),
    steps: [
      { text: t('Tenendo premuto un tasto step, premete il sample pad.', 'Press the sample pad while holding down a step button.'), hold: ['K_E'], press: ['PAD1'], display: 'StrG', result: t('Forte (100% di Key Velocity).', 'Strong (100% of Key Velocity).') },
      { text: t('Ripetete per passare a medio.', 'Repeat to switch to medium.'), hold: ['K_E'], press: ['PAD1'], display: 'MEdi', result: t('Medio (75%).', 'Medium (75%).') },
      { text: t('Ripetete per passare a debole.', 'Repeat to switch to weak.'), hold: ['K_E'], press: ['PAD1'], display: 'WEAK', result: t('Debole (50%).', 'Weak (50%).') },
    ],
  },
  {
    id: 'probabilita-master', chapter: 'stepinput', manual: '121867787121938187',
    title: t('Probabilità generale', 'Master probability'),
    summary: t('[KYBD] + [TEMPO/VALUE]: -100…100, aggiunta alle note con probabilità ≤ 90.', '[KYBD] + [TEMPO/VALUE]: -100…100, added to notes whose probability is ≤ 90.'),
    steps: [
      { text: t('Tenendo premuto [KYBD], ruotate [TEMPO/VALUE].', 'Turn the [TEMPO/VALUE] knob while holding down [KYBD].'), hold: ['KYBD'], turn: ['TEMPO'], display: '-20', note: t('Il valore non viene salvato.', 'This value is not saved.') },
    ],
  },

  // ======================================================================
  // Managing patterns
  // ======================================================================
  {
    id: 'shuffle', chapter: 'patmgmt', manual: '137515147138886923',
    title: t('Shuffle / swing', 'Shuffle / swing'),
    summary: t('[SHIFT] + [D] (SHUFFLE). Valori 10–16 = buon swing.', '[SHIFT] + [D] (SHUFFLE). Values of 10–16 give a good swing.'),
    steps: [
      selectPatternFirst(),
      { text: shiftPress('[D] (SHUFFLE)', 'the [D] (SHUFFLE) button'), hold: ['SHIFT'], press: ['K_D'], display: '0' },
      { text: t('Ruotate [TEMPO/VALUE] (da -90 a 90).', 'Turn the [TEMPO/VALUE] knob (-90 to 90).'), turn: ['TEMPO'], display: '12' },
      { text: pressExit(), press: [EXIT], display: '128.0' },
    ],
  },
  {
    id: 'lunghezza', chapter: 'patmgmt', manual: '137499147138887435',
    title: t('Lunghezza del pattern', 'Pattern length'),
    summary: t('[SHIFT] + [D#] (LAST): numero di step.', '[SHIFT] + [D#] (LAST): number of steps.'),
    steps: [
      selectPatternFirst(),
      { text: shiftPress('[D#] (LAST)', 'the [D#] (LAST) button'), hold: ['SHIFT'], press: ['K_DS'], display: '16' },
      { text: t('Ruotate [TEMPO/VALUE] per il numero di step.', 'Use the [TEMPO/VALUE] knob to set the number of steps.'), turn: ['TEMPO'], display: '32' },
      { text: pressExit(), press: [EXIT], display: '128.0' },
    ],
  },
  {
    id: 'copia-pattern', chapter: 'patmgmt', manual: '121624331122848267',
    title: t('Copiare un pattern', 'Copying a pattern'),
    summary: t('[SHIFT] + [▶] (COPY) → “Ptn” → destinazione.', '[SHIFT] + [▶] (COPY) → “Ptn” → destination.'),
    steps: [
      selectPatternFirst(),
      { text: shiftPress('[▶] (COPY)', 'the [▶] (COPY) button'), hold: ['SHIFT'], press: ['PLAY'] },
      selectValue('Ptn', 'pattern'),
      { text: pressEnter(), press: [ENTER] },
      { text: t('Ruotate [TEMPO/VALUE] per il pattern di destinazione.', 'Use the [TEMPO/VALUE] knob to select the copy-destination pattern.'), turn: ['TEMPO'], display: '1-05' },
      enter(t('Il pattern viene copiato.', 'The pattern is copied.'), '128.0'),
    ],
  },
  {
    id: 'raddoppia-pattern', chapter: 'patmgmt', manual: '134425995134455819',
    title: t('Raddoppiare un pattern', 'Doubling a pattern'),
    summary: t('[SHIFT] + [▶] (COPY) → “dUPL”.', '[SHIFT] + [▶] (COPY) → “dUPL”.'),
    steps: [
      selectPatternFirst(),
      { text: shiftPress('[▶] (COPY)', 'the [▶] (COPY) button'), hold: ['SHIFT'], press: ['PLAY'] },
      selectValue('dUPL', 'duplicate'),
      enter(t('Il pattern viene copiato in coda: la lunghezza raddoppia.', 'The pattern is copied onto its end: the length doubles.'), '128.0'),
    ],
  },
  {
    id: 'copia-sequenza', chapter: 'patmgmt', manual: '134402187134454539',
    title: t('Copiare la sequenza di un pad', 'Copying the sequence of a pad'),
    summary: t('Copiate la parte di un pad e incollatela su un altro pad o pattern.', 'Copy one pad’s part and paste it onto another pad or pattern.'),
    steps: [
      selectPatternFirst(),
      { text: t('Premete il pad di cui copiare la sequenza.', 'Press the pad whose sequence you want to copy.'), press: ['PAD1'], lit: { PAD1: 'on' } },
      { text: shiftPress('[▶] (COPY)', 'the [▶] (COPY) button'), hold: ['SHIFT'], press: ['PLAY'] },
      selectValue('PArt', 'part'),
      { text: pressEnter(), press: [ENTER], display: 'COPY', displayBlink: true, lit: { K_CS: 'blink' },
        result: t('La sequenza è nella memoria temporanea. ([SHIFT] + ENTER la cancella.)', 'The sequence is now in temporary memory. ([SHIFT] + ENTER clears it.)') },
      { text: t('(Solo se cambia il pattern) Premete [PATTERN] e scegliete il pattern di destinazione con [TEMPO/VALUE].', '(Only if the pattern changes) Press [PATTERN] and select the destination pattern with [TEMPO/VALUE].'),
        press: ['PATTERN'], turn: ['TEMPO'], pressFirst: true, display: '1-06' },
      { text: shiftPress('[▶] (COPY)', 'the [▶] (COPY) button'), hold: ['SHIFT'], press: ['PLAY'] },
      { text: t('Premete il pad su cui incollare.', 'Press the pad to paste onto.'), press: ['PAD2'], lit: { PAD1: 'off', PAD2: 'on' } },
      { text: pressEnter(), press: [ENTER], display: 'PStE', displayBlink: true, lit: { K_CS: 'off' },
        result: t('La sequenza viene incollata sul pad (sovrascrivendolo).', 'The sequence is pasted onto the pad (overwriting it).') },
    ],
  },
  {
    id: 'reload-pattern', chapter: 'patmgmt', manual: '127954699127986059',
    title: t('Ripristinare il pattern corrente', 'Restoring the current pattern'),
    summary: t('Reload Pattern: torna all’ultimo stato salvato.', 'Reload Pattern: returns to the last saved state.'),
    steps: [
      menu(),
      selectValue('rL.Pt', 'Reload Pattern'),
      enter(t('Il pattern torna all’ultimo stato salvato.', 'The pattern returns to its last saved state.'), '128.0'),
    ],
  },
  {
    id: 'reload-sequenza', chapter: 'patmgmt', manual: '128860427138887947',
    title: t('Ripristinare la sequenza del pattern', 'Restoring the pattern sequence'),
    summary: t('Reload Sequence: solo i dati della sequenza.', 'Reload Sequence: the sequence data only.'),
    steps: [
      menu(),
      selectValue('rL.Sq', 'Reload Sequence'),
      enter(t('La sequenza torna all’ultimo stato salvato.', 'The sequence returns to its last saved state.'), '128.0'),
    ],
  },

  // ======================================================================
  // Effects
  // ======================================================================
  {
    id: 'fx-diretti', chapter: 'fx', manual: '119195531119366283',
    title: t('Effetti diretti (LOOPER, PITCH, DELAY, FILTER, SCATTER)', 'Direct effects (LOOPER, PITCH, DELAY, FILTER, SCATTER)'),
    summary: t('Accendete l’effetto e controllatelo con [CTRL1]–[CTRL3].', 'Turn the effect on and control it with [CTRL1]–[CTRL3].'),
    steps: [
      { text: t('Premete un tasto effetto, ad esempio [LOOPER].', 'Press an effect button, for example [LOOPER].'), press: ['LOOPER'], lit: { LOOPER: 'on' } },
      { text: t('Ruotate [CTRL1]–[CTRL3] (LOOPER: LENGTH, SPEED, LOOP SW).', 'Turn [CTRL1]–[CTRL3] (LOOPER: LENGTH, SPEED, LOOP SW).'), turn: ['CTRL1', 'CTRL2', 'CTRL3'] },
      { text: t('Tenendo premuto [SHIFT], le manopole controllano i parametri secondari.', 'While you hold down [SHIFT], the knobs control the secondary parameters.'), hold: ['SHIFT'], turn: ['CTRL1'] },
      { text: t('Premete di nuovo il tasto per spegnere l’effetto.', 'Press the button again to turn the effect off.'), press: ['LOOPER'], lit: { LOOPER: 'off' } },
    ],
  },
  {
    id: 'mfx', chapter: 'fx', manual: '119049611119558795',
    title: t('Scegliere e usare un effetto MFX', 'Selecting and using an MFX effect'),
    summary: t('[MFX] + [TEMPO/VALUE] (o + tasto step) seleziona uno dei 15 effetti.', '[MFX] + [TEMPO/VALUE] (or + a step button) selects one of the 15 effects.'),
    steps: [
      { text: t('Tenendo premuto [MFX], ruotate [TEMPO/VALUE] per scegliere l’effetto (oppure premete un tasto step).', 'While holding down [MFX], turn [TEMPO/VALUE] to select the effect (or press a step button).'), hold: ['MFX'], turn: ['TEMPO'], display: 'iSo' },
      { text: t('Premete [MFX] per attivarlo.', 'Press the [MFX] button to turn it on.'), press: ['MFX'], lit: { MFX: 'on' } },
      { text: t('Ruotate [CTRL1]–[CTRL3] (Isolator: LOW, MID, HIGH).', 'Turn [CTRL1]–[CTRL3] (Isolator: LOW, MID, HIGH).'), turn: ['CTRL1', 'CTRL2', 'CTRL3'] },
      { text: t('[SHIFT] + [CTRL1]–[CTRL3] per i parametri secondari (se presenti).', '[SHIFT] + [CTRL1]–[CTRL3] for the secondary parameters (if any).'), hold: ['SHIFT'], turn: ['CTRL1'] },
    ],
  },
  {
    id: 'effect-grab', chapter: 'fx', manual: '120839563122848779',
    title: t('Effetto solo mentre premete (EFFECT GRAB)', 'Effect only while held (EFFECT GRAB)'),
    summary: t('[PATTERN] + tasto effetto: l’effetto è attivo solo finché lo tenete.', '[PATTERN] + effect button: the effect is on only while you hold it.'),
    steps: [
      { text: t('Tenendo premuto [PATTERN], tenete premuto un tasto effetto.', 'While holding down [PATTERN], hold down an effect button.'), hold: ['PATTERN', 'LOOPER'],
        result: t('L’effetto è attivo solo mentre tenete premuto il tasto.', 'The effect is applied only while you hold the button.') },
    ],
  },
  {
    id: 'bus', chapter: 'fx', manual: '127362315128917515',
    title: t('Scegliere il bus di uscita', 'Selecting the output bus'),
    summary: t('[MFX] + sorgente: A ↔ EFFECT. Aggiungete [DELAY]: B ↔ EFFECT.', '[MFX] + source: A ↔ EFFECT. Add [DELAY]: B ↔ EFFECT.'),
    steps: [
      { text: t('Tenendo premuto [MFX], premete un sample pad: bus A ↔ EFFECT.', 'While holding down [MFX], press a sample pad: bus A ↔ EFFECT.'), hold: ['MFX'], press: ['PAD1'] },
      { text: t('Tenendo premuti [MFX] e [DELAY], premete il pad: bus B ↔ EFFECT.', 'While holding down [MFX] and [DELAY], press the pad: bus B ↔ EFFECT.'), hold: ['MFX', 'FX_DELAY'], press: ['PAD1'] },
      { text: t('Al posto del pad: [LO-Fi] = ingresso esterno (MIX IN/mic), [GATE] = audio USB, [GRANULAR] = granulare.', 'Instead of the pad: [LO-Fi] = external input (MIX IN/mic), [GATE] = USB audio, [GRANULAR] = granular.'),
        hold: ['MFX'], press: ['LOFI', 'GATE'], note: t('Gli effetti non vengono applicati ai bus A e B.', 'Effects are not applied to buses A and B.') },
    ],
  },
  {
    id: 'volume-bus', chapter: 'fx', manual: '121625483121935883',
    title: t('Volume dei bus', 'Bus volume'),
    summary: t('[SHIFT] + [PITCH] / [START] / [END] = volume BUS A / B / EFFECT.', '[SHIFT] + [PITCH] / [START] / [END] = BUS A / B / EFFECT volume.'),
    steps: [
      { text: t('Tenendo premuto [SHIFT], ruotate [PITCH] (BUS A), [START] (BUS B), [END] (BUS EFFECT).', 'While holding down [SHIFT], turn [PITCH] (BUS A), [START] (BUS B), [END] (BUS EFFECT).'), hold: ['SHIFT'], turn: ['PITCH', 'START', 'END'] },
    ],
  },

  // ======================================================================
  // Saving and the MENU
  // ======================================================================
  {
    id: 'write', chapter: 'save', manual: '109295627114023819',
    title: t('Salvare (WRITE)', 'Saving (WRITE)'),
    summary: t('[SHIFT] + [TIE] (WRITE) → scegliete cosa salvare → ENTER.', '[SHIFT] + [TIE] (WRITE) → choose what to save → ENTER.'),
    steps: [
      { text: shiftPress('[TIE] (WRITE)', 'the [TIE] (WRITE) button'), hold: ['SHIFT'], press: ['TIE'] },
      { text: t('Ruotate [TEMPO/VALUE]: ALL, PAd, Pd.AL, Ptn, Pt.AL, EFCt.', 'Use the [TEMPO/VALUE] knob to choose: ALL, PAd, Pd.AL, Ptn, Pt.AL, EFCt.'), turn: ['TEMPO'], display: 'ALL' },
      enter(t('I dati vengono salvati. ([C] EXIT annulla.)', 'The data is saved. ([C] EXIT cancels.)'), '128.0'),
    ],
  },
  {
    id: 'menu', chapter: 'save', manual: '119857419121342731',
    title: t('Usare il MENU', 'Using the MENU'),
    summary: t('[SHIFT] + [OCT+] (MENU): volume, metronomo, MIDI, sync…', '[SHIFT] + [OCT+] (MENU): volume, metronome, MIDI, sync…'),
    steps: [
      menu(),
      selectParam('Mtro'),
      setValue('rEC'),
      { text: t('Premete [C] (EXIT) per tornare alla lista dei parametri.', 'Press the [C] (EXIT) button to return to the parameter list.'), press: [EXIT], display: 'Mtro' },
      { text: t('Premete di nuovo [C] (EXIT) per uscire.', 'Press the [C] (EXIT) button again to exit.'), press: [EXIT], display: '128.0' },
    ],
  },
  {
    id: 'aira-link', chapter: 'save', manual: '104364811123728523',
    title: t('AIRA Link OFF (prima di collegare un computer)', 'AIRA Link OFF (before connecting a computer)'),
    summary: t('MENU → A.Lnk → OFF, poi riaccendete.', 'MENU → A.Lnk → OFF, then restart.'),
    steps: [
      menu(),
      { text: t('Ruotate [TEMPO/VALUE] per selezionare “A.Lnk” e premete [C#] (ENTER).', 'Use the [TEMPO/VALUE] knob to select “A.Lnk”, and press the [C#] (ENTER) button.'), turn: ['TEMPO'], press: [ENTER], display: 'On' },
      { text: t('Ruotate [TEMPO/VALUE] per selezionare “OFF”.', 'Use the [TEMPO/VALUE] knob to select “OFF”.'), turn: ['TEMPO'], display: 'OFF' },
      exitTwice(),
      { text: t('Spegnete e riaccendete lo strumento.', 'Turn the unit off and then on again.'), power: true, display: '128.0' },
    ],
  },

  // ======================================================================
  // Computer, backup and reset
  // ======================================================================
  {
    id: 'solo-batteria', chapter: 'system', manual: '123557131123729803',
    title: t('Accendere in modo solo batteria', 'Starting up in battery-only mode'),
    summary: t('Tenete premuto [C] (EXIT) mentre accendete.', 'Hold down [C] (EXIT) while turning on the power.'),
    steps: [
      { text: t('Tenendo premuto [C] (EXIT), accendete il P-6.', 'While holding down the [C] (EXIT) button, turn on the P-6.'), hold: ['K_C'], power: true, display: '128.0',
        result: t('L’unità si accende senza prendere alimentazione dal dispositivo USB.', 'The unit starts up without drawing power from the USB device.') },
    ],
  },
  {
    id: 'backup-pattern', chapter: 'system', manual: '124089099124687115',
    title: t('Backup dei pattern sul computer', 'Backing up patterns to your computer'),
    summary: t('Accendete tenendo premuto [▶]: cartella BACKUP.', 'Turn on the power while holding [▶]: BACKUP folder.'),
    steps: [
      connectUsb(),
      { text: t('Tenendo premuto [▶], accendete l’unità.', 'While holding down the [▶] button, turn on the power.'), hold: ['PLAY'], power: true, display: '', lit: { K_C: 'on', K_CS: 'on', K_D: 'on', K_DS: 'on' },
        result: t('I tasti step mostrano l’avanzamento.', 'The step buttons show the progress.') },
      { text: t('Aprite il drive “P-6” e copiate i file P6_PTN*.PRM dalla cartella BACKUP.', 'Open the “P-6” drive and copy the P6_PTN*.PRM files from the BACKUP folder.') },
      { text: t('Espellete il drive “P-6” e spegnete l’unità.', 'Eject the “P-6” drive and turn off the power.'), power: true },
    ],
  },
  {
    id: 'restore-pattern', chapter: 'system', manual: '124478731124687627',
    title: t('Ripristinare i pattern', 'Restoring patterns'),
    summary: t('Accendete tenendo premuto [●]: cartella RESTORE, poi [KYBD].', 'Turn on the power while holding [●]: RESTORE folder, then [KYBD].'),
    steps: [
      connectUsb(),
      { text: t('Tenendo premuto [●], accendete l’unità.', 'While holding down the [●] button, turn on the power.'), hold: ['REC'], power: true, display: '' },
      { text: t('Copiate i file P6_PTN*.PRM nella cartella RESTORE del drive “P-6”, poi espellete il drive.', 'Copy the P6_PTN*.PRM files into the RESTORE folder of the “P-6” drive, then eject the drive.') },
      { text: t('Premete [KYBD].', 'Press the [KYBD] button.'), press: ['KYBD'], display: 'donE',
        result: t('I pattern vengono ripristinati (anche ~5 minuti). Poi spegnete l’unità.', 'The patterns are restored (this can take ~5 minutes). Then turn off the power.') },
    ],
  },
  {
    id: 'export-sample', chapter: 'system', manual: '124639499124688139',
    title: t('Esportare i sample', 'Exporting samples'),
    summary: t('Accendete tenendo premuti i tasti dei banchi da esportare.', 'Turn on the power while holding the buttons of the banks to export.'),
    steps: [
      connectUsb(),
      { text: t('Tenendo premuti i tasti dei banchi da esportare (qui A e B), accendete l’unità.', 'While holding down the buttons of the banks to export (here A and B), turn on the power.'), hold: ['BANK_A', 'BANK_B'], power: true, display: '',
        note: t('Per i banchi E–H tenete premuto anche [SAMPLING].', 'For banks E–H, also hold down [SAMPLING].') },
      { text: t('Copiate i file WAV e PRM dalla cartella EXPORT, espellete il drive e spegnete.', 'Copy the WAV and PRM files from the EXPORT folder, eject the drive and turn off the power.') },
    ],
  },
  {
    id: 'import-sample', chapter: 'system', manual: '124651019124688651',
    title: t('Importare i sample', 'Importing samples'),
    summary: t('Accendete tenendo premuto [SAMPLING]: cartelle IMPORT/PAD_1–PAD_6, poi [KYBD].', 'Turn on the power while holding [SAMPLING]: IMPORT/PAD_1–PAD_6 folders, then [KYBD].'),
    steps: [
      connectUsb(),
      { text: t('Tenendo premuto [SAMPLING], accendete l’unità.', 'While holding down the [SAMPLING] button, turn on the power.'), hold: ['SAMPLING'], power: true, display: '' },
      { text: t('Copiate i file audio nelle cartelle PAD_1–PAD_6 dentro IMPORT (max 96 kHz; 8/16/24/32 bit), poi espellete il drive.', 'Copy the audio files into the PAD_1–PAD_6 folders inside IMPORT (up to 96 kHz; 8/16/24/32 bit), then eject the drive.') },
      { text: t('Premete [KYBD].', 'Press the [KYBD] button.'), press: ['KYBD'], display: 'donE',
        result: t('I sample vengono importati. Quando appare “donE”, spegnete.', 'The samples are imported. When “donE” appears, turn off the power.') },
    ],
  },
  {
    id: 'factory-reset', chapter: 'system', manual: '104366347124689163',
    title: t('Ripristino di fabbrica', 'Restoring the factory settings (Factory Reset)'),
    summary: t('Accendete tenendo premuto [KYBD], poi premete [GRANULAR]. Cancella tutto!', 'Turn on the power while holding [KYBD], then press [GRANULAR]. Erases everything!'),
    steps: [
      { text: t('Tenendo premuto [KYBD], accendete l’unità.', 'While holding down the [KYBD] button, turn on the power.'), hold: ['KYBD'], power: true, display: 'FACt', lit: { GRANULAR: 'blink' },
        result: t('“FACt” appare e [GRANULAR] lampeggia. Per annullare, spegnete.', '“FACt” appears and [GRANULAR] blinks. To cancel, turn off the power.'),
        note: t('Attenzione: cancella tutti i sample e i pattern. Fate prima il backup.', 'Caution: this erases all samples and patterns. Back them up first.') },
      { text: t('Premete il pad [GRANULAR].', 'Press the [GRANULAR] pad.'), press: ['GRANULAR'], display: 'donE', lit: { GRANULAR: 'off' },
        result: t('Quando appare “donE”, spegnete e riaccendete.', 'When “donE” appears, turn the power off and on again.') },
    ],
  },
]

export const PROCEDURE_BY_ID: Record<string, Procedure> = Object.fromEntries(PROCEDURES.map((p) => [p.id, p]))

export const manualUrl = (id: string, lang: Lang) => `https://static.roland.com/manuals/p-6/${lang === 'it' ? 'it-IT' : 'en-US'}/${id}.html`

/** every control a procedure touches */
export const controlsOf = (p: Procedure): Set<string> => {
  const s = new Set<string>()
  for (const st of p.steps) for (const id of [...(st.hold ?? []), ...(st.press ?? []), ...(st.turn ?? [])]) s.add(id)
  return s
}
