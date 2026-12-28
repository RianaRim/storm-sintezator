'use strict'
Object.defineProperty(exports, '__esModule', { value: true })
exports.startSequencer = startSequencer
exports.stopSequencer = stopSequencer
exports.resetSequencer = resetSequencer
const engine_js_1 = require('./engine.js')

let timer = null
let stepIndex = 0
let loops = 0

function resetSequencer() {
  stepIndex = 0
  loops = 0
}

function startSequencer(read, handlers) {
  stopSequencer()
  stepIndex = 0
  loops = 0

  function tick() {
    const { steps, bpm, song, layers } = read()
    const style = (song && song.style) || 'arcadia'
    const stepMs = (60 / bpm / 2) * 1000
    const stepSeconds = stepMs / 1000
    const bar = Math.floor(stepIndex / 8)
    const position = stepIndex % 8

    handlers.onStep(stepIndex)

    // 1. Ведущая мелодия
    const step = steps[stepIndex]
    if (step && step.on) {
      const id = 'seq-' + stepIndex + '-' + Date.now()
      const gate =
        style === 'twinpeaks'
          ? 0.92
          : style === 'darkroom'
            ? 0.88
            : style === 'arcadia'
              ? 0.78
              : 0.54
      ;(0, engine_js_1.noteOn)(step.midi, id, 0.36)
      setTimeout(() => (0, engine_js_1.noteOff)(id), stepMs * gate)
      handlers.onNote(step.midi, stepMs * gate)

      if (layers.voice) {
        ;(0, engine_js_1.choirNote)(
          step.midi,
          stepSeconds * (style === 'twinpeaks' ? 2.4 : 1.8)
        )
      }
      // В секретной теме AMBER в верхние ноты мелодии вплетается едва заметный шёпот-надлом Рэйчел
      if (
        style === 'darkroom' &&
        step.midi >= 74 &&
        position % 2 === 0 &&
        (stepIndex === 0 ||
          stepIndex === 11 ||
          stepIndex === 16 ||
          stepIndex === 27)
      ) {
        ;(0, engine_js_1.playScreamCue)('whisperHit', 0, stepSeconds)
      }
    }

    // 2. Басовая линия (свой тембр для каждой композиции)
    if (layers.bass && song && song.bass) {
      const bassMidi = song.bass[bar][position]
      if (bassMidi) {
        const bassDur =
          style === 'redroom'
            ? stepSeconds * 1.4
            : style === 'arcadia'
              ? stepSeconds * 2.2
              : stepSeconds * 3.4
        ;(0, engine_js_1.playBass)(bassMidi, bassDur, style)
      }
    }

    // 3. Деликатная атмосферная перкуссия темы (работает вместе со слоем BASS)
    if (layers.bass && song && song.perc) {
      const hit = song.perc[position]
      if (hit) {
        ;(0, engine_js_1.playPerc)(hit)
      }
    }

    // 4. Аккордовый пэд + перебор/арпеджио фактуры (работает вместе со слоем PAD)
    if (layers.pad && song && song.chords) {
      if (position === 0) {
        song.chords[bar].forEach((midi) =>
          (0, engine_js_1.playPad)(midi, stepSeconds * 8, style)
        )
      }
      if (song.arp && song.arp[bar]) {
        const arpMidi = song.arp[bar][position]
        if (arpMidi) {
          const pan = position % 2 === 0 ? -0.38 : 0.38
          ;(0, engine_js_1.playArp)(arpMidi, stepSeconds * 1.8, style, pan)
        }
      }
    }

    // 5. Автоматика пэдов ANOMALIES
    if (layers.auto && song && song.automation) {
      const events = song.automation.filter((event) => event.step === stepIndex)
      if (events.length > 0) handlers.onAutomation(events)
    }

    // 6. Глубокая интеграция криков и голоса Рэйчел Эмбер (для AMBER)
    if (song && song.screamCues) {
      song.screamCues.forEach((cue) => {
        if (cue.step !== stepIndex) return
        if (cue.every && loops % cue.every !== (cue.phase || 0)) return
        if (cue.kind === 'fullClimax') {
          const lead = stepSeconds * (32 - stepIndex)
          ;(0, engine_js_1.playScreamCue)('fullClimax', lead, stepSeconds)
          handlers.onScream(lead)
        } else {
          ;(0, engine_js_1.playScreamCue)(cue.kind, 0, stepSeconds)
          if (cue.quake) {
            handlers.onScream(0.05)
          }
        }
      })
    } else if (
      song &&
      song.scream &&
      stepIndex === song.scream.step &&
      loops % song.scream.every === song.scream.every - 1
    ) {
      const lead = stepSeconds * (32 - stepIndex)
      ;(0, engine_js_1.playScream)(lead)
      handlers.onScream(lead)
    }

    stepIndex = (stepIndex + 1) % 32
    if (stepIndex === 0) loops++
    timer = setTimeout(tick, stepMs)
  }

  tick()
}

function stopSequencer() {
  clearTimeout(timer)
  timer = null
  ;(0, engine_js_1.stopScreamVoices)()
}
