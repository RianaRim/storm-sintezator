'use strict'
// Расширенный звуковой движок Heart of the Storm.
// Каждая из 4 композиций (arcadia / twinpeaks / redroom / darkroom) обладает
// собственным характером синтеза, баса, пэда, акустических текстур, синхронизацией эха
// и пространственной реверберацией — при этом все ручки синтезатора, осцилляторы,
// клавиатура и 6 пэдов ANOMALIES полностью работают поверх каждого стиля.
Object.defineProperty(exports, '__esModule', { value: true })
exports.startAudio = startAudio
exports.setParams = setParams
exports.setStyle = setStyle
exports.setFieldMix = setFieldMix
exports.setEffect = setEffect
exports.getLevel = getLevel
exports.setChoir = setChoir
exports.choirNote = choirNote
exports.choirOn = choirOn
exports.choirOff = choirOff
exports.playBass = playBass
exports.playPad = playPad
exports.playArp = playArp
exports.playPerc = playPerc
exports.loadScream = loadScream
exports.playScream = playScream
exports.playScreamCue = playScreamCue
exports.stopScreamVoices = stopScreamVoices
exports.noteOn = noteOn
exports.noteOff = noteOff
exports.allNotesOff = allNotesOff
exports.playChime = playChime
exports.playDischarge = playDischarge
exports.thunderClap = thunderClap
exports.setRainMode = setRainMode
exports.setStormMode = setStormMode

let ctx = null
let masterFilter = null
let compressor = null
let fieldBus = null
let delayNode = null
let delayFeedback = null
let delayTone = null
let delayInput = null
let delayWet = null
let reverbInput = null
let reverbWet = null
let fogGain = null
let noise = null
let fx = null
let duck = null
let analyser = null
const levelData = new Uint8Array(512)
let screamBus = null
let screamBuffer = null
let screamReversed = null
let screamLoading = null
let activeScreamNodes = []
let shatterLevels = 0
const voices = new Map()
let currentParams = null
let currentStyle = 'arcadia'
let currentBpm = 94
let rain = null
let storm = null

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

function clampFreq(f) {
  return Math.max(25, Math.min(19500, f))
}

function makePan(value) {
  if (ctx && typeof ctx.createStereoPanner === 'function') {
    const panner = ctx.createStereoPanner()
    panner.pan.setValueAtTime(Math.max(-1, Math.min(1, value)), ctx.currentTime)
    return panner
  }
  return ctx.createGain()
}

function makeReverbImpulse(seconds, decay) {
  const length = Math.floor(ctx.sampleRate * seconds)
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel)
    let lp = 0
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay)
      const raw = (Math.random() * 2 - 1) * env
      // мягкое затухание верхов в хвосте реверберации
      lp = lp * 0.62 + raw * 0.38
      data[i] = lp
    }
  }
  return impulse
}

async function startAudio(params) {
  if (!ctx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    ctx = new AudioContextClass()
    currentParams = params

    masterFilter = ctx.createBiquadFilter()
    masterFilter.type = 'lowpass'
    masterFilter.frequency.setValueAtTime(
      clampFreq(params.cutoff),
      ctx.currentTime
    )
    masterFilter.Q.setValueAtTime(params.resonance, ctx.currentTime)

    compressor = ctx.createDynamicsCompressor()
    compressor.threshold.setValueAtTime(-14, ctx.currentTime)
    compressor.knee.setValueAtTime(16, ctx.currentTime)
    compressor.ratio.setValueAtTime(4.8, ctx.currentTime)
    compressor.attack.setValueAtTime(0.005, ctx.currentTime)
    compressor.release.setValueAtTime(0.22, ctx.currentTime)

    fieldBus = ctx.createGain()
    fieldBus.gain.setValueAtTime(0.68, ctx.currentTime)
    fieldBus.connect(compressor)

    noise = makeNoise()

    // Плёночное эхо, синхронизируемое с темпом и стилем
    delayNode = ctx.createDelay(2.0)
    delayNode.delayTime.setValueAtTime(0.375, ctx.currentTime)
    delayFeedback = ctx.createGain()
    delayFeedback.gain.setValueAtTime(0.42, ctx.currentTime)
    delayTone = ctx.createBiquadFilter()
    delayTone.type = 'lowpass'
    delayTone.frequency.setValueAtTime(2600, ctx.currentTime)
    delayWet = ctx.createGain()
    delayWet.gain.setValueAtTime(params.delay * 0.45, ctx.currentTime)
    delayNode.connect(delayTone)
    delayTone.connect(delayFeedback)
    delayFeedback.connect(delayNode)
    delayTone.connect(delayWet)
    delayWet.connect(masterFilter)
    delayInput = delayNode

    // Атмосферная стерео-реверберация (Arcadia Hall / Roadhouse Mist)
    reverbInput = ctx.createGain()
    const hallConvolver = ctx.createConvolver()
    hallConvolver.buffer = makeReverbImpulse(3.2, 2.5)
    const hallTone = ctx.createBiquadFilter()
    hallTone.type = 'lowpass'
    hallTone.frequency.setValueAtTime(3400, ctx.currentTime)
    reverbWet = ctx.createGain()
    reverbWet.gain.setValueAtTime(0.32, ctx.currentTime)
    reverbInput.connect(hallConvolver)
    hallConvolver.connect(hallTone)
    hallTone.connect(reverbWet)
    reverbWet.connect(masterFilter)

    // Постоянный «туман» — розовый шум (ручка FOG MIST)
    const fogSource = ctx.createBufferSource()
    fogSource.buffer = noise.pink
    fogSource.loop = true
    const fogFilter = ctx.createBiquadFilter()
    fogFilter.type = 'bandpass'
    fogFilter.frequency.setValueAtTime(920, ctx.currentTime)
    fogFilter.Q.setValueAtTime(0.7, ctx.currentTime)
    fogGain = ctx.createGain()
    fogGain.gain.setValueAtTime(params.fog * 0.24, ctx.currentTime)
    fogSource.connect(fogFilter)
    fogFilter.connect(fogGain)
    fogGain.connect(masterFilter)
    fogSource.start()

    const safety = ctx.createDynamicsCompressor()
    safety.threshold.setValueAtTime(-2.5, ctx.currentTime)
    safety.knee.setValueAtTime(0, ctx.currentTime)
    safety.ratio.setValueAtTime(20, ctx.currentTime)
    safety.attack.setValueAtTime(0.001, ctx.currentTime)
    safety.release.setValueAtTime(0.1, ctx.currentTime)

    duck = ctx.createGain()
    masterFilter.connect(duck)
    fx = buildEffects(duck, compressor)
    buildLayers()
    buildScreamBus()
    compressor.connect(safety)
    safety.connect(ctx.destination)

    analyser = ctx.createAnalyser()
    analyser.fftSize = 512
    safety.connect(analyser)

    applyStyleSpace(currentStyle, currentBpm)
  }
  if (ctx.state === 'suspended') await ctx.resume()
}

function makeNoise() {
  const length = ctx.sampleRate * 4
  const whiteBuf = ctx.createBuffer(1, length, ctx.sampleRate)
  const pinkBuf = ctx.createBuffer(1, length, ctx.sampleRate)
  const brownBuf = ctx.createBuffer(1, length, ctx.sampleRate)
  const w = whiteBuf.getChannelData(0)
  const p = pinkBuf.getChannelData(0)
  const b = brownBuf.getChannelData(0)
  let b0 = 0,
    b1 = 0,
    b2 = 0,
    b3 = 0,
    b4 = 0,
    b5 = 0,
    b6 = 0
  let lastBrown = 0
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1
    w[i] = white * 0.55
    b0 = 0.99886 * b0 + white * 0.0555179
    b1 = 0.99332 * b1 + white * 0.0750759
    b2 = 0.969 * b2 + white * 0.153852
    b3 = 0.8665 * b3 + white * 0.3104856
    b4 = 0.55 * b4 + white * 0.5329522
    b5 = -0.7616 * b5 - white * 0.016898
    p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.085
    b6 = white * 0.115926
    lastBrown = (lastBrown + 0.024 * white) / 1.024
    b[i] = lastBrown * 2.5
  }
  const fade = 2048
  for (let i = 0; i < fade; i++) {
    const t = i / fade
    const tail = length - fade + i
    w[tail] = w[tail] * (1 - t) + w[i] * t
    p[tail] = p[tail] * (1 - t) + p[i] * t
    b[tail] = b[tail] * (1 - t) + b[i] * t
  }
  return { white: whiteBuf, pink: pinkBuf, brown: brownBuf }
}

function applyStyleSpace(style, bpm) {
  if (!ctx || !delayNode || !reverbWet) return
  const now = ctx.currentTime
  const quarter = 60 / Math.max(45, Math.min(180, bpm || 80))
  if (style === 'arcadia') {
    // Пунктирная восьмая для инди-гитарного эха Life is Strange
    delayNode.delayTime.setTargetAtTime(
      Math.min(1.8, quarter * 0.75),
      now,
      0.08
    )
    delayFeedback.gain.setTargetAtTime(0.36, now, 0.08)
    delayTone.frequency.setTargetAtTime(3200, now, 0.08)
    reverbWet.gain.setTargetAtTime(0.3, now, 0.08)
    if (padFilter) padFilter.frequency.setTargetAtTime(1450, now, 0.1)
  } else if (style === 'twinpeaks') {
    // Широкий туманный зал и мягкое эхо для нуарного Rhodes Twin Peaks
    delayNode.delayTime.setTargetAtTime(Math.min(1.8, quarter * 1.0), now, 0.08)
    delayFeedback.gain.setTargetAtTime(0.46, now, 0.08)
    delayTone.frequency.setTargetAtTime(1950, now, 0.08)
    reverbWet.gain.setTargetAtTime(0.48, now, 0.08)
    if (padFilter) padFilter.frequency.setTargetAtTime(1150, now, 0.1)
  } else if (style === 'redroom') {
    // Короткое пружинное/даб-эхо с резонансным характером Чёрного Вигвама
    delayNode.delayTime.setTargetAtTime(Math.min(1.8, quarter * 0.5), now, 0.06)
    delayFeedback.gain.setTargetAtTime(0.44, now, 0.06)
    delayTone.frequency.setTargetAtTime(2400, now, 0.08)
    reverbWet.gain.setTargetAtTime(0.24, now, 0.08)
    if (padFilter) padFilter.frequency.setTargetAtTime(980, now, 0.1)
  } else {
    // darkroom (AMBER): глубокая проявочная, длинный тёмный хвост
    delayNode.delayTime.setTargetAtTime(
      Math.min(1.8, quarter * 0.75),
      now,
      0.08
    )
    delayFeedback.gain.setTargetAtTime(0.56, now, 0.08)
    delayTone.frequency.setTargetAtTime(1650, now, 0.08)
    reverbWet.gain.setTargetAtTime(0.54, now, 0.08)
    if (padFilter) padFilter.frequency.setTargetAtTime(880, now, 0.1)
  }
}

function setStyle(style, bpm) {
  currentStyle = style || 'arcadia'
  if (bpm) currentBpm = bpm
  applyStyleSpace(currentStyle, currentBpm)
}

function setParams(params) {
  currentParams = params
  if (!ctx) return
  const now = ctx.currentTime
  masterFilter.frequency.setTargetAtTime(clampFreq(params.cutoff), now, 0.02)
  masterFilter.Q.setTargetAtTime(params.resonance, now, 0.02)
  fogGain.gain.setTargetAtTime(params.fog * 0.24, now, 0.04)
  delayWet.gain.setTargetAtTime(params.delay * 0.45, now, 0.04)
}

function setFieldMix(mix) {
  if (!ctx) return
  fieldBus.gain.setTargetAtTime(mix, ctx.currentTime, 0.04)
}

// ---------- Аномалии (6 XY-пэдов) ----------
function buildEffects(input, output) {
  const now = ctx.currentTime
  const splitOut = ctx.createGain()
  input.connect(splitOut)
  const splitWet = ctx.createGain()
  splitWet.gain.setValueAtTime(0, now)
  splitWet.connect(splitOut)

  const lfo = ctx.createOscillator()
  lfo.type = 'sine'
  lfo.frequency.setValueAtTime(0.8, now)
  const depthL = ctx.createGain()
  const depthR = ctx.createGain()
  depthL.gain.setValueAtTime(0.002, now)
  depthR.gain.setValueAtTime(-0.002, now)
  lfo.connect(depthL)
  lfo.connect(depthR)
  lfo.start(now)

  const delayL = ctx.createDelay(0.1)
  const delayR = ctx.createDelay(0.1)
  delayL.delayTime.setValueAtTime(0.018, now)
  delayR.delayTime.setValueAtTime(0.027, now)
  depthL.connect(delayL.delayTime)
  depthR.connect(delayR.delayTime)

  const panL = makePan(-1)
  const panR = makePan(1)
  input.connect(delayL)
  input.connect(delayR)
  delayL.connect(panL)
  delayR.connect(panR)
  panL.connect(splitWet)
  panR.connect(splitWet)

  const vacFilter = ctx.createBiquadFilter()
  vacFilter.type = 'lowpass'
  vacFilter.frequency.setValueAtTime(18000, now)
  vacFilter.Q.setValueAtTime(0.7, now)
  const vacOut = ctx.createGain()
  splitOut.connect(vacFilter)
  vacFilter.connect(vacOut)

  const shDry = ctx.createGain()
  const shWet = ctx.createGain()
  shWet.gain.setValueAtTime(0, now)
  const shaper = ctx.createWaveShaper()
  const shLow = ctx.createBiquadFilter()
  shLow.type = 'lowpass'
  shLow.frequency.setValueAtTime(6500, now)
  const shOut = ctx.createGain()

  const tremNode = ctx.createGain()
  tremNode.gain.setValueAtTime(1, now)
  const tremLfo = ctx.createOscillator()
  tremLfo.type = 'sine'
  tremLfo.frequency.setValueAtTime(4, now)
  const tremDepth = ctx.createGain()
  tremDepth.gain.setValueAtTime(0, now)
  tremLfo.connect(tremDepth)
  tremDepth.connect(tremNode.gain)
  tremLfo.start(now)

  vacOut.connect(tremNode)
  tremNode.connect(shDry)
  tremNode.connect(shaper)
  shaper.connect(shLow)
  shLow.connect(shWet)
  shDry.connect(shOut)
  shWet.connect(shOut)
  shOut.connect(output)

  const staticSource = ctx.createBufferSource()
  staticSource.buffer = noise.white
  staticSource.loop = true
  const staticBand = ctx.createBiquadFilter()
  staticBand.type = 'bandpass'
  staticBand.frequency.setValueAtTime(1500, now)
  staticBand.Q.setValueAtTime(1.2, now)
  const staticGain = ctx.createGain()
  staticGain.gain.setValueAtTime(0, now)
  staticSource.connect(staticBand)
  staticBand.connect(staticGain)
  staticGain.connect(output)
  staticSource.start(now)

  return {
    splitWet,
    lfo,
    depthL,
    depthR,
    vacFilter,
    vacOut,
    tremNode,
    tremLfo,
    tremDepth,
    shDry,
    shWet,
    shaper,
    staticBand,
    staticGain
  }
}

function setEffect(name, x, y, glide = 0.05) {
  if (!fx) return
  const now = ctx.currentTime
  const to = (param, value) => param.setTargetAtTime(value, now, glide)
  if (name === 'split') {
    to(fx.splitWet.gain, x * 0.9)
    to(fx.lfo.frequency, 0.15 * Math.pow(40, y))
    const depth = 0.001 + 0.005 * x
    to(fx.depthL.gain, depth)
    to(fx.depthR.gain, -depth)
  }
  if (name === 'vacuum') {
    to(fx.vacFilter.frequency, 18000 * Math.pow(400 / 18000, x))
    to(fx.vacFilter.Q, 0.7 + y * 5)
    to(fx.vacOut.gain, 1 - 0.25 * x)
  }
  if (name === 'shatter') {
    to(fx.shWet.gain, x)
    to(fx.shDry.gain, 1 - x * 0.6)
    const levels = Math.max(6, Math.round(Math.pow(2, 8 - 5.2 * y)))
    if (levels !== shatterLevels) {
      shatterLevels = levels
      const size = 2048
      const curve = new Float32Array(size)
      const half = levels / 2
      for (let i = 0; i < size; i++) {
        const value = (i / (size - 1)) * 2 - 1
        curve[i] = Math.round(value * half) / half
      }
      fx.shaper.curve = curve
    }
  }
  if (name === 'tremolo') {
    const depth = x * 0.5
    to(fx.tremNode.gain, 1 - depth)
    to(fx.tremDepth.gain, depth)
    to(fx.tremLfo.frequency, 0.6 * Math.pow(16, y))
  }
  if (name === 'voice') {
    setChoir(x, y, glide)
  }
  if (name === 'static') {
    to(fx.staticGain.gain, x * 0.1)
    to(fx.staticBand.frequency, 400 * Math.pow(15, y))
  }
}

function getLevel() {
  if (!analyser) return 0
  analyser.getByteTimeDomainData(levelData)
  let sum = 0
  for (let i = 0; i < levelData.length; i++) {
    const value = (levelData[i] - 128) / 128
    sum += value * value
  }
  return Math.min(1, Math.sqrt(sum / levelData.length) * 3.2)
}

// ---------- Слои ансамбля: бас, пэд, перебор, перкуссия и хор ----------
let padFilter = null
let choirIn = null
let choirFormants = []
let choirVibrato = null
const choirVoices = new Map()
const VOWELS = [
  [300, 870, 2240],
  [400, 800, 2600],
  [800, 1150, 2900],
  [400, 1700, 2600],
  [270, 2140, 2950]
]

function buildLayers() {
  const now = ctx.currentTime
  padFilter = ctx.createBiquadFilter()
  padFilter.type = 'lowpass'
  padFilter.frequency.setValueAtTime(1150, now)
  padFilter.Q.setValueAtTime(0.9, now)
  padFilter.connect(masterFilter)
  padFilter.connect(delayInput)
  padFilter.connect(reverbInput)

  choirIn = ctx.createGain()
  const choirOut = ctx.createGain()
  choirOut.gain.setValueAtTime(0.82, now)
  const q = [8, 10, 12]
  const level = [2.4, 1.8, 1.0]
  choirFormants = VOWELS[2].map((freq, index) => {
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(freq, now)
    filter.Q.setValueAtTime(q[index], now)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(level[index], now)
    choirIn.connect(filter)
    filter.connect(gain)
    gain.connect(choirOut)
    return filter
  })
  choirOut.connect(masterFilter)
  choirOut.connect(delayInput)
  choirOut.connect(reverbInput)

  const vibratoLfo = ctx.createOscillator()
  vibratoLfo.type = 'sine'
  vibratoLfo.frequency.setValueAtTime(5.1, now)
  choirVibrato = ctx.createGain()
  choirVibrato.gain.setValueAtTime(10, now)
  vibratoLfo.connect(choirVibrato)
  vibratoLfo.start(now)
}

function setChoir(x, y, glide = 0.06) {
  if (!ctx || !choirVibrato) return
  const now = ctx.currentTime
  const position = Math.min(0.9999, Math.max(0, x)) * (VOWELS.length - 1)
  const index = Math.floor(position)
  const mix = position - index
  choirFormants.forEach((filter, formant) => {
    const freq =
      VOWELS[index][formant] * (1 - mix) + VOWELS[index + 1][formant] * mix
    filter.frequency.setTargetAtTime(freq, now, glide)
  })
  choirVibrato.gain.setTargetAtTime(y * 45, now, 0.1)
}

function startChoirVoice(midi, velocity, attack) {
  const now = ctx.currentTime
  const env = ctx.createGain()
  env.gain.setValueAtTime(0.0001, now)
  env.gain.linearRampToValueAtTime(velocity, now + attack)
  env.connect(choirIn)
  const oscillators = [-7, 0, 7].map((detune) => {
    const osc = ctx.createOscillator()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(midiToFreq(midi), now)
    osc.detune.setValueAtTime(detune, now)
    choirVibrato.connect(osc.detune)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.32, now)
    osc.connect(gain)
    gain.connect(env)
    osc.start(now)
    return osc
  })
  return function release(time) {
    const t = ctx.currentTime
    env.gain.cancelScheduledValues(t)
    env.gain.setValueAtTime(Math.max(0.0001, env.gain.value), t)
    env.gain.exponentialRampToValueAtTime(0.0001, t + time)
    oscillators.forEach((osc) => {
      try {
        choirVibrato.disconnect(osc.detune)
      } catch (e) {}
      osc.stop(t + time + 0.05)
    })
  }
}

function choirNote(midi, seconds, velocity = 0.28) {
  if (!ctx || !choirIn) return
  const release = startChoirVoice(midi, velocity, 0.18)
  setTimeout(() => release(0.75), seconds * 1000)
}

function choirOn(midi, id) {
  if (!ctx || !choirIn) return
  choirOff(id)
  choirVoices.set(id, startChoirVoice(midi, 0.3, 0.22))
}

function choirOff(id) {
  const release = choirVoices.get(id)
  if (!release) return
  release(0.8)
  choirVoices.delete(id)
}

// ---------- Бас с уникальным тембром для каждой темы ----------
function playBass(midi, seconds, style) {
  if (!ctx) return
  const s = style || currentStyle
  const now = ctx.currentTime
  const freq = midiToFreq(midi)

  if (s === 'arcadia') {
    // Баритон-гитара / Fender Bass VI в духе Twin Peaks & Life is Strange (тёплый щипок с twang)
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(1950, now)
    filter.frequency.exponentialRampToValueAtTime(
      420,
      now + Math.min(0.45, seconds)
    )
    filter.Q.setValueAtTime(2.2, now)

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(0.42, now + 0.008)
    env.gain.exponentialRampToValueAtTime(0.18, now + 0.28)
    env.gain.exponentialRampToValueAtTime(0.0001, now + seconds + 0.45)

    filter.connect(env)
    env.connect(masterFilter)
    env.connect(reverbInput)

    const osc1 = ctx.createOscillator()
    osc1.type = 'sawtooth'
    osc1.frequency.setValueAtTime(freq, now)
    const osc2 = ctx.createOscillator()
    osc2.type = 'triangle'
    osc2.frequency.setValueAtTime(freq * 2, now) // октавный призвук струны
    const g1 = ctx.createGain()
    g1.gain.setValueAtTime(0.72, now)
    const g2 = ctx.createGain()
    g2.gain.setValueAtTime(0.24, now)
    osc1.connect(g1)
    osc2.connect(g2)
    g1.connect(filter)
    g2.connect(filter)
    osc1.start(now)
    osc2.start(now)
    osc1.stop(now + seconds + 0.55)
    osc2.stop(now + seconds + 0.55)
    return
  }

  if (s === 'twinpeaks') {
    // Глубокий нуарный контрабас / аналоговый саб (как в Laura's Theme & Audrey's Dance)
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(520, now)
    filter.frequency.exponentialRampToValueAtTime(210, now + 0.45)

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(0.48, now + 0.03)
    env.gain.exponentialRampToValueAtTime(0.3, now + 0.45)
    env.gain.setValueAtTime(0.28, now + Math.max(0.46, seconds))
    env.gain.exponentialRampToValueAtTime(0.0001, now + seconds + 0.75)

    filter.connect(env)
    env.connect(masterFilter)

    const osc1 = ctx.createOscillator()
    osc1.type = 'sine'
    osc1.frequency.setValueAtTime(freq * 1.012, now)
    osc1.frequency.exponentialRampToValueAtTime(freq, now + 0.06)
    const osc2 = ctx.createOscillator()
    osc2.type = 'triangle'
    osc2.frequency.setValueAtTime(freq, now)
    const g1 = ctx.createGain()
    g1.gain.setValueAtTime(0.85, now)
    const g2 = ctx.createGain()
    g2.gain.setValueAtTime(0.4, now)
    osc1.connect(g1)
    osc2.connect(g2)
    g1.connect(filter)
    g2.connect(filter)
    osc1.start(now)
    osc2.start(now)
    osc1.stop(now + seconds + 0.85)
    osc2.stop(now + seconds + 0.85)
    return
  }

  if (s === 'redroom') {
    // Упругий пост-панк / дарк-джаз бас с острым резонансным фильтром (Red Room / Vortex Club)
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(1450, now)
    filter.frequency.exponentialRampToValueAtTime(190, now + 0.16)
    filter.Q.setValueAtTime(4.2, now)

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(0.46, now + 0.006)
    env.gain.exponentialRampToValueAtTime(0.16, now + 0.18)
    env.gain.exponentialRampToValueAtTime(
      0.0001,
      now + Math.min(seconds, 0.55) + 0.18
    )

    filter.connect(env)
    env.connect(masterFilter)

    const osc1 = ctx.createOscillator()
    osc1.type = 'sawtooth'
    osc1.frequency.setValueAtTime(freq, now)
    const osc2 = ctx.createOscillator()
    osc2.type = 'square'
    osc2.frequency.setValueAtTime(freq * 0.5, now)
    const g1 = ctx.createGain()
    g1.gain.setValueAtTime(0.68, now)
    const g2 = ctx.createGain()
    g2.gain.setValueAtTime(0.32, now)
    osc1.connect(g1)
    osc2.connect(g2)
    g1.connect(filter)
    g2.connect(filter)
    osc1.start(now)
    osc2.start(now)
    const stopT = now + Math.min(seconds, 0.55) + 0.25
    osc1.stop(stopT)
    osc2.stop(stopT)
    return
  }

  // darkroom (AMBER): сейсмический саб-бас бункера + низкая виолончель с медленным дыханием
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(340, now)
  filter.frequency.linearRampToValueAtTime(620, now + seconds * 0.55)
  filter.frequency.exponentialRampToValueAtTime(180, now + seconds + 0.6)
  filter.Q.setValueAtTime(2.6, now)

  const env = ctx.createGain()
  env.gain.setValueAtTime(0.0001, now)
  env.gain.linearRampToValueAtTime(0.5, now + 0.08)
  env.gain.setValueAtTime(0.4, now + Math.max(0.2, seconds * 0.8))
  env.gain.exponentialRampToValueAtTime(0.0001, now + seconds + 0.85)

  filter.connect(env)
  env.connect(masterFilter)

  const osc1 = ctx.createOscillator()
  osc1.type = 'sine'
  osc1.frequency.setValueAtTime(freq, now)
  const osc2 = ctx.createOscillator()
  osc2.type = 'sawtooth'
  osc2.frequency.setValueAtTime(freq * 2, now)
  osc2.detune.setValueAtTime(-6, now)
  const g1 = ctx.createGain()
  g1.gain.setValueAtTime(0.92, now)
  const g2 = ctx.createGain()
  g2.gain.setValueAtTime(0.24, now)
  osc1.connect(g1)
  osc2.connect(g2)
  g1.connect(filter)
  g2.connect(filter)
  osc1.start(now)
  osc2.start(now)
  osc1.stop(now + seconds + 0.95)
  osc2.stop(now + seconds + 0.95)
}

// ---------- Пэд с уникальной архитектурой под каждую композицию ----------
function playPad(midi, seconds, style) {
  if (!ctx) return
  const s = style || currentStyle
  const now = ctx.currentTime
  const freq = midiToFreq(midi)

  if (s === 'twinpeaks') {
    // Знаменитые «наплывающие» струнные Анджело Бадаламенти (фильтр медленно раскрывается к середине такта)
    const voiceFilter = ctx.createBiquadFilter()
    voiceFilter.type = 'lowpass'
    voiceFilter.frequency.setValueAtTime(260, now)
    voiceFilter.frequency.exponentialRampToValueAtTime(
      1850,
      now + seconds * 0.62
    )
    voiceFilter.frequency.exponentialRampToValueAtTime(420, now + seconds + 1.2)
    voiceFilter.Q.setValueAtTime(1.4, now)

    const attack = Math.min(1.6, seconds * 0.45)
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(0.068, now + attack)
    env.gain.setValueAtTime(0.062, now + Math.max(attack, seconds - 0.5))
    env.gain.exponentialRampToValueAtTime(0.0001, now + seconds + 1.7)

    voiceFilter.connect(env)
    env.connect(padFilter)

    ;[-11, 0, 11].forEach((detune) => {
      const osc = ctx.createOscillator()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(freq, now)
      osc.detune.setValueAtTime(detune, now)
      osc.connect(voiceFilter)
      osc.start(now)
      osc.stop(now + seconds + 1.8)
    })
    return
  }

  if (s === 'redroom') {
    // Психоделический «поплывший» орган Чёрного Вигвама с медленным wow-вибрато плёнки
    const env = ctx.createGain()
    const attack = Math.min(0.65, seconds * 0.25)
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(0.048, now + attack)
    env.gain.setValueAtTime(0.044, now + Math.max(attack, seconds - 0.3))
    env.gain.exponentialRampToValueAtTime(0.0001, now + seconds + 0.9)
    env.connect(padFilter)

    const wow = ctx.createOscillator()
    wow.type = 'sine'
    wow.frequency.setValueAtTime(0.55 + Math.random() * 0.3, now)
    const wowDepth = ctx.createGain()
    wowDepth.gain.setValueAtTime(14, now)
    wow.connect(wowDepth)
    wow.start(now)
    wow.stop(now + seconds + 1.0)

    ;[
      { type: 'triangle', mult: 1, det: -6 },
      { type: 'sawtooth', mult: 1, det: 8 },
      { type: 'sine', mult: 2, det: 3 }
    ].forEach((cfg) => {
      const osc = ctx.createOscillator()
      osc.type = cfg.type
      osc.frequency.setValueAtTime(freq * cfg.mult, now)
      osc.detune.setValueAtTime(cfg.det, now)
      wowDepth.connect(osc.detune)
      osc.connect(env)
      osc.start(now)
      osc.stop(now + seconds + 1.0)
    })
    return
  }

  if (s === 'darkroom') {
    // Застывшие, слегка «проседающие» по строю струнные тёмной комнаты
    const env = ctx.createGain()
    const attack = Math.min(1.4, seconds * 0.42)
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(0.055, now + attack)
    env.gain.setValueAtTime(0.048, now + Math.max(attack, seconds - 0.5))
    env.gain.exponentialRampToValueAtTime(0.0001, now + seconds + 1.6)
    env.connect(padFilter)

    ;[-14, 10].forEach((detune) => {
      const osc = ctx.createOscillator()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(freq, now)
      osc.frequency.linearRampToValueAtTime(freq * 0.993, now + seconds + 1.2) // плёнка чуть тянет вниз
      osc.detune.setValueAtTime(detune, now)
      osc.connect(env)
      osc.start(now)
      osc.stop(now + seconds + 1.7)
    })
    return
  }

  // arcadia: тёплый золотой Juno/Mellotron пэд для Life is Strange
  const attack = Math.min(1.1, seconds * 0.38)
  const env = ctx.createGain()
  env.gain.setValueAtTime(0.0001, now)
  env.gain.linearRampToValueAtTime(0.056, now + attack)
  env.gain.setValueAtTime(0.05, now + Math.max(attack, seconds - 0.5))
  env.gain.exponentialRampToValueAtTime(0.0001, now + seconds + 1.4)
  env.connect(padFilter)

  ;[
    { type: 'triangle', det: -7 },
    { type: 'sawtooth', det: 8 }
  ].forEach((cfg) => {
    const osc = ctx.createOscillator()
    osc.type = cfg.type
    osc.frequency.setValueAtTime(freq, now)
    osc.detune.setValueAtTime(cfg.det, now)
    osc.connect(env)
    osc.start(now)
    osc.stop(now + seconds + 1.5)
  })
}

// ---------- Перебор / акустическая гитара / фактура аккорда ----------
function playArp(midi, seconds, style, panVal = 0) {
  if (!ctx) return
  const s = style || currentStyle
  const now = ctx.currentTime
  const freq = midiToFreq(midi)
  const pan = makePan(panVal)
  pan.connect(masterFilter)
  pan.connect(reverbInput)
  pan.connect(delayInput)

  if (s === 'arcadia') {
    // Тёплый инди-акустический перебор (Life is Strange — Max's room guitar)
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(3600, now)
    filter.frequency.exponentialRampToValueAtTime(850, now + 0.35)

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(0.14, now + 0.005)
    env.gain.exponentialRampToValueAtTime(0.045, now + 0.22)
    env.gain.exponentialRampToValueAtTime(0.0001, now + seconds + 0.55)

    filter.connect(env)
    env.connect(pan)

    const osc1 = ctx.createOscillator()
    osc1.type = 'triangle'
    osc1.frequency.setValueAtTime(freq, now)
    const osc2 = ctx.createOscillator()
    osc2.type = 'sine'
    osc2.frequency.setValueAtTime(freq * 2, now)
    const g2 = ctx.createGain()
    g2.gain.setValueAtTime(0.28, now)
    osc1.connect(filter)
    osc2.connect(g2)
    g2.connect(filter)
    osc1.start(now)
    osc2.start(now)
    osc1.stop(now + seconds + 0.65)
    osc2.stop(now + seconds + 0.65)
  } else if (s === 'twinpeaks') {
    // Мягкий стеклянный колокольчик Rhodes в тумане
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(0.11, now + 0.012)
    env.gain.exponentialRampToValueAtTime(0.0001, now + seconds + 0.85)
    env.connect(pan)

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)
    osc.connect(env)
    osc.start(now)
    osc.stop(now + seconds + 0.9)
  } else if (s === 'redroom') {
    // Короткий нуарный стаккато-вибрафон / синтетический импульс
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(0.12, now + 0.004)
    env.gain.exponentialRampToValueAtTime(
      0.0001,
      now + Math.min(0.28, seconds * 0.9)
    )
    env.connect(pan)

    const osc = ctx.createOscillator()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, now)
    const tine = ctx.createOscillator()
    tine.type = 'sine'
    tine.frequency.setValueAtTime(freq * 4, now)
    const tg = ctx.createGain()
    tg.gain.setValueAtTime(0.15, now)
    osc.connect(env)
    tine.connect(tg)
    tg.connect(env)
    osc.start(now)
    tine.start(now)
    osc.stop(now + 0.35)
    tine.stop(now + 0.35)
  } else {
    // darkroom: жуткая расстроенная нота сломанной музыкальной шкатулки
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(0.095, now + 0.006)
    env.gain.exponentialRampToValueAtTime(0.0001, now + seconds + 0.9)
    env.connect(pan)

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq * 1.005, now)
    osc.frequency.linearRampToValueAtTime(freq * 0.996, now + 0.5)
    osc.connect(env)
    osc.start(now)
    osc.stop(now + seconds + 0.95)
  }
}

// ---------- Деликатная атмосферная перкуссия и звуки проявочной ----------
function playPerc(type) {
  if (!ctx || !noise) return
  const now = ctx.currentTime

  if (type === 'softKick' || type === 'heartbeat' || type === 'heartbeat2') {
    const isHeart = type === 'heartbeat' || type === 'heartbeat2'
    const isSecond = type === 'heartbeat2'
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(isSecond ? 64 : isHeart ? 82 : 110, now)
    osc.frequency.exponentialRampToValueAtTime(
      isHeart ? 30 : 42,
      now + (isHeart ? 0.21 : 0.14)
    )
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, now)
    g.gain.linearRampToValueAtTime(
      isSecond ? 0.25 : isHeart ? 0.42 : 0.28,
      now + 0.007
    )
    g.gain.exponentialRampToValueAtTime(
      0.0001,
      now + (isSecond ? 0.19 : isHeart ? 0.28 : 0.18)
    )
    osc.connect(g)
    g.connect(compressor)
    osc.start(now)
    osc.stop(now + 0.3)
    return
  }

  if (type === 'flashCharge') {
    // Тревожный высокий писк заряжающейся вспышки фотоаппарата в Dark Room
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(1450, now)
    osc.frequency.exponentialRampToValueAtTime(5400, now + 0.72)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, now)
    g.gain.linearRampToValueAtTime(0.036, now + 0.52)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.78)
    const pan = makePan((Math.random() - 0.5) * 0.6)
    osc.connect(g)
    g.connect(pan)
    pan.connect(reverbInput)
    osc.start(now)
    osc.stop(now + 0.82)
    return
  }

  if (type === 'indieRim' || type === 'snap' || type === 'shutter') {
    const src = ctx.createBufferSource()
    src.buffer = noise.white
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.setValueAtTime(
      type === 'snap' ? 2350 : type === 'shutter' ? 3900 : 1450,
      now
    )
    bp.Q.setValueAtTime(type === 'snap' ? 2.8 : 1.9, now)
    const g = ctx.createGain()
    const peak = type === 'snap' ? 0.17 : type === 'shutter' ? 0.18 : 0.11
    const dur = type === 'snap' ? 0.065 : type === 'shutter' ? 0.038 : 0.055
    g.gain.setValueAtTime(0.0001, now)
    g.gain.linearRampToValueAtTime(peak, now + 0.002)
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur)
    src.connect(bp)
    bp.connect(g)
    g.connect(compressor)
    g.connect(reverbInput)
    src.start(now, Math.random() * 2, dur + 0.02)
    return
  }

  if (type === 'brush' || type === 'tick') {
    const src = ctx.createBufferSource()
    src.buffer = noise.pink
    const hp = ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.setValueAtTime(type === 'brush' ? 3800 : 6200, now)
    const g = ctx.createGain()
    const dur = type === 'brush' ? 0.16 : 0.032
    g.gain.setValueAtTime(0.0001, now)
    g.gain.linearRampToValueAtTime(
      type === 'brush' ? 0.095 : 0.085,
      now + (type === 'brush' ? 0.025 : 0.002)
    )
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur)
    src.connect(hp)
    hp.connect(g)
    g.connect(compressor)
    if (type === 'brush') g.connect(reverbInput)
    src.start(now, Math.random() * 2, dur + 0.02)
  }
}

// ---------- Голос Рэйчел, призрачные крики и нагнетание тревоги (Dark Room / AMBER) ----------
async function loadBytes(url) {
  const embedded = (window.__assets || {})[url]
  if (embedded && embedded.startsWith('data:')) {
    const binary = atob(embedded.split(',')[1])
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    return bytes.buffer
  }
  const response = await fetch(embedded || url)
  return response.arrayBuffer()
}

async function loadScream(url) {
  if (!ctx || screamBuffer) return screamBuffer
  if (screamLoading) return screamLoading
  screamLoading = (async () => {
    try {
      const decoded = await ctx.decodeAudioData(await loadBytes(url))
      screamBuffer = decoded
      screamReversed = ctx.createBuffer(
        decoded.numberOfChannels,
        decoded.length,
        decoded.sampleRate
      )
      for (let channel = 0; channel < decoded.numberOfChannels; channel++) {
        const source = decoded.getChannelData(channel)
        const target = screamReversed.getChannelData(channel)
        for (let i = 0; i < source.length; i++)
          target[i] = source[source.length - 1 - i]
      }
      return screamBuffer
    } catch (error) {
      console.warn('Failed to load scream audio', error)
      return null
    } finally {
      screamLoading = null
    }
  })()
  return screamLoading
}

function makeDriveCurve(amount) {
  const n = 1024
  const curve = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1
    curve[i] = Math.tanh(x * amount)
  }
  return curve
}

let screamDriveCurve = null

function buildScreamBus() {
  const now = ctx.currentTime
  screamBus = ctx.createGain()
  screamDriveCurve = makeDriveCurve(3.4)
  const reverb = ctx.createConvolver()
  reverb.buffer = makeReverbImpulse(5.6, 2.2)
  const wet = ctx.createGain()
  wet.gain.setValueAtTime(0.8, now)
  const dry = ctx.createGain()
  dry.gain.setValueAtTime(0.86, now)
  screamBus.connect(dry)
  screamBus.connect(reverb)
  reverb.connect(wet)
  dry.connect(compressor)
  wet.connect(compressor)
}

function trackScreamNode(source, gain) {
  const entry = { source, gain }
  activeScreamNodes.push(entry)
  source.onended = () => {
    const idx = activeScreamNodes.indexOf(entry)
    if (idx !== -1) activeScreamNodes.splice(idx, 1)
  }
  return entry
}

function stopScreamVoices() {
  if (!ctx) return
  const now = ctx.currentTime
  activeScreamNodes.forEach(({ source, gain }) => {
    try {
      if (gain) {
        gain.gain.cancelScheduledValues(now)
        gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16)
      }
      source.stop(now + 0.18)
    } catch (e) {}
  })
  activeScreamNodes = []
  if (duck) {
    duck.gain.cancelScheduledValues(now)
    duck.gain.setTargetAtTime(1, now, 0.12)
  }
}

function playScreamSlice(
  buffer,
  time,
  rate,
  level,
  destination,
  offset = 0,
  duration = null,
  panVal = 0,
  fadeIn = 0.02,
  fadeOut = 0.18
) {
  const safeOffset = Math.max(0, Math.min(buffer.duration - 0.08, offset))
  const maxAvail = Math.max(0.05, buffer.duration - safeOffset)
  const playDur = duration ? Math.min(maxAvail, duration) : maxAvail
  const realDur = playDur / Math.max(0.2, rate)

  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.playbackRate.setValueAtTime(rate, time)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, time)
  gain.gain.linearRampToValueAtTime(
    level,
    time + Math.min(fadeIn, realDur * 0.35)
  )
  const fadeStart = Math.max(
    time + 0.02,
    time + realDur - Math.min(fadeOut, realDur * 0.5)
  )
  gain.gain.setValueAtTime(level, fadeStart)
  gain.gain.exponentialRampToValueAtTime(0.0001, time + realDur)

  const pan = makePan(panVal)
  source.connect(gain)
  gain.connect(pan)
  pan.connect(destination)

  source.start(time, safeOffset, playDur)
  trackScreamNode(source, gain)
  return gain
}

// Синтезированный пронзительный призрачный крик (формантная модель голосовых связок + хрип FM + дыхание)
function playGhostScream(time, opts = {}) {
  if (!ctx || !screamBus || !noise) return
  const dur = opts.duration || 1.9
  const basePitch = opts.pitch || 540 // женский напряжённый регистр крика (~C#5..F#5)
  const peakPitch = opts.peakPitch || basePitch * 1.48
  const endPitch = opts.endPitch || basePitch * 0.78
  const level = opts.level || 0.34
  const panVal = opts.pan || 0

  const voiceOut = ctx.createGain()
  voiceOut.gain.setValueAtTime(0.0001, time)
  voiceOut.gain.linearRampToValueAtTime(level, time + (opts.attack || 0.12))
  voiceOut.gain.setValueAtTime(level * 0.92, time + dur * 0.58)
  voiceOut.gain.exponentialRampToValueAtTime(0.0001, time + dur)

  // Мягкий перегруз голосовых связок
  const shaper = ctx.createWaveShaper()
  shaper.curve = screamDriveCurve || makeDriveCurve(3.4)

  // 3 форманты крика (открытое «А-Э» в панике)
  const formantSum = ctx.createGain()
  const formants = [
    { f0: 880, f1: 1120, q: 5.5, g: 1.5 },
    { f0: 1950, f1: 2480, q: 7.2, g: 1.15 },
    { f0: 3050, f1: 3550, q: 8.5, g: 0.75 }
  ]
  formants.forEach((fm) => {
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.setValueAtTime(fm.f0, time)
    bp.frequency.exponentialRampToValueAtTime(fm.f1, time + dur * 0.42)
    bp.frequency.exponentialRampToValueAtTime(fm.f0 * 0.88, time + dur)
    bp.Q.setValueAtTime(fm.q, time)
    const fg = ctx.createGain()
    fg.gain.setValueAtTime(fm.g, time)
    shaper.connect(bp)
    bp.connect(fg)
    fg.connect(formantSum)
  })

  const pan = makePan(panVal)
  formantSum.connect(voiceOut)
  voiceOut.connect(pan)
  pan.connect(screamBus)

  // Голосовые связки: два расстроенных пилообразных генератора + FM-хрип (38–54 Гц) + нервное вибрато
  const rasp = ctx.createOscillator()
  rasp.type = 'sine'
  rasp.frequency.setValueAtTime(39 + Math.random() * 14, time)
  const raspDepth = ctx.createGain()
  raspDepth.gain.setValueAtTime(opts.rasp || 82, time)
  rasp.connect(raspDepth)

  const vib = ctx.createOscillator()
  vib.type = 'sine'
  vib.frequency.setValueAtTime(7.2, time)
  const vibDepth = ctx.createGain()
  vibDepth.gain.setValueAtTime(24, time)
  vib.connect(vibDepth)

  ;[0, 14].forEach((det, idx) => {
    const osc = ctx.createOscillator()
    osc.type = idx === 0 ? 'sawtooth' : 'square'
    osc.frequency.setValueAtTime(basePitch, time)
    osc.frequency.exponentialRampToValueAtTime(peakPitch, time + dur * 0.34)
    osc.frequency.exponentialRampToValueAtTime(
      peakPitch * 0.94,
      time + dur * 0.62
    )
    osc.frequency.exponentialRampToValueAtTime(endPitch, time + dur)
    osc.detune.setValueAtTime(det, time)
    raspDepth.connect(osc.frequency)
    vibDepth.connect(osc.detune)
    const og = ctx.createGain()
    og.gain.setValueAtTime(idx === 0 ? 0.58 : 0.22, time)
    osc.connect(og)
    og.connect(shaper)
    osc.start(time)
    osc.stop(time + dur + 0.06)
    trackScreamNode(osc, voiceOut)
  })

  rasp.start(time)
  rasp.stop(time + dur + 0.06)
  vib.start(time)
  vib.stop(time + dur + 0.06)

  // Воздушный свист/надрыв дыхания
  const breath = ctx.createBufferSource()
  breath.buffer = noise.white
  breath.loop = true
  const breathBp = ctx.createBiquadFilter()
  breathBp.type = 'bandpass'
  breathBp.frequency.setValueAtTime(2800, time)
  breathBp.frequency.exponentialRampToValueAtTime(4200, time + dur * 0.4)
  breathBp.Q.setValueAtTime(2.6, time)
  const breathGain = ctx.createGain()
  breathGain.gain.setValueAtTime(0.0001, time)
  breathGain.gain.linearRampToValueAtTime(level * 0.42, time + 0.12)
  breathGain.gain.exponentialRampToValueAtTime(0.0001, time + dur)
  breath.connect(breathBp)
  breathBp.connect(breathGain)
  breathGain.connect(pan)
  breath.start(time)
  breath.stop(time + dur + 0.05)
  trackScreamNode(breath, breathGain)
}

// Нарастающий диссонансный струнный кластер тревоги (эффект психотриллера / Dark Room)
function playTensionSwell(time, seconds, baseMidi = 64, level = 0.14) {
  if (!ctx || !screamBus) return
  const env = ctx.createGain()
  env.gain.setValueAtTime(0.0001, time)
  env.gain.exponentialRampToValueAtTime(level, time + seconds * 0.78)
  env.gain.exponentialRampToValueAtTime(0.0001, time + seconds + 0.55)

  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(620, time)
  bp.frequency.exponentialRampToValueAtTime(2900, time + seconds * 0.85)
  bp.Q.setValueAtTime(1.4, time)
  bp.connect(env)
  env.connect(screamBus)

  // Малая секунда + тритон, ползущие вверх навстречу друг другу — чистая тревога
  const freqs = [
    [midiToFreq(baseMidi), midiToFreq(baseMidi + 1)],
    [midiToFreq(baseMidi + 1), midiToFreq(baseMidi + 1.2)],
    [midiToFreq(baseMidi + 6), midiToFreq(baseMidi + 7)]
  ]
  freqs.forEach(([fStart, fEnd]) => {
    const osc = ctx.createOscillator()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(fStart, time)
    osc.frequency.exponentialRampToValueAtTime(fEnd, time + seconds)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.32, time)
    osc.connect(g)
    g.connect(bp)
    osc.start(time)
    osc.stop(time + seconds + 0.65)
    trackScreamNode(osc, env)
  })
}

// Режиссёр тревоги и криков для AMBER
function playScreamCue(kind, lead = 0, stepSeconds = 0.44) {
  if (!ctx || !screamBus) return
  const now = ctx.currentTime

  if (kind === 'redRoomWhisper') {
    // Реальная дорожка Рэйчел ЗАДОМ НАПЕРЁД (как речь в Чёрном Вигваме Twin Peaks — жутко и без повтора фразы!)
    if (!screamReversed) return
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.setValueAtTime(980, now)
    bp.frequency.exponentialRampToValueAtTime(2100, now + 1.6)
    bp.Q.setValueAtTime(1.8, now)
    bp.connect(screamBus)
    bp.connect(delayInput)
    playScreamSlice(
      screamReversed,
      now,
      0.78,
      0.44,
      bp,
      0.1,
      screamReversed.duration - 0.15,
      -0.45,
      0.18,
      0.45
    )
    return
  }

  if (kind === 'memoryPhrase') {
    // Оригинальная фраза Рэйчел звучит РЕДКО (раз в 2 круга), тихо и призрачно — как вспышка воспоминания из тумана
    if (!screamBuffer) return
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.setValueAtTime(1350, now)
    bp.Q.setValueAtTime(1.6, now)
    bp.connect(screamBus)
    playScreamSlice(
      screamBuffer,
      now,
      0.92,
      0.46,
      bp,
      0,
      screamBuffer.duration,
      0.2,
      0.08,
      0.35
    )
    return
  }

  if (kind === 'tensionSwell') {
    playTensionSwell(now, stepSeconds * 6, 64, 0.15)
    return
  }

  if (kind === 'distantScream') {
    // Далёкий, надрывный крик из глубины проявочной слева -> эхо справа
    playGhostScream(now, {
      duration: 1.55,
      pitch: 520,
      peakPitch: 790,
      endPitch: 430,
      level: 0.25,
      pan: -0.62,
      rasp: 70
    })
    playGhostScream(now + stepSeconds * 1.4, {
      duration: 1.25,
      pitch: 480,
      peakPitch: 680,
      endPitch: 390,
      level: 0.14,
      pan: 0.65,
      rasp: 55
    })
    return
  }

  if (kind === 'agonyWail') {
    // Двухголосый тревожный крик отчаяния (в середине композиции) + тревожный струнный кластер
    playTensionSwell(now, stepSeconds * 4, 69, 0.13)
    playGhostScream(now + 0.08, {
      duration: 2.1,
      pitch: 587,
      peakPitch: 932,
      endPitch: 466,
      level: 0.33,
      pan: 0.22,
      rasp: 96
    })
    playGhostScream(now + 0.22, {
      duration: 1.9,
      pitch: 311,
      peakPitch: 466,
      endPitch: 245,
      level: 0.2,
      pan: -0.35,
      rasp: 65
    })
    return
  }

  if (kind === 'whisperHit') {
    // Едва уловимый призрачный всхлип/обрывок голоса задом наперёд внутри ноты
    if (!screamReversed) return
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.setValueAtTime(1650, now)
    bp.Q.setValueAtTime(2.6, now)
    bp.connect(screamBus)
    const off =
      0.15 + Math.random() * Math.max(0.2, screamReversed.duration - 0.7)
    playScreamSlice(
      screamReversed,
      now,
      0.72 + Math.random() * 0.3,
      0.15,
      bp,
      off,
      0.35,
      (Math.random() - 0.5) * 1.2,
      0.05,
      0.18
    )
    return
  }

  // fullClimax: кульминация ужаса — нарастание тревожных струн и реверс-голоса, провал музыки,
  // ударный призрачный крик Рэйчел + демоническая тень + сейсмический удар!
  playScream(lead)
}

function playScream(lead) {
  if (!ctx || !screamBus) return
  const now = ctx.currentTime
  const safeLead = Math.max(0.4, lead || 1.6)
  const hit = now + safeLead

  // 1. Нарастающий страх перед срывом: диссонансные струны + обратный голос Рэйчел
  playTensionSwell(now, safeLead, 69, 0.2)
  if (screamReversed) {
    const riserFilter = ctx.createBiquadFilter()
    riserFilter.type = 'lowpass'
    riserFilter.frequency.setValueAtTime(340, now)
    riserFilter.frequency.exponentialRampToValueAtTime(6400, hit)
    riserFilter.connect(screamBus)
    const riserStart = Math.max(now, hit - screamReversed.duration)
    playScreamSlice(
      screamReversed,
      riserStart,
      1.0,
      0.52,
      riserFilter,
      0,
      screamReversed.duration,
      0,
      Math.max(0.15, hit - riserStart),
      0.05
    )
  }

  // 2. Музыка резко проваливается в ледяную полутишину прямо перед криком
  duck.gain.cancelScheduledValues(now)
  duck.gain.setValueAtTime(Math.max(0.05, duck.gain.value), now)
  duck.gain.setTargetAtTime(0.1, Math.max(now, hit - 0.35), 0.08)

  // 3. Кульминационный пронзительный крик (высокий надрывный + октавная тень + диссонансный обертон)
  playGhostScream(hit, {
    duration: 2.5,
    pitch: 622,
    peakPitch: 1046,
    endPitch: 440,
    level: 0.44,
    pan: 0,
    attack: 0.06,
    rasp: 118
  })
  playGhostScream(hit + 0.07, {
    duration: 2.6,
    pitch: 311,
    peakPitch: 493,
    endPitch: 220,
    level: 0.28,
    pan: -0.45,
    attack: 0.1,
    rasp: 80
  })
  playGhostScream(hit + 0.16, {
    duration: 2.0,
    pitch: 659,
    peakPitch: 987,
    endPitch: 466,
    level: 0.22,
    pan: 0.52,
    attack: 0.12,
    rasp: 95
  })

  // Сейсмический суб-удар проявочной
  const boom = ctx.createOscillator()
  boom.type = 'sine'
  boom.frequency.setValueAtTime(78, hit)
  boom.frequency.exponentialRampToValueAtTime(24, hit + 1.85)
  const boomGain = ctx.createGain()
  boomGain.gain.setValueAtTime(0.0001, hit)
  boomGain.gain.linearRampToValueAtTime(0.54, hit + 0.025)
  boomGain.gain.exponentialRampToValueAtTime(0.0001, hit + 2.0)
  boom.connect(boomGain)
  boomGain.connect(screamBus)
  boom.start(hit)
  boom.stop(hit + 2.1)
  trackScreamNode(boom, boomGain)

  // 4. Музыка тревожно возвращается после эха
  duck.gain.setTargetAtTime(1, hit + 1.9, 1.15)
}

// ---------- Ноты ведущего голоса (учитывают и все ручки, и тембральный характер стиля) ----------
function noteOn(midi, id, velocity = 0.4) {
  if (!ctx) return
  if (voices.has(id)) {
    const previous = voices.get(id)
    try {
      previous.oscillators.forEach((o) => o.stop())
    } catch (e) {}
    voices.delete(id)
  }

  const p = currentParams
  const s = currentStyle
  const now = ctx.currentTime
  const freq = midiToFreq(midi)

  const osc1 = ctx.createOscillator()
  osc1.type = p.voice1
  osc1.frequency.setValueAtTime(freq, now)

  const osc2 = ctx.createOscillator()
  osc2.type = p.voice2
  osc2.frequency.setValueAtTime(midiToFreq(midi + (p.interval || 0)), now)
  osc2.detune.setValueAtTime(p.detune || 0, now)

  const oscillators = [osc1, osc2]

  const gain1 = ctx.createGain()
  const gain2 = ctx.createGain()
  gain1.gain.setValueAtTime(0.62, now)
  gain2.gain.setValueAtTime(0.55, now)

  // Персональный фильтр и тембровые обертоны каждого мира
  const voiceFilter = ctx.createBiquadFilter()
  voiceFilter.type = 'lowpass'
  if (s === 'arcadia') {
    // Инди-гитарный блеск: яркий щипок и тёплое затухание
    voiceFilter.frequency.setValueAtTime(
      clampFreq(Math.min(9500, p.cutoff * 1.9)),
      now
    )
    voiceFilter.frequency.exponentialRampToValueAtTime(
      clampFreq(Math.max(450, p.cutoff * 0.65)),
      now + 0.34
    )
    voiceFilter.Q.setValueAtTime(1.1, now)
    // Короткий мягкий обертон струны
    const sparkle = ctx.createOscillator()
    sparkle.type = 'sine'
    sparkle.frequency.setValueAtTime(freq * 3, now)
    const sg = ctx.createGain()
    sg.gain.setValueAtTime(0.16, now)
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)
    sparkle.connect(sg)
    sg.connect(voiceFilter)
    sparkle.start(now)
    oscillators.push(sparkle)
  } else if (s === 'twinpeaks') {
    // Винтажный Rhodes Twin Peaks: стеклянный колокольчиковый молоточек + бархат
    voiceFilter.frequency.setValueAtTime(
      clampFreq(Math.min(7200, p.cutoff * 2.2)),
      now
    )
    voiceFilter.frequency.exponentialRampToValueAtTime(
      clampFreq(Math.max(380, p.cutoff * 0.85)),
      now + 0.45
    )
    voiceFilter.Q.setValueAtTime(0.8, now)
    const tine = ctx.createOscillator()
    tine.type = 'sine'
    tine.frequency.setValueAtTime(freq * 4, now)
    const tg = ctx.createGain()
    tg.gain.setValueAtTime(0.24, now)
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)
    tine.connect(tg)
    tg.connect(voiceFilter)
    tine.start(now)
    oscillators.push(tine)
  } else if (s === 'redroom') {
    // Резкий резонансный нуар-синтезатор / вибрафон Чёрного Вигвама
    voiceFilter.frequency.setValueAtTime(
      clampFreq(Math.min(11000, p.cutoff * 2.4)),
      now
    )
    voiceFilter.frequency.exponentialRampToValueAtTime(
      clampFreq(Math.max(320, p.cutoff * 0.42)),
      now + 0.2
    )
    voiceFilter.Q.setValueAtTime(3.2, now)
    const vib = ctx.createOscillator()
    vib.type = 'sine'
    vib.frequency.setValueAtTime(freq * 2, now)
    vib.detune.setValueAtTime(12, now)
    const vg = ctx.createGain()
    vg.gain.setValueAtTime(0.22, now)
    vg.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)
    vib.connect(vg)
    vg.connect(voiceFilter)
    vib.start(now)
    oscillators.push(vib)
  } else {
    // darkroom (AMBER): расстроенное фортепиано / шкатулка на старой кассете
    voiceFilter.frequency.setValueAtTime(
      clampFreq(Math.min(6800, p.cutoff * 2.0)),
      now
    )
    voiceFilter.frequency.exponentialRampToValueAtTime(
      clampFreq(Math.max(340, p.cutoff * 0.55)),
      now + 0.65
    )
    voiceFilter.Q.setValueAtTime(1.5, now)
    // Лёгкое «плывущее» проседание строя старой плёнки
    osc1.frequency.linearRampToValueAtTime(freq * 0.996, now + 0.9)
    const bell = ctx.createOscillator()
    bell.type = 'sine'
    bell.frequency.setValueAtTime(freq * 2.992, now) // слегка мистически расстроенный обертон
    const bg = ctx.createGain()
    bg.gain.setValueAtTime(0.2, now)
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.38)
    bell.connect(bg)
    bg.connect(voiceFilter)
    bell.start(now)
    oscillators.push(bell)
  }

  const envelope = ctx.createGain()
  const attackEnd = now + Math.max(0.005, p.attack)
  const decayEnd = attackEnd + Math.max(0.02, p.decay)
  const sustainLevel = Math.max(0.001, velocity * p.sustain)
  envelope.gain.setValueAtTime(0.0001, now)
  envelope.gain.linearRampToValueAtTime(velocity, attackEnd)
  envelope.gain.exponentialRampToValueAtTime(sustainLevel, decayEnd)

  osc1.connect(gain1)
  osc2.connect(gain2)
  gain1.connect(voiceFilter)
  gain2.connect(voiceFilter)
  voiceFilter.connect(envelope)
  envelope.connect(masterFilter)
  envelope.connect(delayInput)
  envelope.connect(reverbInput)

  osc1.start(now)
  osc2.start(now)
  voices.set(id, { oscillators, envelope })
}

function noteOff(id) {
  const voice = voices.get(id)
  if (!ctx || !voice) return
  const now = ctx.currentTime
  const release = Math.max(0.05, currentParams.release)
  try {
    voice.envelope.gain.cancelScheduledValues(now)
    voice.envelope.gain.setValueAtTime(
      Math.max(0.0001, voice.envelope.gain.value),
      now
    )
    voice.envelope.gain.exponentialRampToValueAtTime(0.0001, now + release)
    voice.oscillators.forEach((o) => o.stop(now + release + 0.04))
  } catch (e) {}
  voices.delete(id)
}

function allNotesOff() {
  Array.from(voices.keys()).forEach(noteOff)
  Array.from(choirVoices.keys()).forEach(choirOff)
  stopScreamVoices()
}

function playChime(notes) {
  notes.forEach((midi, index) => {
    const id = 'chime-' + midi + '-' + index + '-' + Date.now()
    setTimeout(() => {
      noteOn(midi, id, 0.2)
      setTimeout(() => noteOff(id), 240)
    }, index * 55)
  })
}

function playDischarge() {
  ;[48, 55, 60, 63, 67].forEach((midi) => {
    const id = 'discharge-' + midi + '-' + Date.now()
    noteOn(midi, id, 0.25)
    setTimeout(() => noteOff(id), 480)
  })
}

// ---------- Гром ----------
function thunderClap() {
  if (!ctx || !noise) return
  const now = ctx.currentTime
  const crackSource = ctx.createBufferSource()
  crackSource.buffer = noise.white
  crackSource.loop = true
  const crackFilter = ctx.createBiquadFilter()
  crackFilter.type = 'bandpass'
  crackFilter.frequency.setValueAtTime(1950, now)
  crackFilter.Q.setValueAtTime(1.4, now)
  const crackGain = ctx.createGain()
  crackGain.gain.setValueAtTime(0.0001, now)
  crackGain.gain.linearRampToValueAtTime(0.32, now + 0.006)
  crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065)
  crackSource.connect(crackFilter)
  crackFilter.connect(crackGain)
  crackGain.connect(fieldBus)
  crackSource.start(now)
  crackSource.stop(now + 0.075)

  const start = now + 0.07 + Math.random() * 0.12
  const duration = 3.1 + Math.random() * 1.1
  const rumbleSource = ctx.createBufferSource()
  rumbleSource.buffer = noise.brown
  rumbleSource.loop = true
  const rumbleFilter = ctx.createBiquadFilter()
  rumbleFilter.type = 'lowpass'
  rumbleFilter.frequency.setValueAtTime(440, start)
  rumbleFilter.frequency.exponentialRampToValueAtTime(145, start + 0.55)
  rumbleFilter.frequency.exponentialRampToValueAtTime(64, start + duration)
  const rumbleGain = ctx.createGain()
  rumbleGain.gain.setValueAtTime(0.0001, start)
  rumbleGain.gain.linearRampToValueAtTime(0.95, start + 0.09)
  rumbleGain.gain.exponentialRampToValueAtTime(0.34, start + 0.58)
  rumbleGain.gain.linearRampToValueAtTime(0.72, start + 0.88)
  rumbleGain.gain.exponentialRampToValueAtTime(0.22, start + 1.65)
  rumbleGain.gain.linearRampToValueAtTime(0.42, start + 1.95)
  rumbleGain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  rumbleSource.connect(rumbleFilter)
  rumbleFilter.connect(rumbleGain)
  rumbleGain.connect(fieldBus)
  rumbleSource.start(start)
  rumbleSource.stop(start + duration + 0.05)
}

// ---------- Дождь и Ветер ----------
function stopEngine(engine) {
  if (!engine) return
  engine.cancelled = true
  engine.intervals.forEach(clearInterval)
  engine.timeouts.forEach(clearTimeout)
  engine.sources.forEach((source) => {
    try {
      source.stop()
      source.disconnect()
    } catch (e) {}
  })
  try {
    engine.bus.disconnect()
  } catch (e) {}
}

function setRainMode(mode) {
  if (!ctx) return
  stopEngine(rain)
  rain = null
  if (!mode) return
  const now = ctx.currentTime
  const bus = ctx.createGain()
  bus.gain.setValueAtTime(0.0001, now)
  bus.gain.linearRampToValueAtTime(1.0, now + 0.35)
  bus.connect(fieldBus)
  const engine = {
    cancelled: false,
    sources: [],
    intervals: [],
    timeouts: [],
    bus
  }

  function dropletPing(minFreq, maxFreq, amount, decay) {
    if (engine.cancelled) return
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'sine'
    const f = minFreq + Math.random() * (maxFreq - minFreq)
    osc.frequency.setValueAtTime(f, t)
    osc.frequency.exponentialRampToValueAtTime(f * 1.32, t + decay * 0.7)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(amount, t + 0.0025)
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay)
    osc.connect(g)
    const pan = makePan((Math.random() - 0.5) * 1.4)
    g.connect(pan)
    pan.connect(bus)
    osc.start(t)
    osc.stop(t + decay + 0.01)
  }

  if (mode === 'drizzle') {
    const mist = ctx.createBufferSource()
    mist.buffer = noise.pink
    mist.loop = true
    const highpass = ctx.createBiquadFilter()
    highpass.type = 'highpass'
    highpass.frequency.setValueAtTime(2100, now)
    const band = ctx.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.setValueAtTime(4600, now)
    band.Q.setValueAtTime(0.65, now)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.34, now)
    mist.connect(highpass)
    highpass.connect(band)
    band.connect(gain)
    gain.connect(bus)
    mist.start(now)
    engine.sources.push(mist)
    engine.intervals.push(
      setInterval(() => {
        dropletPing(1950, 4100, 0.028 + Math.random() * 0.02, 0.032)
      }, 160)
    )
  } else {
    const sheet = ctx.createBufferSource()
    sheet.buffer = noise.pink
    sheet.loop = true
    const sheetBand = ctx.createBiquadFilter()
    sheetBand.type = 'bandpass'
    sheetBand.frequency.setValueAtTime(1650, now)
    sheetBand.Q.setValueAtTime(0.42, now)
    const sheetGain = ctx.createGain()
    sheetGain.gain.setValueAtTime(mode === 'thunderstorm' ? 0.68 : 0.62, now)
    sheet.connect(sheetBand)
    sheetBand.connect(sheetGain)
    sheetGain.connect(bus)
    sheet.start(now)
    engine.sources.push(sheet)

    const body = ctx.createBufferSource()
    body.buffer = noise.brown
    body.loop = true
    const bodyLowpass = ctx.createBiquadFilter()
    bodyLowpass.type = 'lowpass'
    bodyLowpass.frequency.setValueAtTime(510, now)
    const bodyGain = ctx.createGain()
    bodyGain.gain.setValueAtTime(mode === 'thunderstorm' ? 0.56 : 0.45, now)
    body.connect(bodyLowpass)
    bodyLowpass.connect(bodyGain)
    bodyGain.connect(bus)
    body.start(now)
    engine.sources.push(body)

    engine.intervals.push(
      setInterval(() => {
        dropletPing(950, 3400, 0.032 + Math.random() * 0.024, 0.026)
      }, 48)
    )
    if (mode === 'thunderstorm') {
      engine.timeouts.push(
        setTimeout(() => {
          if (!engine.cancelled) thunderClap()
        }, 260)
      )
      engine.intervals.push(
        setInterval(() => {
          if (!engine.cancelled) thunderClap()
        }, 6400)
      )
    }
  }
  rain = engine
}

function setStormMode(mode) {
  if (!ctx) return
  stopEngine(storm)
  storm = null
  if (!mode) return
  const now = ctx.currentTime
  const bus = ctx.createGain()
  bus.gain.setValueAtTime(0.0001, now)
  bus.gain.linearRampToValueAtTime(1.0, now + 0.45)
  bus.connect(fieldBus)
  const engine = {
    cancelled: false,
    sources: [],
    intervals: [],
    timeouts: [],
    bus
  }

  function noiseBand(buffer, freq, q, lfoSpeed, lfoDepth, level, output) {
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(freq, now)
    filter.Q.setValueAtTime(q, now)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(level, now)
    source.connect(filter)
    filter.connect(gain)
    gain.connect(output || bus)
    source.start(now)
    engine.sources.push(source)
    if (lfoSpeed) {
      const lfo = ctx.createOscillator()
      lfo.type = 'sine'
      lfo.frequency.setValueAtTime(lfoSpeed, now)
      const depth = ctx.createGain()
      depth.gain.setValueAtTime(lfoDepth, now)
      lfo.connect(depth)
      depth.connect(filter.frequency)
      lfo.start(now)
      engine.sources.push(lfo)
    }
    return gain
  }

  function rumble(freq, level) {
    const source = ctx.createBufferSource()
    source.buffer = noise.brown
    source.loop = true
    const lowpass = ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.setValueAtTime(freq, now)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(level, now)
    source.connect(lowpass)
    lowpass.connect(gain)
    gain.connect(bus)
    source.start(now)
    engine.sources.push(source)
  }

  if (mode === 'hurricane') {
    noiseBand(noise.brown, 175, 1.7, 0.15, 85, 0.88)
    noiseBand(noise.pink, 480, 3.6, 0.24, 210, 0.36)
  } else if (mode === 'tornado') {
    let output = bus
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner()
      const panLfo = ctx.createOscillator()
      panLfo.type = 'sine'
      panLfo.frequency.setValueAtTime(0.54, now)
      const panDepth = ctx.createGain()
      panDepth.gain.setValueAtTime(0.85, now)
      panLfo.connect(panDepth)
      panDepth.connect(panner.pan)
      panner.connect(bus)
      panLfo.start(now)
      engine.sources.push(panLfo)
      output = panner
    }
    noiseBand(noise.pink, 460, 7.4, 0.48, 195, 0.62, output)
    rumble(170, 0.66)
  } else {
    noiseBand(noise.pink, 620, 7.8, 0.18, 265, 0.44)
    noiseBand(noise.pink, 410, 0.95, 0, 0, 0.46)
  }
  storm = engine
}
