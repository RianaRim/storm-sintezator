'use strict'
Object.defineProperty(exports, '__esModule', { value: true })
exports.SECRET_DISK = exports.DISKS = void 0
const notes_js_1 = require('./notes.js')

// Четыре совершенно разных музыкальных мира (Life is Strange × Twin Peaks):
// 1. BOLT (arcadia, 94 BPM, F Major / D Dorian) — «Золотой час в Аркадия Бэй»:
//    тёплая инди-гитара, баритон-твэнг Fender Bass VI, светлая ностальгия Max & Chloe.
// 2. WHITE FOG (twinpeaks, 62 BPM, C#m -> Amaj7 -> F#m9 -> G#7) — «Сон Лоры в тумане»:
//    бархатный Rhodes, медленный нуарный контрабас, наплывающие струнные Бадаламенти, щётки и хор Джули Круз.
// 3. ISOBAR (redroom, 112 BPM, G Phrygian) — «Чёрный Вигвам / Перемотка времени»:
//    напряжённый драйв 112 BPM, пульсирующий дарк-джаз бас, щелчки пальцев Red Room, вибрафон и плывущий орган.
// 4. AMBER (darkroom, 68 BPM, A Harmonic Minor) — «Проявочная // Крики Рэйчел Эмбер»:
//    расстроенная шкатулка/пианино на кассете, вспышки камеры, сейсмический саб-пульс
//    и голос/крики Рэйчел из аудиодорожки, вплетённые прямо в каждый такт композиции.

exports.DISKS = [
  {
    id: 'storm',
    name: 'BOLT',
    vibe: 'STORM',
    outline: {
      file: '/disks/disk-1.svg',
      width: 891,
      height: 881,
      centerX: 447.4,
      centerY: 442.8
    },
    filled: {
      file: '/disks/disk-1-full.svg',
      width: 1010,
      height: 1020,
      centerX: 504.9,
      centerY: 510
    },
    preset: {
      voice1: 'triangle',
      voice2: 'sawtooth',
      interval: 12,
      detune: 6,
      cutoff: 4400,
      resonance: 2.2,
      fog: 0.14,
      delay: 0.34,
      attack: 0.008,
      decay: 0.34,
      sustain: 0.36,
      release: 0.62
    },
    chime: [65, 69, 72, 76],
    bpm: 94,
    steps: [
      (0, notes_js_1.melody)('A4 C5 E5 A5 G5 - E5 C5'),
      (0, notes_js_1.melody)('G4 B4 D5 G5 E5 - D5 C5'),
      (0, notes_js_1.melody)('F4 A4 C5 E5 D5 - C5 A4'),
      (0, notes_js_1.melody)('D5 F5 A5 G5 E5 - D5 C5')
    ].flat(),
    layers: { bass: true, pad: true, voice: false, auto: true },
    song: {
      style: 'arcadia',
      chords: [
        (0, notes_js_1.chord)('F3 A3 C4 E4'),
        (0, notes_js_1.chord)('E3 G3 B3 D4'),
        (0, notes_js_1.chord)('D3 F3 A3 C4'),
        (0, notes_js_1.chord)('Bb2 D3 F3 A3')
      ],
      bass: [
        (0, notes_js_1.bassLine)('F2 - - C2 F2 - G2 -'),
        (0, notes_js_1.bassLine)('E2 - - B1 E2 - G2 -'),
        (0, notes_js_1.bassLine)('D2 - - A1 D2 - E2 -'),
        (0, notes_js_1.bassLine)('Bb1 - - F2 C2 - G2 -')
      ],
      arp: [
        (0, notes_js_1.bassLine)('- C4 F4 A4 - E4 C4 A3'),
        (0, notes_js_1.bassLine)('- B3 E4 G4 - D4 B3 G3'),
        (0, notes_js_1.bassLine)('- A3 D4 F4 - C4 A3 F3'),
        (0, notes_js_1.bassLine)('- F3 Bb3 D4 - G3 C4 E4')
      ],
      perc: [
        'softKick',
        null,
        'indieRim',
        null,
        'softKick',
        null,
        'indieRim',
        null
      ],
      automation: [
        { step: 0, pad: 'split', x: 0.28, y: 0.25 },
        { step: 0, pad: 'tremolo', x: 0.18, y: 0.3 },
        { step: 0, pad: 'vacuum', x: 0, y: 0.5 },
        { step: 0, pad: 'shatter', x: 0, y: 0.5 },
        { step: 0, pad: 'static', x: 0, y: 0.5 },
        { step: 8, pad: 'split', x: 0.4, y: 0.32 },
        { step: 16, pad: 'tremolo', x: 0.34, y: 0.42 },
        { step: 24, pad: 'split', x: 0.52, y: 0.4 },
        { step: 28, pad: 'tremolo', x: 0.44, y: 0.55 }
      ]
    }
  },
  {
    id: 'rain',
    name: 'WHITE FOG',
    vibe: 'RAIN',
    outline: {
      file: '/disks/disk-2.svg',
      width: 869,
      height: 827,
      centerX: 433.2,
      centerY: 419.7
    },
    filled: {
      file: '/disks/disk-2-full.svg',
      width: 997,
      height: 960,
      centerX: 498.1,
      centerY: 479.9
    },
    preset: {
      voice1: 'sine',
      voice2: 'triangle',
      interval: 0,
      detune: 11,
      cutoff: 1680,
      resonance: 1.6,
      fog: 0.54,
      delay: 0.58,
      attack: 0.045,
      decay: 0.78,
      sustain: 0.68,
      release: 1.55
    },
    chime: [61, 64, 68, 73],
    bpm: 62,
    steps: [
      (0, notes_js_1.melody)('C#4 - G#4 - B4 - A4 G#4'),
      (0, notes_js_1.melody)('E5 - C#5 B4 A4 - G#4 E4'),
      (0, notes_js_1.melody)('F#4 - A4 C#5 E5 - D5 C#5'),
      (0, notes_js_1.melody)('B4 - C#5 D#5 C#5 - G#4 -')
    ].flat(),
    layers: { bass: true, pad: true, voice: true, auto: true },
    song: {
      style: 'twinpeaks',
      chords: [
        (0, notes_js_1.chord)('C#3 E3 G#3 B3'),
        (0, notes_js_1.chord)('A2 C#3 E3 G#3'),
        (0, notes_js_1.chord)('F#2 A2 C#3 E3'),
        (0, notes_js_1.chord)('G#2 C3 D#3 F#3')
      ],
      bass: [
        (0, notes_js_1.bassLine)('C#2 - - - G#1 - B1 -'),
        (0, notes_js_1.bassLine)('A1 - - - E2 - A2 -'),
        (0, notes_js_1.bassLine)('F#1 - - - C#2 - D2 -'),
        (0, notes_js_1.bassLine)('G#1 - - - D#2 - G#1 -')
      ],
      arp: [
        (0, notes_js_1.bassLine)('- - G#4 - - E4 - -'),
        (0, notes_js_1.bassLine)('- - E5 - - C#5 - -'),
        (0, notes_js_1.bassLine)('- - C#5 - - A4 - -'),
        (0, notes_js_1.bassLine)('- - D#5 - - C5 - -')
      ],
      perc: ['softKick', null, 'brush', null, null, null, 'brush', null],
      automation: [
        { step: 0, pad: 'split', x: 0.36, y: 0.16 },
        { step: 0, pad: 'voice', x: 0.22, y: 0.38 },
        { step: 0, pad: 'tremolo', x: 0.26, y: 0.22 },
        { step: 0, pad: 'vacuum', x: 0.14, y: 0.55 },
        { step: 0, pad: 'shatter', x: 0, y: 0.5 },
        { step: 0, pad: 'static', x: 0.08, y: 0.3 },
        { step: 8, pad: 'voice', x: 0.52, y: 0.45 },
        { step: 8, pad: 'vacuum', x: 0, y: 0.5 },
        { step: 16, pad: 'voice', x: 0.78, y: 0.52 },
        { step: 16, pad: 'split', x: 0.52, y: 0.18 },
        { step: 24, pad: 'voice', x: 0.35, y: 0.48 },
        { step: 24, pad: 'tremolo', x: 0.42, y: 0.28 },
        { step: 24, pad: 'vacuum', x: 0.26, y: 0.72 }
      ]
    }
  },
  {
    id: 'wind',
    name: 'ISOBAR',
    vibe: 'WIND',
    outline: {
      file: '/disks/disk-3.svg',
      width: 897,
      height: 941,
      centerX: 444.7,
      centerY: 476.2
    },
    filled: {
      file: '/disks/disk-3-full.svg',
      width: 1035,
      height: 1070,
      centerX: 517.1,
      centerY: 534.5
    },
    preset: {
      voice1: 'sawtooth',
      voice2: 'square',
      interval: 0,
      detune: -13,
      cutoff: 2750,
      resonance: 5.8,
      fog: 0.24,
      delay: 0.42,
      attack: 0.006,
      decay: 0.24,
      sustain: 0.32,
      release: 0.32
    },
    chime: [55, 58, 62, 68],
    bpm: 112,
    steps: [
      (0, notes_js_1.melody)('G4 Bb4 - D5 C5 Bb4 A4 -'),
      (0, notes_js_1.melody)('Ab4 - C5 Eb5 D5 - C5 Bb4'),
      (0, notes_js_1.melody)('G4 C5 Eb5 G5 F#5 - Eb5 D5'),
      (0, notes_js_1.melody)('F5 Eb5 D5 C5 Bb4 A4 F#4 -')
    ].flat(),
    layers: { bass: true, pad: true, voice: false, auto: true },
    song: {
      style: 'redroom',
      chords: [
        (0, notes_js_1.chord)('G2 Bb2 D3 A3'),
        (0, notes_js_1.chord)('Ab2 C3 Eb3 G3'),
        (0, notes_js_1.chord)('C3 Eb3 G3 D4'),
        (0, notes_js_1.chord)('D3 F#3 C4 Eb4')
      ],
      bass: [
        (0, notes_js_1.bassLine)('G1 - G2 - Bb1 - A1 G1'),
        (0, notes_js_1.bassLine)('Ab1 - Ab2 - C2 - Bb1 Ab1'),
        (0, notes_js_1.bassLine)('C2 - C3 - Eb2 - D2 C2'),
        (0, notes_js_1.bassLine)('D2 - A1 - F#1 - Ab1 A1')
      ],
      arp: [
        (0, notes_js_1.bassLine)('- D5 - - G5 - - D5'),
        (0, notes_js_1.bassLine)('- Eb5 - - G5 - - C5'),
        (0, notes_js_1.bassLine)('- G5 - - D5 - - Eb5'),
        (0, notes_js_1.bassLine)('- F#5 - - C5 - - Eb5')
      ],
      perc: [
        'softKick',
        'tick',
        'snap',
        'tick',
        'softKick',
        'tick',
        'snap',
        'tick'
      ],
      automation: [
        { step: 0, pad: 'static', x: 0.14, y: 0.65 },
        { step: 0, pad: 'tremolo', x: 0.36, y: 0.78 },
        { step: 0, pad: 'shatter', x: 0, y: 0.5 },
        { step: 0, pad: 'vacuum', x: 0, y: 0.5 },
        { step: 0, pad: 'split', x: 0.22, y: 0.65 },
        { step: 6, pad: 'shatter', x: 0.34, y: 0.62 },
        { step: 8, pad: 'shatter', x: 0, y: 0.5 },
        { step: 8, pad: 'vacuum', x: 0.38, y: 0.82 },
        { step: 14, pad: 'shatter', x: 0.42, y: 0.78 },
        { step: 16, pad: 'shatter', x: 0, y: 0.5 },
        { step: 16, pad: 'split', x: 0.58, y: 0.85 },
        { step: 16, pad: 'vacuum', x: 0.08, y: 0.5 },
        { step: 22, pad: 'static', x: 0.32, y: 0.35 },
        { step: 24, pad: 'tremolo', x: 0.66, y: 0.92 },
        { step: 28, pad: 'vacuum', x: 0.44, y: 0.88 },
        { step: 30, pad: 'shatter', x: 0.46, y: 0.86 }
      ]
    }
  }
]

// Секретная запись AMBER (Проявочная // Тревога, вспышки и призрачные крики Рэйчел Эмбер)
exports.SECRET_DISK = {
  id: 'amber',
  name: 'AMBER',
  preset: {
    voice1: 'triangle',
    voice2: 'sawtooth',
    interval: 12,
    detune: 13,
    cutoff: 1620,
    resonance: 3.4,
    fog: 0.76,
    delay: 0.68,
    attack: 0.015,
    decay: 0.78,
    sustain: 0.42,
    release: 1.85
  },
  chime: [57, 58, 63, 69],
  bpm: 74,
  steps: [
    (0, notes_js_1.melody)('A4 - Bb4 - E5 - Eb5 -'),
    (0, notes_js_1.melody)('F5 E5 - Bb4 A4 - G#4 -'),
    (0, notes_js_1.melody)('Eb5 - D5 C5 Bb4 - A4 G#4'),
    (0, notes_js_1.melody)('A4 Bb4 E5 F5 Eb5 - G#4 -')
  ].flat(),
  layers: { bass: true, pad: true, voice: true, auto: true },
  song: {
    style: 'darkroom',
    chords: [
      (0, notes_js_1.chord)('A2 Bb2 E3 G#3'),
      (0, notes_js_1.chord)('F2 A2 C3 Eb3'),
      (0, notes_js_1.chord)('Eb2 G2 Bb2 D3'),
      (0, notes_js_1.chord)('E2 G#2 Bb2 F3')
    ],
    bass: [
      (0, notes_js_1.bassLine)('A1 - - A1 Bb1 - - -'),
      (0, notes_js_1.bassLine)('F1 - - F1 Eb1 - - -'),
      (0, notes_js_1.bassLine)('Eb1 - - Bb1 A1 - G#1 -'),
      (0, notes_js_1.bassLine)('E1 - E1 - F1 - E1 -')
    ],
    arp: [
      (0, notes_js_1.bassLine)('- E5 - Bb4 - A5 - Eb5'),
      (0, notes_js_1.bassLine)('- F5 - Eb5 - C5 - A4'),
      (0, notes_js_1.bassLine)('- Bb5 - Eb5 - D5 - G#4'),
      (0, notes_js_1.bassLine)('- F5 - E5 - Bb4 - G#4')
    ],
    // Нервное двойное сердцебиение (lub-dub), писк заряда вспышки Polaroid и щелчок затвора
    perc: [
      'heartbeat',
      'heartbeat2',
      null,
      'flashCharge',
      'heartbeat',
      'heartbeat2',
      'shutter',
      null
    ],
    automation: [
      { step: 0, pad: 'vacuum', x: 0.34, y: 0.72 },
      { step: 0, pad: 'voice', x: 0.08, y: 0.65 },
      { step: 0, pad: 'split', x: 0.32, y: 0.45 },
      { step: 0, pad: 'static', x: 0.22, y: 0.35 },
      { step: 0, pad: 'tremolo', x: 0.35, y: 0.48 },
      { step: 0, pad: 'shatter', x: 0, y: 0.5 },
      { step: 8, pad: 'split', x: 0.62, y: 0.65 },
      { step: 8, pad: 'voice', x: 0.42, y: 0.78 },
      { step: 8, pad: 'vacuum', x: 0.14, y: 0.65 },
      { step: 14, pad: 'shatter', x: 0.36, y: 0.74 },
      { step: 16, pad: 'shatter', x: 0.12, y: 0.55 },
      { step: 16, pad: 'static', x: 0.38, y: 0.48 },
      { step: 16, pad: 'tremolo', x: 0.58, y: 0.72 },
      { step: 22, pad: 'shatter', x: 0.48, y: 0.85 },
      { step: 24, pad: 'vacuum', x: 0.62, y: 0.92 },
      { step: 24, pad: 'voice', x: 0.85, y: 0.88 },
      { step: 28, pad: 'shatter', x: 0, y: 0.5 },
      { step: 28, pad: 'static', x: 0.34, y: 0.62 }
    ],
    // Тревожная драматургия криков и шёпотов (без назойливого повтора одной фразы!)
    screamCues: [
      { step: 0, kind: 'memoryPhrase', every: 2, phase: 0 }, // редкое призрачное воспоминание (раз в 2 круга)
      { step: 2, kind: 'tensionSwell' }, // ползущий диссонанс тревоги
      { step: 8, kind: 'distantScream' }, // далёкий крик слева -> эхо справа
      { step: 14, kind: 'redRoomWhisper' }, // голос Рэйчел задом наперёд (Чёрный Вигвам)
      { step: 16, kind: 'agonyWail', quake: true }, // пронзительный двухголосый крик отчаяния
      { step: 26, kind: 'fullClimax' } // нарастание ужаса + сокрушительный крик на стыке
    ]
  }
}
