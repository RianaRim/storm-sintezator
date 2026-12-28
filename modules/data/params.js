'use strict'
// Описание всех ручек: от какого до какого значения она крутится,
// линейно или по экспоненте (для частоты и времени так удобнее на слух),
// и как подписать значение под ручкой.
Object.defineProperty(exports, '__esModule', { value: true })
exports.PARAMS = void 0
exports.toNormal = toNormal
exports.fromNormal = fromNormal
const percent = (value) => Math.round(value * 100) + '%'
const seconds = (value) =>
  value < 1 ? Math.round(value * 1000) + ' ms' : value.toFixed(1) + ' s'
exports.PARAMS = {
  cutoff: {
    label: 'CUTOFF',
    min: 80,
    max: 12000,
    curve: 'exp',
    format: (value) =>
      value >= 1000
        ? (value / 1000).toFixed(1) + ' KHz'
        : Math.round(value) + ' Hz'
  },
  // Резонанс ограничен 10 (в исходнике 14): выше фильтр начинает «свистеть»
  resonance: {
    label: 'RESONANCE',
    min: 0.5,
    max: 10,
    curve: 'lin',
    format: (value) => value.toFixed(1) + ' Q'
  },
  fog: { label: 'FOG MIST', min: 0, max: 1, curve: 'lin', format: percent },
  delay: { label: 'DELAY', min: 0, max: 1, curve: 'lin', format: percent },
  attack: {
    label: 'ATTACK',
    min: 0.005,
    max: 1.5,
    curve: 'exp',
    format: seconds
  },
  decay: { label: 'DECAY', min: 0.02, max: 2, curve: 'exp', format: seconds },
  sustain: {
    label: 'SUSTAIN',
    min: 0.05,
    max: 1,
    curve: 'lin',
    format: percent
  },
  release: {
    label: 'RELEASE',
    min: 0.06,
    max: 2.8,
    curve: 'exp',
    format: seconds
  },
  // Темп специально ограничен 60–160 bpm, чтобы секвенсор не «захлёбывался»
  tempo: {
    label: 'TEMPO',
    min: 60,
    max: 160,
    curve: 'lin',
    format: (value) => Math.round(value) + ' bpm'
  },
  mix: { label: 'FIELD MIX', min: 0, max: 1, curve: 'lin', format: percent }
}
// Настоящее значение (например 5400 Hz) -> положение ручки от 0 до 1
function toNormal(param, value) {
  if (param.curve === 'exp') {
    return Math.log(value / param.min) / Math.log(param.max / param.min)
  }
  return (value - param.min) / (param.max - param.min)
}
// Положение ручки от 0 до 1 -> настоящее значение
function fromNormal(param, normal) {
  if (param.curve === 'exp') {
    return param.min * Math.pow(param.max / param.min, normal)
  }
  return param.min + normal * (param.max - param.min)
}
