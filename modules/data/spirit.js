'use strict'
// Дух-лань (Рэйчел Эмбер). 20 спрайтов лежат в public/deer (16 синих + 4 дымно-пепельных для AMBER).
// width — относительная ширина (в Spirit.jsx умножается на 64 -> rem),
// y — смещение вниз в rem для точного выравнивания линии копыт опорных поз по грани панели.
Object.defineProperty(exports, '__esModule', { value: true })
exports.MOODS = exports.POSES = void 0
exports.moodFor = moodFor
exports.POSES = {
  stand: { width: 0.359, y: 0.2 }, // 704x698 (grounded, blue)
  walk_contact: { width: 0.357, y: 0.19 }, // 704x691 (grounded, blue)
  walk: { width: 0.36, y: 0.2 }, // 704x691 (grounded, blue)
  walk_pass: { width: 0.347, y: 0.19 }, // 685x695 (grounded, blue)
  walk2: { width: 0.34, y: 0.16 }, // 695x740 (grounded, blue)
  look: { width: 0.387, y: 0.2 }, // 737x612 (grounded, blue)
  gallop_gather: { width: 0.455, y: 0.0 }, // 740x504 (airborne, blue)
  gallop_push: { width: 0.433, y: 0.19 }, // 740x535 (grounded, blue)
  gallop: { width: 0.504, y: 0.0 }, // 740x400 (airborne, blue)
  leap: { width: 0.492, y: 0.0 }, // 740x473 (airborne, blue)
  jump_takeoff: { width: 0.478, y: 0.21 }, // 740x567 (grounded, blue)
  jump_land: { width: 0.492, y: 0.0 }, // 740x541 (airborne, blue)
  sprint_low: { width: 0.51, y: 0.0 }, // 740x332 (airborne, blue)
  rear: { width: 0.292, y: 0.18 }, // 519x740 (grounded, blue)
  whirl: { width: 0.362, y: 0.0 }, // 724x740 (airborne, blue)
  charge: { width: 0.363, y: 0.0 }, // 740x660 (airborne, blue)
  burn: { width: 0.369, y: 0.2 }, // 700x740 (grounded, amber)
  burnrun: { width: 0.513, y: 0.0 }, // 740x436 (airborne, amber)
  dissolve: { width: 0.531, y: 0.0 }, // 740x435 (airborne, amber)
  ash: { width: 0.474, y: 0.0 } // 740x371 (airborne, amber)
}
// Настроения:
//  poses — профильный цикл движения (единый ракурс вправо без резких поворотов головы),
//  speed — базовая скорость движения, stride — дистанция (в px холста) на один кадр цикла,
//  shake — дрожь, flicker — мерцание (для AMBER), fade — растворение к концу такта.
exports.MOODS = {
  // Спокойный 4-фазный шаг (stand / walk2 / look используются только на паузах)
  calm: {
    poses: ['walk_contact', 'walk', 'walk_pass', 'walk_contact'],
    speed: 0.08,
    stride: 24,
    shake: 0,
    pause: true
  },
  // Резвый 4-фазный галоп
  swift: {
    poses: ['gallop_gather', 'gallop_push', 'gallop', 'leap'],
    speed: 0.3,
    stride: 24,
    shake: 0,
    pause: false
  },
  // Бушующий спринт в строгом профиле (whirl — на разворотах, rear — на разряде/краю, charge — на паузе)
  rage: {
    poses: ['gallop_gather', 'gallop_push', 'sprint_low', 'leap'],
    speed: 0.5,
    stride: 28,
    shake: 0.85,
    pause: false
  },
  // Секретная запись AMBER: 4 такта = 4 стадии дымно-пепельного образа
  burn: {
    poses: ['burn'],
    speed: 0.05,
    stride: 40,
    shake: 0.15,
    flicker: true
  },
  burnrun: {
    poses: ['burnrun'],
    speed: 0.32,
    stride: 34,
    shake: 0.25,
    flicker: true
  },
  dissolve: {
    poses: ['dissolve'],
    speed: 0.14,
    stride: 36,
    shake: 0.2,
    flicker: true
  },
  ash: { poses: ['ash'], speed: 0.07, stride: 40, shake: 0, fade: true }
}
const BY_BAR = {
  storm: ['calm', 'calm', 'swift', 'rage'],
  rain: ['calm', 'calm', 'calm', 'swift'],
  wind: ['swift', 'swift', 'rage', 'rage'],
  amber: ['burn', 'burnrun', 'dissolve', 'ash']
}
function moodFor(disk, mode, bar, bpm) {
  if (disk === 'amber') return BY_BAR.amber[bar]
  if (mode === 'ready') return BY_BAR[disk][bar]
  if (bpm < 75) return 'calm'
  if (bpm < 100) return 'swift'
  return 'rage'
}
