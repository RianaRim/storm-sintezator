'use strict'
// Клавиши пианино: 11 белых и 7 чёрных, как на макете.
// Для кода берём event.code, а не символ: так клавиши работают
// и на русской раскладке.
Object.defineProperty(exports, '__esModule', { value: true })
exports.STEP_PITCH_POOL = exports.BLACK_KEYS = exports.WHITE_KEYS = void 0
exports.midiToLabel = midiToLabel
exports.n = n
exports.melody = melody
exports.chord = chord
exports.bassLine = bassLine
exports.WHITE_KEYS = [
  { code: 'KeyA', label: 'A', note: 'C4', midi: 60 },
  { code: 'KeyS', label: 'S', note: 'D4', midi: 62 },
  { code: 'KeyD', label: 'D', note: 'E4', midi: 64 },
  { code: 'KeyF', label: 'F', note: 'F4', midi: 65 },
  { code: 'KeyG', label: 'G', note: 'G4', midi: 67 },
  { code: 'KeyH', label: 'H', note: 'A4', midi: 69 },
  { code: 'KeyJ', label: 'J', note: 'B4', midi: 71 },
  { code: 'KeyK', label: 'K', note: 'C5', midi: 72 },
  { code: 'KeyL', label: 'L', note: 'D5', midi: 74 },
  { code: 'Semicolon', label: ';', note: 'E5', midi: 76 },
  { code: 'Quote', label: "'", note: 'F5', midi: 77 }
]
// after — после какой по счёту белой клавиши (с нуля) стоит чёрная
exports.BLACK_KEYS = [
  { code: 'KeyW', label: 'W', note: 'C#4', midi: 61, after: 0 },
  { code: 'KeyE', label: 'E', note: 'D#4', midi: 63, after: 1 },
  { code: 'KeyT', label: 'T', note: 'F#4', midi: 66, after: 3 },
  { code: 'KeyY', label: 'Y', note: 'G#4', midi: 68, after: 4 },
  { code: 'KeyU', label: 'U', note: 'A#4', midi: 70, after: 5 },
  { code: 'KeyO', label: 'O', note: 'C#5', midi: 73, after: 7 },
  { code: 'KeyP', label: 'P', note: 'D#5', midi: 75, after: 8 }
]
// Ноты (MIDI-номера), по которым «ходит» шаг секвенсора при клике на его название:
// клик — на полтона выше, Shift+клик — на полтона ниже
exports.STEP_PITCH_POOL = Array.from({ length: 37 }, (_, index) => 48 + index) // от C3 до C6 по полутонам
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
// 60 -> 'C4'
function midiToLabel(midi) {
  return NAMES[midi % 12] + (Math.floor(midi / 12) - 1)
}
// ---------- Запись мелодий словами ----------
// Чтобы композиции читались как ноты, а не как номера, есть четыре помощника.
const NOTE_INDEX = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
// 'D5' -> 74, 'C#4' -> 61, 'Bb3' -> 58
function n(name) {
  const match = /^([A-G])([#b]?)(-?\d)$/.exec(name)
  const shift = match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0
  return NOTE_INDEX[match[1]] + shift + (Number(match[3]) + 1) * 12
}
// Мелодия: 'D5 - F5 E5' -> шаги секвенсора. '-' значит «пауза» (шаг выключен).
function melody(text) {
  let previous = 60
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => {
      if (token === '-') return { midi: previous, on: false }
      previous = n(token)
      return { midi: previous, on: true }
    })
}
// Аккорд: 'D3 F3 A3 C#4' -> [50, 53, 57, 61]
function chord(text) {
  return text.split(/\s+/).filter(Boolean).map(n)
}
// Бас на один такт (8 шагов): 'D2 - - - A2 - F2 -' -> [38, null, null, null, 45, null, 41, null]
function bassLine(text) {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => (token === '-' ? null : n(token)))
}
