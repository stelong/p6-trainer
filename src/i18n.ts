import type { Lang, Txt } from './data/types'

export const t = (it: string, en: string): Txt => ({ it, en })

/** UI strings */
export const UI = {
  brandTitle: t('Trainer interattivo', 'Interactive trainer'),
  procedures: t('procedure', 'procedures'),
  completed: t('completate', 'completed'),
  searchPlaceholder: t('Cerca: copia, tempo, shift, campionare…', 'Search: copy, tempo, shift, sampling…'),
  clearSearch: t('Cancella ricerca', 'Clear search'),
  proceduresWith: t('Procedure con', 'Procedures using'),
  removeFilter: t('Rimuovi filtro', 'Remove filter'),
  noResults: t('Nessuna procedura trovata.', 'No procedures found.'),
  practiceDone: t('Esercizio completato', 'Practice completed'),

  legendHold: t('✋ tieni premuto', '✋ hold down'),
  legendPress: t('👆 premi', '👆 press'),
  legendTurn: t('⟳ ruota', '⟳ turn'),
  legendLed: t('● LED acceso', '● LED lit'),
  viewPersp: t('Prospettiva', 'Perspective'),
  viewTop: t('Dall’alto', 'Top view'),
  usedIn: t('Usato in', 'Used in'),
  clickToFilter: t('clicca per filtrare', 'click to filter'),

  welcomeTitle: t('Impara il P-6 passo dopo passo', 'Learn the P-6 step by step'),
  welcome1a: t('Scegli una procedura a sinistra: il P-6 ti mostra in sequenza quali tasti ', 'Pick a procedure on the left: the P-6 shows you, in order, which buttons to '),
  welcome1hold: t('tenere premuti', 'hold down'),
  welcome1b: t(', quali ', ', which to '),
  welcome1press: t('premere', 'press'),
  welcome1c: t(' e quali manopole ', ' and which knobs to '),
  welcome1turn: t('ruotare', 'turn'),
  welcome2a: t('Passa il mouse su un controllo per sapere a cosa serve; cliccalo per vedere tutte le procedure che lo usano. Con ', 'Hover a control to see what it does; click it to list every procedure that uses it. With '),
  welcome2b: t(' sei tu a eseguire la sequenza cliccando sul dispositivo.', ' you perform the sequence yourself by clicking on the device.'),
  shortcuts: t('Scorciatoie:', 'Shortcuts:'),
  space: t('Spazio', 'Space'),
  playPause: t('play/pausa', 'play/pause'),
  stepWord: t('passo', 'step'),
  replay: t('ripeti', 'replay'),

  watch: t('👀 Guarda', '👀 Watch'),
  tryIt: t('🎯 Prova tu', '🎯 Try it'),
  tryItPlain: t('Prova tu', 'Try it'),
  manual: t('Manuale ↗', 'Manual ↗'),
  step: t('Passo', 'Step'),
  of: t('di', 'of'),
  examMode: t('modalità esame (nascondi le istruzioni)', 'exam mode (hide the instructions)'),
  examStep: t('esegui l’operazione successiva.', 'perform the next operation.'),
  noControls: t('Nessun controllo da usare in questo passo', 'No controls to use in this step'),
  power: t('Accensione', 'Power on'),
  prevStep: t('Passo precedente (←)', 'Previous step (←)'),
  nextStep: t('Passo successivo (→)', 'Next step (→)'),
  playPauseTip: t('Play/pausa (Spazio)', 'Play/pause (Space)'),
  replayTip: t('Ripeti il passo (R)', 'Replay the step (R)'),
  loopAll: t('ripeti tutto', 'loop all'),
  display: t('Display', 'Display'),
  powerBtn: t('⏻ Accendi', '⏻ Power on'),
  doneNext: t('Fatto, avanti →', 'Done, next →'),
  hint: t('💡 Suggerimento', '💡 Hint'),
  restart: t('↺ Ricomincia', '↺ Restart'),
  practiceIdle: t('Clicca sui controlli del P-6 nell’ordine giusto (clic su una manopola = ruotarla).', 'Click the P-6 controls in the right order (clicking a knob = turning it).'),
  mistakes: t('errori', 'mistakes'),
  hints: t('aiuti', 'hints'),
  finished: t('🎉 Procedura completata! Errori:', '🎉 Procedure completed! Mistakes:'),
  finishedHints: t('aiuti:', 'hints:'),
  redo: t('Rifai', 'Do it again'),
  rewatch: t('Rivedi l’animazione', 'Watch the animation again'),

  // practice feedback
  correct: t('Giusto!', 'Correct!'),
  holding: t('Tieni premuto', 'Holding'),
  holdFirst: t('Prima tieni premuto:', 'First hold down:'),
  powerNow: t('Ora accendi l’unità (pulsante ⏻ qui sotto).', 'Now switch the unit on (⏻ button below).'),
  notThis: t('Non è', 'It’s not'),
  tryAgain: t('Riprova!', 'Try again!'),
  turned: t('ruotata', 'turned'),
  pressed: t('premuto', 'pressed'),
  holdBeforePower: t('Prima di accendere tieni premuto:', 'Before switching on, hold down:'),
  noPowerNeeded: t('Non serve accendere adesso.', 'No need to switch on now.'),
  powerHint: t('Accendi l’unità con il pulsante ⏻.', 'Switch the unit on with the ⏻ button.'),
  powerChip: t('⏻ accensione', '⏻ power on'),
  language: t('Lingua', 'Language'),
  disclaimer: t(
    'Progetto amatoriale non ufficiale, a scopo educativo. Non affiliato a Roland Corporation. Roland e P-6 sono marchi di Roland Corporation.',
    'Unofficial fan project for educational use. Not affiliated with Roland Corporation. Roland and P-6 are trademarks of Roland Corporation.',
  ),
}

export type UIKey = keyof typeof UI

export const tr = (lang: Lang, x: Txt | UIKey) => (typeof x === 'string' ? UI[x][lang] : x[lang])

