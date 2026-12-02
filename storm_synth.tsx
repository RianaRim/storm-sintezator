import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Play, Square, Zap, CloudRain, Wind, RotateCcw } from 'lucide-react'

/**
 * ============================================================================
 * STORM // 01 — MODULAR POLYPHONIC WEB AUDIO SYNTHESIZER & FIELD SOUNDSCAPER
 * ============================================================================
 * Pedagogical Architecture (University Web Audio API Curriculum Pattern):
 *  - MODULE 01: Typography (`NUKLEAR` / `Unbounded` + `IBM Plex Mono`) & Swiss Gallery Tokens
 *  - MODULE 02: Pitch Math, 18-Key QWERTY Map & Disc Preset Configurations
 *  - MODULE 03: `useSynthEngine` Hook (Polyphonic Dual-Osc, Global LPF, 4-Stage ADSR,
 *               Fog Noise, Stereo Tape Delay + Real-World Rain & Storm Engines)
 *  - MODULE 04: `UltramarineAtmosphereCanvas` (Branched Lightning, Live Oscilloscope,
 *               Localized White Fog Pockets & Weather Particle Kinematics)
 *  - MODULE 05: `StochasticUltramarineDisc` (Pixel-by-Pixel `ImageData` Midnight
 *               Ultramarine CD Discs with Grain Dissolve)
 *  - MODULE 06: `RotaryKnob` (Vertical Drag, Scroll Wheel & Double-Click Reset)
 *  - MODULE 07: `FieldAudioModule` (Layerable Rain & Storm Soundscape Controls)
 *  - MODULE 08: `SequencerModule` (8-Step Sequencer with Rotary BPM & Pitch Toggle)
 *  - MODULE 09: `KeyboardModule` (1.5-Octave `C4–F5` Keybed with Glissando & QWERTY)
 *  - MODULE 10: `App` Shell (Airy Swiss Gallery Layout & Live Telemetry)
 * ============================================================================
 */

// ============================================================================
// MODULE 01: TYPOGRAPHY & SWISS GALLERY TOKENS
// ============================================================================

const GALLERY_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Unbounded:wght@600;700;800&display=swap');

  @font-face {
    font-family: 'NUKLEAR';
    src: local('NUKLEAR Regular'),
         local('NUKLEAR-Regular'),
         url('NUKLEAR.otf') format('opentype'),
         url('NUKLEAR-Regular.otf') format('opentype');
    font-weight: 400 900;
    font-style: normal;
    font-display: swap;
  }

  .font-display-wide {
    font-family: 'NUKLEAR', 'Unbounded', sans-serif;
    letter-spacing: -0.02em;
    text-transform: uppercase;
  }

  .font-mono-tech {
    font-family: 'IBM Plex Mono', monospace;
    font-variant-numeric: tabular-nums;
  }

  /* Subtle archival paper grain texture on pure white */
  .gallery-surface {
    background-color: #FFFFFF;
    background-image:
      radial-gradient(rgba(12, 28, 156, 0.028) 1px, transparent 0),
      radial-gradient(rgba(12, 28, 156, 0.018) 1px, transparent 0);
    background-size: 28px 28px, 19px 19px;
    background-position: 0 0, 11px 13px;
  }

  @keyframes discSlowOrbit {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  .disc-orbit-active {
    animation: discSlowOrbit 28s linear infinite;
  }
`

// ============================================================================
// MODULE 02: PITCH MATH, 18-KEY QWERTY MAP & DISC PRESET CONFIGURATIONS
// ============================================================================

const NOTE_NAMES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B'
]

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

function midiToNoteLabel(midi) {
  const name = NOTE_NAMES[midi % 12]
  const octave = Math.floor(midi / 12) - 1
  return `${name}${octave}`
}

const WAVEFORMS = [
  { id: 'sine', label: 'SIN' },
  { id: 'triangle', label: 'TRI' },
  { id: 'sawtooth', label: 'SAW' },
  { id: 'square', label: 'SQR' }
]

const INTERVAL_MODES = [
  { id: 0, label: 'UNISON' },
  { id: 7, label: '5TH' },
  { id: 12, label: 'OCT' }
]

const STEP_PITCH_POOL = [48, 52, 55, 57, 60, 62, 64, 67, 69, 72]

// 1.5-Octave Keyboard (`C4` to `F5` — 11 White Keys + 7 Black Keys)
const KEYBOARD_NOTES = [
  { midi: 60, note: 'C4', keyLabel: 'A', keyCode: 'KeyA', isBlack: false },
  { midi: 61, note: 'C#4', keyLabel: 'W', keyCode: 'KeyW', isBlack: true },
  { midi: 62, note: 'D4', keyLabel: 'S', keyCode: 'KeyS', isBlack: false },
  { midi: 63, note: 'D#4', keyLabel: 'E', keyCode: 'KeyE', isBlack: true },
  { midi: 64, note: 'E4', keyLabel: 'D', keyCode: 'KeyD', isBlack: false },
  { midi: 65, note: 'F4', keyLabel: 'F', keyCode: 'KeyF', isBlack: false },
  { midi: 66, note: 'F#4', keyLabel: 'T', keyCode: 'KeyT', isBlack: true },
  { midi: 67, note: 'G4', keyLabel: 'G', keyCode: 'KeyG', isBlack: false },
  { midi: 68, note: 'G#4', keyLabel: 'Y', keyCode: 'KeyY', isBlack: true },
  { midi: 69, note: 'A4', keyLabel: 'H', keyCode: 'KeyH', isBlack: false },
  { midi: 70, note: 'A#4', keyLabel: 'U', keyCode: 'KeyU', isBlack: true },
  { midi: 71, note: 'B4', keyLabel: 'J', keyCode: 'KeyJ', isBlack: false },
  { midi: 72, note: 'C5', keyLabel: 'K', keyCode: 'KeyK', isBlack: false },
  { midi: 73, note: 'C#5', keyLabel: 'O', keyCode: 'KeyO', isBlack: true },
  { midi: 74, note: 'D5', keyLabel: 'L', keyCode: 'KeyL', isBlack: false },
  { midi: 75, note: 'D#5', keyLabel: 'P', keyCode: 'KeyP', isBlack: true },
  { midi: 76, note: 'E5', keyLabel: ';', keyCode: 'Semicolon', isBlack: false },
  { midi: 77, note: 'F5', keyLabel: "'", keyCode: 'Quote', isBlack: false }
]

const DISC_PRESETS = [
  {
    id: 'BOLT',
    code: '01 // BOLT',
    subtitle: 'SHARP ULTRAMARINE TRANSIENT',
    seed: 107,
    bpm: 122,
    chimeNotes: [60, 67, 72, 76],
    params: {
      v1Wave: 'sawtooth',
      v2Wave: 'square',
      v2Interval: 12,
      detune: 9,
      cutoff: 4800,
      resonance: 4.2,
      fogNoise: 0.16,
      delayMix: 0.3,
      attack: 0.008,
      decay: 0.22,
      sustain: 0.42,
      release: 0.34
    },
    steps: [
      { midi: 60, active: true },
      { midi: 67, active: true },
      { midi: 63, active: false },
      { midi: 72, active: true },
      { midi: 60, active: true },
      { midi: 65, active: false },
      { midi: 67, active: true },
      { midi: 70, active: true }
    ]
  },
  {
    id: 'WHITE FOG',
    code: '02 // WHITE FOG',
    subtitle: 'DIFFUSED MIST & TAPE ECHO',
    seed: 239,
    bpm: 84,
    chimeNotes: [60, 64, 67, 71],
    params: {
      v1Wave: 'sine',
      v2Wave: 'triangle',
      v2Interval: 7,
      detune: 14,
      cutoff: 1280,
      resonance: 2.1,
      fogNoise: 0.62,
      delayMix: 0.56,
      attack: 0.24,
      decay: 0.68,
      sustain: 0.74,
      release: 1.25
    },
    steps: [
      { midi: 60, active: true },
      { midi: 64, active: false },
      { midi: 67, active: true },
      { midi: 71, active: false },
      { midi: 64, active: true },
      { midi: 62, active: false },
      { midi: 60, active: true },
      { midi: 55, active: false }
    ]
  },
  {
    id: 'ISOBAR',
    code: '03 // ISOBAR',
    subtitle: 'SUB-PRESSURE RESONANT PULSE',
    seed: 383,
    bpm: 106,
    chimeNotes: [48, 55, 60, 67],
    params: {
      v1Wave: 'triangle',
      v2Wave: 'sawtooth',
      v2Interval: 0,
      detune: -11,
      cutoff: 2150,
      resonance: 6.4,
      fogNoise: 0.32,
      delayMix: 0.38,
      attack: 0.018,
      decay: 0.34,
      sustain: 0.46,
      release: 0.48
    },
    steps: [
      { midi: 48, active: true },
      { midi: 48, active: true },
      { midi: 55, active: true },
      { midi: 52, active: false },
      { midi: 60, active: true },
      { midi: 57, active: true },
      { midi: 55, active: false },
      { midi: 52, active: true }
    ]
  }
]

// ============================================================================
// MODULE 03: `useSynthEngine` HOOK (POLYPHONIC SYNTH + WEATHER SOUNDSCAPES)
// ============================================================================

function useSynthEngine(
  params,
  { rainMode, stormMode, fieldMix },
  onVisualTrigger
) {
  const [audioState, setAudioState] = useState('suspended')
  const [telemetry, setTelemetry] = useState({
    lastFreq: 261.6,
    peakDb: -60.0,
    rmsEnergy: 0
  })

  const audioCtxRef = useRef(null)
  const masterFilterRef = useRef(null)
  const masterCompressorRef = useRef(null)
  const fieldBusGainRef = useRef(null)
  const noiseBuffersRef = useRef(null)
  const rainEngineRef = useRef(null)
  const stormEngineRef = useRef(null)
  const fogGainRef = useRef(null)
  const delayWetGainRef = useRef(null)
  const analyserRef = useRef(null)
  const activeVoicesRef = useRef(new Map())

  const paramsRef = useRef(params)
  paramsRef.current = params
  const fieldMixRef = useRef(fieldMix)
  fieldMixRef.current = fieldMix
  const onVisualTriggerRef = useRef(onVisualTrigger)
  onVisualTriggerRef.current = onVisualTrigger

  const initAudio = useCallback(async () => {
    try {
      if (!audioCtxRef.current) {
        const AudioContextClass =
          window.AudioContext || window.webkitAudioContext
        const ctx = new AudioContextClass()
        audioCtxRef.current = ctx

        // Global Lowpass Filter
        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(
          paramsRef.current.cutoff,
          ctx.currentTime
        )
        filter.Q.setValueAtTime(paramsRef.current.resonance, ctx.currentTime)
        masterFilterRef.current = filter

        // Master Dynamics Compressor
        const compressor = ctx.createDynamicsCompressor()
        compressor.threshold.setValueAtTime(-14, ctx.currentTime)
        compressor.knee.setValueAtTime(16, ctx.currentTime)
        compressor.ratio.setValueAtTime(5.0, ctx.currentTime)
        compressor.attack.setValueAtTime(0.005, ctx.currentTime)
        compressor.release.setValueAtTime(0.22, ctx.currentTime)
        masterCompressorRef.current = compressor

        // Field Audio Bus (Rain & Storm Soundscapes)
        const fieldBus = ctx.createGain()
        fieldBus.gain.setValueAtTime(fieldMixRef.current, ctx.currentTime)
        fieldBus.connect(compressor)
        fieldBusGainRef.current = fieldBus

        // Generate White, Pink, and Brown Noise Buffers
        const bufLen = ctx.sampleRate * 4
        const whiteBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate)
        const pinkBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate)
        const brownBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate)

        const wOut = whiteBuf.getChannelData(0)
        const pOut = pinkBuf.getChannelData(0)
        const bOut = brownBuf.getChannelData(0)

        let b0 = 0,
          b1 = 0,
          b2 = 0,
          b3 = 0,
          b4 = 0,
          b5 = 0,
          b6 = 0
        let lastBrown = 0

        for (let i = 0; i < bufLen; i++) {
          const white = Math.random() * 2 - 1
          wOut[i] = white * 0.55

          b0 = 0.99886 * b0 + white * 0.0555179
          b1 = 0.99332 * b1 + white * 0.0750759
          b2 = 0.969 * b2 + white * 0.153852
          b3 = 0.8665 * b3 + white * 0.3104856
          b4 = 0.55 * b4 + white * 0.5329522
          b5 = -0.7616 * b5 - white * 0.016898
          pOut[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.085
          b6 = white * 0.115926

          lastBrown = (lastBrown + 0.024 * white) / 1.024
          bOut[i] = lastBrown * 2.5
        }

        const fadeSamples = 2048
        for (let i = 0; i < fadeSamples; i++) {
          const t = i / fadeSamples
          const tailIdx = bufLen - fadeSamples + i
          wOut[tailIdx] = wOut[tailIdx] * (1 - t) + wOut[i] * t
          pOut[tailIdx] = pOut[tailIdx] * (1 - t) + pOut[i] * t
          bOut[tailIdx] = bOut[tailIdx] * (1 - t) + bOut[i] * t
        }

        noiseBuffersRef.current = { whiteBuf, pinkBuf, brownBuf }

        // Analyser Node for Live Oscilloscope & Telemetry
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 512
        analyser.smoothingTimeConstant = 0.82
        analyserRef.current = analyser

        // Stereo Tape Delay Network
        const delayNode = ctx.createDelay(1.5)
        delayNode.delayTime.setValueAtTime(0.35, ctx.currentTime)

        const delayFeedback = ctx.createGain()
        delayFeedback.gain.setValueAtTime(0.42, ctx.currentTime)

        const delayTone = ctx.createBiquadFilter()
        delayTone.type = 'lowpass'
        delayTone.frequency.setValueAtTime(2600, ctx.currentTime)

        const delayWet = ctx.createGain()
        delayWet.gain.setValueAtTime(
          paramsRef.current.delayMix * 0.45,
          ctx.currentTime
        )
        delayWetGainRef.current = delayWet

        delayNode.connect(delayTone)
        delayTone.connect(delayFeedback)
        delayFeedback.connect(delayNode)
        delayTone.connect(delayWet)
        delayWet.connect(filter)

        filter._delayInput = delayNode

        // Continuous Atmospheric Fog Noise Generator
        const fogSource = ctx.createBufferSource()
        fogSource.buffer = pinkBuf
        fogSource.loop = true

        const fogFilter = ctx.createBiquadFilter()
        fogFilter.type = 'bandpass'
        fogFilter.frequency.setValueAtTime(920, ctx.currentTime)
        fogFilter.Q.setValueAtTime(0.7, ctx.currentTime)

        const fogGain = ctx.createGain()
        fogGain.gain.setValueAtTime(
          paramsRef.current.fogNoise * 0.28,
          ctx.currentTime
        )
        fogGainRef.current = fogGain

        fogSource.connect(fogFilter)
        fogFilter.connect(fogGain)
        fogGain.connect(filter)
        fogSource.start()

        filter.connect(compressor)
        compressor.connect(analyser)
        analyser.connect(ctx.destination)
      }

      if (audioCtxRef.current.state === 'suspended') {
        await audioCtxRef.current.resume()
      }
      setAudioState(audioCtxRef.current.state)
      return audioCtxRef.current
    } catch (err) {
      console.error('Web Audio initialization error:', err)
      return null
    }
  }, [])

  // Synchronize Synth & Field Parameters
  useEffect(() => {
    const ctx = audioCtxRef.current
    if (!ctx) return
    const now = ctx.currentTime

    if (masterFilterRef.current) {
      masterFilterRef.current.frequency.setTargetAtTime(
        params.cutoff,
        now,
        0.02
      )
      masterFilterRef.current.Q.setTargetAtTime(params.resonance, now, 0.02)
    }
    if (fogGainRef.current) {
      fogGainRef.current.gain.setTargetAtTime(params.fogNoise * 0.28, now, 0.04)
    }
    if (delayWetGainRef.current) {
      delayWetGainRef.current.gain.setTargetAtTime(
        params.delayMix * 0.45,
        now,
        0.04
      )
    }
    if (fieldBusGainRef.current) {
      fieldBusGainRef.current.gain.setTargetAtTime(fieldMix, now, 0.04)
    }
  }, [
    params.cutoff,
    params.resonance,
    params.fogNoise,
    params.delayMix,
    fieldMix
  ])

  // Procedural Thunder Clap + Electrostatic Crackle + Visual Lightning Strike
  const triggerThunderClap = useCallback(async () => {
    const ctx = await initAudio()
    if (!ctx || !fieldBusGainRef.current || !noiseBuffersRef.current) return

    const now = ctx.currentTime
    const { whiteBuf, brownBuf } = noiseBuffersRef.current

    if (onVisualTriggerRef.current) {
      onVisualTriggerRef.current({
        midi: 52 + Math.floor(Math.random() * 18),
        intensity: 1.0,
        isThunder: true
      })
    }

    // Electrostatic crackle transient
    const crackSrc = ctx.createBufferSource()
    crackSrc.buffer = whiteBuf
    crackSrc.loop = true

    const crackFilter = ctx.createBiquadFilter()
    crackFilter.type = 'bandpass'
    crackFilter.frequency.setValueAtTime(1950, now)
    crackFilter.Q.setValueAtTime(1.4, now)

    const crackGain = ctx.createGain()
    crackGain.gain.setValueAtTime(0.0001, now)
    crackGain.gain.linearRampToValueAtTime(0.32, now + 0.006)
    crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065)

    crackSrc.connect(crackFilter)
    crackFilter.connect(crackGain)
    crackGain.connect(fieldBusGainRef.current)
    crackSrc.start(now)
    crackSrc.stop(now + 0.075)

    // Multi-stage rolling thunder rumble
    const tStart = now + 0.07 + Math.random() * 0.12
    const duration = 3.1 + Math.random() * 1.1

    const thunderSrc = ctx.createBufferSource()
    thunderSrc.buffer = brownBuf
    thunderSrc.loop = true

    const thunderFilter = ctx.createBiquadFilter()
    thunderFilter.type = 'lowpass'
    thunderFilter.frequency.setValueAtTime(440, tStart)
    thunderFilter.frequency.exponentialRampToValueAtTime(145, tStart + 0.55)
    thunderFilter.frequency.exponentialRampToValueAtTime(64, tStart + duration)

    const thunderGain = ctx.createGain()
    thunderGain.gain.setValueAtTime(0.0001, tStart)
    thunderGain.gain.linearRampToValueAtTime(0.95, tStart + 0.09)
    thunderGain.gain.exponentialRampToValueAtTime(0.34, tStart + 0.58)
    thunderGain.gain.linearRampToValueAtTime(0.72, tStart + 0.88)
    thunderGain.gain.exponentialRampToValueAtTime(0.22, tStart + 1.65)
    thunderGain.gain.linearRampToValueAtTime(0.42, tStart + 1.95)
    thunderGain.gain.exponentialRampToValueAtTime(0.0001, tStart + duration)

    thunderSrc.connect(thunderFilter)
    thunderFilter.connect(thunderGain)
    thunderGain.connect(fieldBusGainRef.current)
    thunderSrc.start(tStart)
    thunderSrc.stop(tStart + duration + 0.05)
  }, [initAudio])

  // Procedural Rain Engine (`drizzle` / `downpour` / `thunderstorm`)
  useEffect(() => {
    let cancelled = false

    const cleanupRain = () => {
      if (!rainEngineRef.current) return
      const { sources, intervals, timeouts, bus } = rainEngineRef.current
      intervals.forEach((id) => clearInterval(id))
      timeouts.forEach((id) => clearTimeout(id))
      sources.forEach((src) => {
        try {
          src.stop()
          src.disconnect()
        } catch (_) {}
      })
      if (bus) {
        try {
          bus.disconnect()
        } catch (_) {}
      }
      rainEngineRef.current = null
    }

    if (!rainMode) {
      cleanupRain()
      return
    }

    ;(async () => {
      const ctx = await initAudio()
      if (
        cancelled ||
        !ctx ||
        !fieldBusGainRef.current ||
        !noiseBuffersRef.current
      ) {
        return
      }

      cleanupRain()
      const now = ctx.currentTime
      const { pinkBuf, brownBuf } = noiseBuffersRef.current

      const rainBus = ctx.createGain()
      rainBus.gain.setValueAtTime(0.0001, now)
      rainBus.gain.linearRampToValueAtTime(1.0, now + 0.35)
      rainBus.connect(fieldBusGainRef.current)

      const sources = []
      const intervals = []
      const timeouts = []

      const scheduleDropletPing = (minFreq, maxFreq, gainAmt, decaySec) => {
        if (!audioCtxRef.current || cancelled) return
        const t = audioCtxRef.current.currentTime
        const osc = audioCtxRef.current.createOscillator()
        const g = audioCtxRef.current.createGain()
        osc.type = 'sine'
        const f = minFreq + Math.random() * (maxFreq - minFreq)
        osc.frequency.setValueAtTime(f, t)
        osc.frequency.exponentialRampToValueAtTime(f * 1.32, t + decaySec * 0.7)

        g.gain.setValueAtTime(0.0001, t)
        g.gain.linearRampToValueAtTime(gainAmt, t + 0.0025)
        g.gain.exponentialRampToValueAtTime(0.0001, t + decaySec)

        osc.connect(g)
        if (typeof audioCtxRef.current.createStereoPanner === 'function') {
          const pan = audioCtxRef.current.createStereoPanner()
          pan.pan.setValueAtTime((Math.random() - 0.5) * 1.4, t)
          g.connect(pan)
          pan.connect(rainBus)
        } else {
          g.connect(rainBus)
        }

        osc.start(t)
        osc.stop(t + decaySec + 0.01)
      }

      if (rainMode === 'drizzle') {
        const mistSrc = ctx.createBufferSource()
        mistSrc.buffer = pinkBuf
        mistSrc.loop = true

        const highShelf = ctx.createBiquadFilter()
        highShelf.type = 'highpass'
        highShelf.frequency.setValueAtTime(2100, now)

        const mistBand = ctx.createBiquadFilter()
        mistBand.type = 'bandpass'
        mistBand.frequency.setValueAtTime(4600, now)
        mistBand.Q.setValueAtTime(0.65, now)

        const mistGain = ctx.createGain()
        mistGain.gain.setValueAtTime(0.34, now)

        mistSrc.connect(highShelf)
        highShelf.connect(mistBand)
        mistBand.connect(mistGain)
        mistGain.connect(rainBus)
        mistSrc.start(now)
        sources.push(mistSrc)

        const dropId = setInterval(() => {
          scheduleDropletPing(1950, 4100, 0.028 + Math.random() * 0.02, 0.032)
        }, 160)
        intervals.push(dropId)
      } else if (rainMode === 'downpour' || rainMode === 'thunderstorm') {
        const sheetSrc = ctx.createBufferSource()
        sheetSrc.buffer = pinkBuf
        sheetSrc.loop = true

        const sheetBand = ctx.createBiquadFilter()
        sheetBand.type = 'bandpass'
        sheetBand.frequency.setValueAtTime(1650, now)
        sheetBand.Q.setValueAtTime(0.42, now)

        const sheetGain = ctx.createGain()
        sheetGain.gain.setValueAtTime(
          rainMode === 'thunderstorm' ? 0.68 : 0.62,
          now
        )

        sheetSrc.connect(sheetBand)
        sheetBand.connect(sheetGain)
        sheetGain.connect(rainBus)
        sheetSrc.start(now)
        sources.push(sheetSrc)

        const bodySrc = ctx.createBufferSource()
        bodySrc.buffer = brownBuf
        bodySrc.loop = true

        const bodyLp = ctx.createBiquadFilter()
        bodyLp.type = 'lowpass'
        bodyLp.frequency.setValueAtTime(510, now)

        const bodyGain = ctx.createGain()
        bodyGain.gain.setValueAtTime(
          rainMode === 'thunderstorm' ? 0.56 : 0.45,
          now
        )

        bodySrc.connect(bodyLp)
        bodyLp.connect(bodyGain)
        bodyGain.connect(rainBus)
        bodySrc.start(now)
        sources.push(bodySrc)

        const granId = setInterval(() => {
          scheduleDropletPing(950, 3400, 0.032 + Math.random() * 0.024, 0.026)
        }, 48)
        intervals.push(granId)

        if (rainMode === 'thunderstorm') {
          const initialId = setTimeout(() => {
            if (!cancelled) triggerThunderClap()
          }, 260)
          timeouts.push(initialId)

          const thunderLoopId = setInterval(() => {
            if (!cancelled) triggerThunderClap()
          }, 6400)
          intervals.push(thunderLoopId)
        }
      }

      rainEngineRef.current = { sources, intervals, timeouts, bus: rainBus }
    })()

    return () => {
      cancelled = true
      cleanupRain()
    }
  }, [rainMode, initAudio, triggerThunderClap])

  // Procedural Storm Engine (`hurricane` / `tornado` / `wind`)
  useEffect(() => {
    let cancelled = false

    const cleanupStorm = () => {
      if (!stormEngineRef.current) return
      const { sources, bus } = stormEngineRef.current
      sources.forEach((src) => {
        try {
          src.stop()
          src.disconnect()
        } catch (_) {}
      })
      if (bus) {
        try {
          bus.disconnect()
        } catch (_) {}
      }
      stormEngineRef.current = null
    }

    if (!stormMode) {
      cleanupStorm()
      return
    }

    ;(async () => {
      const ctx = await initAudio()
      if (
        cancelled ||
        !ctx ||
        !fieldBusGainRef.current ||
        !noiseBuffersRef.current
      ) {
        return
      }

      cleanupStorm()
      const now = ctx.currentTime
      const { pinkBuf, brownBuf } = noiseBuffersRef.current

      const stormBus = ctx.createGain()
      stormBus.gain.setValueAtTime(0.0001, now)
      stormBus.gain.linearRampToValueAtTime(1.0, now + 0.45)
      stormBus.connect(fieldBusGainRef.current)

      const sources = []

      if (stormMode === 'hurricane') {
        const galeSrc = ctx.createBufferSource()
        galeSrc.buffer = brownBuf
        galeSrc.loop = true

        const galeFilter = ctx.createBiquadFilter()
        galeFilter.type = 'bandpass'
        galeFilter.frequency.setValueAtTime(175, now)
        galeFilter.Q.setValueAtTime(1.7, now)

        const galeLfo = ctx.createOscillator()
        galeLfo.type = 'sine'
        galeLfo.frequency.setValueAtTime(0.15, now)
        const galeLfoDepth = ctx.createGain()
        galeLfoDepth.gain.setValueAtTime(85, now)
        galeLfo.connect(galeLfoDepth)
        galeLfoDepth.connect(galeFilter.frequency)

        const galeGain = ctx.createGain()
        galeGain.gain.setValueAtTime(0.88, now)

        galeSrc.connect(galeFilter)
        galeFilter.connect(galeGain)
        galeGain.connect(stormBus)
        galeSrc.start(now)
        galeLfo.start(now)
        sources.push(galeSrc, galeLfo)

        const gustSrc = ctx.createBufferSource()
        gustSrc.buffer = pinkBuf
        gustSrc.loop = true

        const gustFilter = ctx.createBiquadFilter()
        gustFilter.type = 'bandpass'
        gustFilter.frequency.setValueAtTime(480, now)
        gustFilter.Q.setValueAtTime(3.6, now)

        const gustLfo = ctx.createOscillator()
        gustLfo.type = 'sine'
        gustLfo.frequency.setValueAtTime(0.24, now)
        const gustLfoDepth = ctx.createGain()
        gustLfoDepth.gain.setValueAtTime(210, now)
        gustLfo.connect(gustLfoDepth)
        gustLfoDepth.connect(gustFilter.frequency)

        const gustGain = ctx.createGain()
        gustGain.gain.setValueAtTime(0.36, now)

        gustSrc.connect(gustFilter)
        gustFilter.connect(gustGain)
        gustGain.connect(stormBus)
        gustSrc.start(now)
        gustLfo.start(now)
        sources.push(gustSrc, gustLfo)
      } else if (stormMode === 'tornado') {
        const vortexSrc = ctx.createBufferSource()
        vortexSrc.buffer = pinkBuf
        vortexSrc.loop = true

        const vortexFilter = ctx.createBiquadFilter()
        vortexFilter.type = 'bandpass'
        vortexFilter.frequency.setValueAtTime(460, now)
        vortexFilter.Q.setValueAtTime(7.4, now)

        const swirlLfo = ctx.createOscillator()
        swirlLfo.type = 'sine'
        swirlLfo.frequency.setValueAtTime(0.48, now)
        const swirlDepth = ctx.createGain()
        swirlDepth.gain.setValueAtTime(195, now)
        swirlLfo.connect(swirlDepth)
        swirlDepth.connect(vortexFilter.frequency)

        const vortexGain = ctx.createGain()
        vortexGain.gain.setValueAtTime(0.62, now)

        vortexSrc.connect(vortexFilter)
        vortexFilter.connect(vortexGain)

        if (typeof ctx.createStereoPanner === 'function') {
          const panner = ctx.createStereoPanner()
          const panLfo = ctx.createOscillator()
          panLfo.type = 'sine'
          panLfo.frequency.setValueAtTime(0.54, now)
          const panDepth = ctx.createGain()
          panDepth.gain.setValueAtTime(0.85, now)
          panLfo.connect(panDepth)
          panDepth.connect(panner.pan)
          vortexGain.connect(panner)
          panner.connect(stormBus)
          panLfo.start(now)
          sources.push(panLfo)
        } else {
          vortexGain.connect(stormBus)
        }

        vortexSrc.start(now)
        swirlLfo.start(now)
        sources.push(vortexSrc, swirlLfo)

        const funnelSrc = ctx.createBufferSource()
        funnelSrc.buffer = brownBuf
        funnelSrc.loop = true

        const funnelLp = ctx.createBiquadFilter()
        funnelLp.type = 'lowpass'
        funnelLp.frequency.setValueAtTime(170, now)

        const funnelGain = ctx.createGain()
        funnelGain.gain.setValueAtTime(0.66, now)

        funnelSrc.connect(funnelLp)
        funnelLp.connect(funnelGain)
        funnelGain.connect(stormBus)
        funnelSrc.start(now)
        sources.push(funnelSrc)
      } else if (stormMode === 'wind') {
        const windSrc = ctx.createBufferSource()
        windSrc.buffer = pinkBuf
        windSrc.loop = true

        const windFilter = ctx.createBiquadFilter()
        windFilter.type = 'bandpass'
        windFilter.frequency.setValueAtTime(620, now)
        windFilter.Q.setValueAtTime(7.8, now)

        const windLfo = ctx.createOscillator()
        windLfo.type = 'sine'
        windLfo.frequency.setValueAtTime(0.18, now)
        const windDepth = ctx.createGain()
        windDepth.gain.setValueAtTime(265, now)
        windLfo.connect(windDepth)
        windDepth.connect(windFilter.frequency)

        const windGain = ctx.createGain()
        windGain.gain.setValueAtTime(0.44, now)

        windSrc.connect(windFilter)
        windFilter.connect(windGain)
        windGain.connect(stormBus)
        windSrc.start(now)
        windLfo.start(now)
        sources.push(windSrc, windLfo)

        const airSrc = ctx.createBufferSource()
        airSrc.buffer = pinkBuf
        airSrc.loop = true

        const airBand = ctx.createBiquadFilter()
        airBand.type = 'bandpass'
        airBand.frequency.setValueAtTime(410, now)
        airBand.Q.setValueAtTime(0.95, now)

        const airGain = ctx.createGain()
        airGain.gain.setValueAtTime(0.46, now)

        airSrc.connect(airBand)
        airBand.connect(airGain)
        airGain.connect(stormBus)
        airSrc.start(now)
        sources.push(airSrc)
      }

      stormEngineRef.current = { sources, bus: stormBus }
    })()

    return () => {
      cancelled = true
      cleanupStorm()
    }
  }, [stormMode, initAudio])

  // Live Peak dB & RMS Energy Telemetry Polling
  useEffect(() => {
    let rafId
    const data = new Uint8Array(256)

    const pollMeter = () => {
      if (analyserRef.current && audioState === 'running') {
        analyserRef.current.getByteTimeDomainData(data)
        let peak = 0
        let sumSq = 0
        for (let i = 0; i < data.length; i++) {
          const amp = Math.abs((data[i] - 128) / 128)
          if (amp > peak) peak = amp
          sumSq += amp * amp
        }
        const rms = Math.sqrt(sumSq / data.length)
        const db = peak > 0.0005 ? 20 * Math.log10(peak) : -60
        setTelemetry((prev) => ({
          ...prev,
          peakDb: Number(Math.max(-60, db).toFixed(1)),
          rmsEnergy: rms
        }))
      }
      rafId = requestAnimationFrame(pollMeter)
    }

    rafId = requestAnimationFrame(pollMeter)
    return () => cancelAnimationFrame(rafId)
  }, [audioState])

  const triggerNoteOn = useCallback(
    async (midi, voiceId, options = {}) => {
      const ctx = await initAudio()
      if (!ctx || !masterFilterRef.current) return

      if (activeVoicesRef.current.has(voiceId)) {
        const prev = activeVoicesRef.current.get(voiceId)
        try {
          prev.osc1.stop()
          prev.osc2.stop()
        } catch (_) {}
        activeVoicesRef.current.delete(voiceId)
      }

      const p = paramsRef.current
      const now = ctx.currentTime
      const baseFreq = midiToFreq(midi)
      const v2Freq = midiToFreq(midi + (p.v2Interval || 0))
      const velocity = options.velocity ?? 0.4

      const osc1 = ctx.createOscillator()
      osc1.type = p.v1Wave
      osc1.frequency.setValueAtTime(baseFreq, now)

      const osc2 = ctx.createOscillator()
      osc2.type = p.v2Wave
      osc2.frequency.setValueAtTime(v2Freq, now)
      osc2.detune.setValueAtTime(p.detune, now)

      const gain1 = ctx.createGain()
      const gain2 = ctx.createGain()
      gain1.gain.setValueAtTime(0.65, now)
      gain2.gain.setValueAtTime(0.65, now)

      const envGain = ctx.createGain()
      const attackEnd = now + Math.max(0.005, p.attack)
      const decayEnd = attackEnd + Math.max(0.02, p.decay)
      const sustainLevel = Math.max(0.001, velocity * p.sustain)

      envGain.gain.setValueAtTime(0.0001, now)
      envGain.gain.linearRampToValueAtTime(velocity, attackEnd)
      envGain.gain.exponentialRampToValueAtTime(sustainLevel, decayEnd)

      osc1.connect(gain1)
      osc2.connect(gain2)
      gain1.connect(envGain)
      gain2.connect(envGain)

      envGain.connect(masterFilterRef.current)
      if (masterFilterRef.current._delayInput) {
        envGain.connect(masterFilterRef.current._delayInput)
      }

      osc1.start(now)
      osc2.start(now)

      activeVoicesRef.current.set(voiceId, { osc1, osc2, envGain })
      setTelemetry((prev) => ({
        ...prev,
        lastFreq: Number(baseFreq.toFixed(1))
      }))

      if (onVisualTriggerRef.current) {
        onVisualTriggerRef.current({
          midi,
          intensity: options.intensity ?? 0.85
        })
      }
    },
    [initAudio]
  )

  const triggerNoteOff = useCallback((voiceId) => {
    const ctx = audioCtxRef.current
    const voice = activeVoicesRef.current.get(voiceId)
    if (!ctx || !voice) return

    const now = ctx.currentTime
    const releaseTime = Math.max(0.05, paramsRef.current.release)

    try {
      voice.envGain.gain.cancelScheduledValues(now)
      voice.envGain.gain.setValueAtTime(
        Math.max(0.0001, voice.envGain.gain.value),
        now
      )
      voice.envGain.gain.exponentialRampToValueAtTime(0.0001, now + releaseTime)
      voice.osc1.stop(now + releaseTime + 0.03)
      voice.osc2.stop(now + releaseTime + 0.03)
    } catch (_) {}

    activeVoicesRef.current.delete(voiceId)
  }, [])

  const playDiscSelection = useCallback(
    async (chimeNotes = [60, 67, 72, 76]) => {
      await initAudio()
      chimeNotes.forEach((midi, idx) => {
        const id = `disc-chime-${midi}-${idx}-${Date.now()}`
        setTimeout(() => {
          triggerNoteOn(midi, id, { velocity: 0.2, intensity: 0.72 })
          setTimeout(() => triggerNoteOff(id), 240)
        }, idx * 55)
      })
    },
    [initAudio, triggerNoteOn, triggerNoteOff]
  )

  const triggerStormDischarge = useCallback(async () => {
    await initAudio()
    const chord = [48, 55, 60, 63, 67]
    chord.forEach((midi, idx) => {
      const id = `discharge-${midi}-${Date.now()}`
      triggerNoteOn(midi, id, {
        velocity: 0.25,
        intensity: idx === 0 ? 1.0 : 0.65
      })
      setTimeout(() => triggerNoteOff(id), 480)
    })
  }, [initAudio, triggerNoteOn, triggerNoteOff])

  return {
    audioState,
    initAudio,
    triggerNoteOn,
    triggerNoteOff,
    triggerThunderClap,
    triggerStormDischarge,
    playDiscSelection,
    telemetry,
    analyserRef
  }
}

// ============================================================================
// MODULE 04: `UltramarineAtmosphereCanvas` (LIGHTNING, FOG POCKETS & WEATHER)
// ============================================================================

function buildLightningSegments(x1, y1, x2, y2, displace, detail = 5) {
  let points = [
    { x: x1, y: y1 },
    { x: x2, y: y2 }
  ]
  let currDisplace = displace

  for (let iter = 0; iter < detail; iter++) {
    const nextPoints = [points[0]]
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i]
      const p2 = points[i + 1]
      const midX = (p1.x + p2.x) * 0.5
      const midY = (p1.y + p2.y) * 0.5
      const dx = p2.x - p1.x
      const dy = p2.y - p1.y
      const len = Math.hypot(dx, dy) || 1
      const nx = -dy / len
      const ny = dx / len
      const offset = (Math.random() - 0.5) * 2 * currDisplace
      nextPoints.push({
        x: midX + nx * offset,
        y: midY + ny * offset
      })
      nextPoints.push(p2)
    }
    points = nextPoints
    currDisplace *= 0.54
  }

  return points
}

function UltramarineAtmosphereCanvas({
  analyserRef,
  fogNoise,
  rainMode,
  stormMode,
  telemetry,
  onTriggerDischarge,
  onRegisterTrigger
}) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const boltsRef = useRef([])
  const raindropsRef = useRef([])
  const windStreaksRef = useRef([])
  const vortexPhaseRef = useRef(0)

  const fogRef = useRef(fogNoise)
  fogRef.current = fogNoise
  const rainRef = useRef(rainMode)
  rainRef.current = rainMode
  const stormRef = useRef(stormMode)
  stormRef.current = stormMode

  const spawnLightning = useCallback(
    ({ midi = 64, intensity = 0.9, targetX = null, targetY = null } = {}) => {
      const container = containerRef.current
      const w = container ? container.clientWidth : 960
      const h = container ? container.clientHeight : 260

      const normPitch = Math.min(1, Math.max(0, (midi - 48) / 30))
      const startX =
        targetX !== null
          ? targetX + (Math.random() - 0.5) * 90
          : w * (0.18 + normPitch * 0.64)
      const startY = 8
      const endX =
        targetX !== null ? targetX : startX + (Math.random() - 0.5) * (w * 0.28)
      const endY =
        targetY !== null ? targetY : h * (0.78 + Math.random() * 0.18)

      const mainPath = buildLightningSegments(
        startX,
        startY,
        endX,
        endY,
        36 * intensity,
        5
      )

      // Generate secondary forks along the primary bolt
      const branches = []
      const branchCount = 2 + Math.floor(Math.random() * 2)
      for (let b = 0; b < branchCount; b++) {
        const idx = Math.floor(
          mainPath.length * (0.22 + b * 0.22 + Math.random() * 0.12)
        )
        const origin = mainPath[Math.min(mainPath.length - 1, idx)]
        if (origin) {
          const dir = Math.random() > 0.5 ? 1 : -1
          const bx = origin.x + dir * (40 + Math.random() * 85)
          const by = origin.y + (35 + Math.random() * 65)
          branches.push(
            buildLightningSegments(origin.x, origin.y, bx, by, 14, 4)
          )
        }
      }

      boltsRef.current.push({
        mainPath,
        branches,
        alpha: Math.min(1, 0.78 + intensity * 0.22),
        decay: 0.024,
        width: 1.9 + intensity * 1.2
      })

      if (boltsRef.current.length > 6) {
        boltsRef.current.shift()
      }
    },
    []
  )

  useEffect(() => {
    if (onRegisterTrigger) {
      onRegisterTrigger(spawnLightning)
    }
  }, [onRegisterTrigger, spawnLightning])

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = container.getBoundingClientRect()
      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Initialize weather particles
      raindropsRef.current = Array.from({ length: 85 }, () => ({
        x: Math.random() * rect.width,
        y: Math.random() * rect.height,
        len: 10 + Math.random() * 18,
        speed: 5 + Math.random() * 7
      }))

      windStreaksRef.current = Array.from({ length: 18 }, () => ({
        x: Math.random() * rect.width,
        y: 24 + Math.random() * (rect.height - 48),
        len: 70 + Math.random() * 130,
        speed: 3.5 + Math.random() * 5.5,
        amp: 6 + Math.random() * 12,
        phase: Math.random() * Math.PI * 2
      }))
    }

    handleResize()
    window.addEventListener('resize', handleResize)

    // Seed an initial graceful ultramarine lightning bolt on load
    spawnLightning({ midi: 64, intensity: 0.85 })

    const waveData = new Uint8Array(256)
    let rafId

    const renderFrame = () => {
      const w = container.clientWidth || 960
      const h = container.clientHeight || 260
      ctx.clearRect(0, 0, w, h)

      // 1. Subtle Architectural Coordinate Grid Lines
      ctx.save()
      ctx.strokeStyle = 'rgba(12, 28, 156, 0.06)'
      ctx.lineWidth = 1
      for (let gx = 120; gx < w; gx += 120) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, h)
        ctx.stroke()
      }
      ctx.beginPath()
      ctx.moveTo(0, h * 0.5)
      ctx.lineTo(w, h * 0.5)
      ctx.stroke()
      ctx.restore()

      // 2. Live Audio-Reactive Oscilloscope Trace
      ctx.save()
      ctx.beginPath()
      ctx.strokeStyle = 'rgba(12, 28, 156, 0.28)'
      ctx.lineWidth = 1.25
      if (analyserRef.current) {
        analyserRef.current.getByteTimeDomainData(waveData)
        const sliceW = w / waveData.length
        for (let i = 0; i < waveData.length; i++) {
          const v = (waveData[i] - 128) / 128
          const y = h * 0.5 + v * (h * 0.36)
          const x = i * sliceW
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
      } else {
        ctx.moveTo(0, h * 0.5)
        ctx.lineTo(w, h * 0.5)
      }
      ctx.stroke()
      ctx.restore()

      // 3. Weather Visual Overlays (Rain Streaks / Wind Streamlines / Tornado Vortex)
      const activeRain = rainRef.current
      if (activeRain) {
        const count =
          activeRain === 'drizzle' ? 32 : activeRain === 'downpour' ? 68 : 85
        const speedMult =
          activeRain === 'drizzle'
            ? 0.65
            : activeRain === 'downpour'
              ? 1.15
              : 1.4
        const slant = stormRef.current ? -4.5 : -1.8

        ctx.save()
        ctx.strokeStyle =
          activeRain === 'drizzle'
            ? 'rgba(12, 28, 156, 0.16)'
            : 'rgba(12, 28, 156, 0.28)'
        ctx.lineWidth = activeRain === 'drizzle' ? 0.9 : 1.2
        for (let i = 0; i < count; i++) {
          const d = raindropsRef.current[i]
          if (!d) continue
          ctx.beginPath()
          ctx.moveTo(d.x, d.y)
          ctx.lineTo(d.x + slant, d.y + d.len)
          ctx.stroke()

          d.y += d.speed * speedMult
          d.x += slant * 0.5
          if (d.y > h) {
            d.y = -d.len
            d.x = Math.random() * w
          }
          if (d.x < 0) d.x += w
        }
        ctx.restore()
      }

      const activeStorm = stormRef.current
      if (activeStorm === 'wind' || activeStorm === 'hurricane') {
        const count = activeStorm === 'hurricane' ? 18 : 10
        const mult = activeStorm === 'hurricane' ? 1.75 : 1.0

        ctx.save()
        ctx.strokeStyle = 'rgba(21, 44, 224, 0.22)'
        ctx.lineWidth = 1.1
        for (let i = 0; i < count; i++) {
          const s = windStreaksRef.current[i]
          if (!s) continue
          ctx.beginPath()
          for (let px = 0; px <= s.len; px += 12) {
            const wy =
              s.y +
              Math.sin(px * 0.03 + s.phase + vortexPhaseRef.current) * s.amp
            if (px === 0) ctx.moveTo(s.x + px, wy)
            else ctx.lineTo(s.x + px, wy)
          }
          ctx.stroke()

          s.x += s.speed * mult
          if (s.x > w + 40) {
            s.x = -s.len - 20
            s.y = 20 + Math.random() * (h - 40)
          }
        }
        ctx.restore()
      } else if (activeStorm === 'tornado') {
        vortexPhaseRef.current += 0.055
        const cx = w * 0.52 + Math.sin(vortexPhaseRef.current * 0.35) * 65

        ctx.save()
        ctx.strokeStyle = 'rgba(12, 28, 156, 0.24)'
        ctx.lineWidth = 1.15
        for (let ring = 0; ring < 9; ring++) {
          const t = ring / 8
          const ry = 26 + t * (h - 46)
          const rx = 18 + (1 - t) * 72
          const sway =
            Math.sin(vortexPhaseRef.current + ring * 0.7) * (12 * (1 - t) + 4)
          ctx.beginPath()
          ctx.ellipse(cx + sway, ry, rx, 7, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.restore()
      }

      // 4. Procedural Deep Ultramarine Lightning Bolts
      const remainingBolts = []
      for (let i = 0; i < boltsRef.current.length; i++) {
        const bolt = boltsRef.current[i]
        if (bolt.alpha <= 0.01) continue

        ctx.save()
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.shadowColor = `rgba(21, 44, 224, ${(bolt.alpha * 0.55).toFixed(3)})`
        ctx.shadowBlur = 16

        // Primary Bolt
        ctx.strokeStyle = `rgba(12, 28, 156, ${bolt.alpha.toFixed(3)})`
        ctx.lineWidth = bolt.width
        ctx.beginPath()
        bolt.mainPath.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y)
          else ctx.lineTo(pt.x, pt.y)
        })
        ctx.stroke()

        // Crisp Electric Core Highlight
        ctx.strokeStyle = `rgba(48, 79, 254, ${(bolt.alpha * 0.75).toFixed(3)})`
        ctx.lineWidth = Math.max(0.8, bolt.width * 0.42)
        ctx.stroke()

        // Secondary Branches
        ctx.strokeStyle = `rgba(12, 28, 156, ${(bolt.alpha * 0.72).toFixed(3)})`
        ctx.lineWidth = Math.max(0.85, bolt.width * 0.55)
        bolt.branches.forEach((br) => {
          ctx.beginPath()
          br.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y)
            else ctx.lineTo(pt.x, pt.y)
          })
          ctx.stroke()
        })

        ctx.restore()

        bolt.alpha -= bolt.decay
        if (bolt.alpha > 0.01) remainingBolts.push(bolt)
      }
      boltsRef.current = remainingBolts

      // 5. Asymmetric Localized White Fog Pockets (Dissolving selective lightning segments)
      const fogAmount = 0.35 + fogRef.current * 0.65
      const fogPockets = [
        {
          x: w * 0.27,
          y: h * 0.38,
          r: Math.min(w, h) * 0.56,
          a: 0.86 * fogAmount
        },
        {
          x: w * 0.74,
          y: h * 0.66,
          r: Math.min(w, h) * 0.52,
          a: 0.82 * fogAmount
        },
        {
          x: w * 0.51,
          y: h * 0.84,
          r: Math.min(w, h) * 0.42,
          a: 0.68 * fogAmount
        }
      ]

      fogPockets.forEach((p) => {
        const grad = ctx.createRadialGradient(
          p.x,
          p.y,
          p.r * 0.08,
          p.x,
          p.y,
          p.r
        )
        grad.addColorStop(
          0,
          `rgba(255, 255, 255, ${Math.min(0.95, p.a).toFixed(3)})`
        )
        grad.addColorStop(
          0.55,
          `rgba(255, 255, 255, ${(p.a * 0.62).toFixed(3)})`
        )
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, w, h)
      })

      rafId = requestAnimationFrame(renderFrame)
    }

    rafId = requestAnimationFrame(renderFrame)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', handleResize)
    }
  }, [analyserRef, spawnLightning])

  const handleCanvasClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    spawnLightning({
      midi: 64,
      intensity: 1.0,
      targetX: e.clientX - rect.left,
      targetY: e.clientY - rect.top
    })
    if (onTriggerDischarge) onTriggerDischarge()
  }

  return (
    <div
      ref={containerRef}
      onClick={handleCanvasClick}
      title="Click anywhere on the atmosphere stage to strike ultramarine lightning"
      className="relative w-full h-56 sm:h-64 bg-[#FAFAFC] border border-[#0C1C9C]/[0.14] overflow-hidden cursor-crosshair select-none"
    >
      {/* Interactive HTML5 Lightning & Fog Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Masked Localized Backdrop-Blur Fog Pocket (Left-Upper & Lower-Right Mist) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backdropFilter: `blur(${(2.5 + fogNoise * 5.5).toFixed(1)}px)`,
          WebkitBackdropFilter: `blur(${(2.5 + fogNoise * 5.5).toFixed(1)}px)`,
          WebkitMaskImage:
            'radial-gradient(circle at 26% 38%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0) 34%), radial-gradient(circle at 75% 68%, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0) 32%)',
          maskImage:
            'radial-gradient(circle at 26% 38%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0) 34%), radial-gradient(circle at 75% 68%, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0) 32%)'
        }}
      />

      {/* Top-Left & Bottom-Right Swiss Telemetry Overlays */}
      <div className="pointer-events-none absolute top-3.5 left-4 flex items-center gap-4 font-mono-tech text-[10px] tracking-[0.14em] text-[#0C1C9C]/75 uppercase">
        <span>FREQ // {telemetry.lastFreq.toFixed(1)} HZ</span>
        <span className="hidden sm:inline">
          PEAK // {telemetry.peakDb.toFixed(1)} DB
        </span>
      </div>

      <div className="pointer-events-none absolute bottom-3.5 right-4 flex items-center gap-3 font-mono-tech text-[10px] tracking-[0.14em] text-[#0C1C9C]/75 uppercase">
        <span>FOG DENSITY // {Math.round(fogNoise * 100)}%</span>
      </div>
    </div>
  )
}

// ============================================================================
// MODULE 05: `StochasticUltramarineDisc` (PIXEL-BY-PIXEL `ImageData` CD DISCS)
// ============================================================================

function seededNoise(x, y, seed) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453
  return n - Math.floor(n)
}

function StochasticUltramarineDisc({
  preset,
  isSelected,
  isHovered,
  isPlaying,
  rmsEnergy,
  onSelect,
  onHoverChange
}) {
  const canvasRef = useRef(null)

  // Render pixel-by-pixel midnight ultramarine pigment with stochastic grain dissolve
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const size = 188
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = size * dpr
    canvas.height = size * dpr

    const w = canvas.width
    const h = canvas.height
    const cx = w * 0.5
    const cy = h * 0.5
    const maxR = w * 0.47
    const innerHoleR = maxR * 0.26 // Hollow center hole (~26% outer radius)

    const imgData = ctx.createImageData(w, h)
    const data = imgData.data

    // Active or hovered discs condense into richer pigment; inactive discs diffuse into white mist
    const densityBoost = isSelected ? 1.0 : isHovered ? 0.76 : 0.52

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = x - cx
        const dy = y - cy
        const dist = Math.hypot(dx, dy)
        const normR = dist / maxR
        const innerNorm = innerHoleR / maxR

        let radialProfile = 0

        if (normR > innerNorm * 0.72 && normR < 1.05) {
          // Smooth inner edge transition from hollow center hole
          const innerFade = Math.min(
            1,
            Math.max(0, (normR - innerNorm * 0.76) / (innerNorm * 0.48))
          )
          // Smooth outer edge dissolution into white gallery space
          const outerFade = Math.min(1, Math.max(0, (1.02 - normR) / 0.34))
          radialProfile = Math.pow(innerFade * outerFade, 0.85) * densityBoost
        }

        const idx = (y * w + x) * 4
        if (radialProfile <= 0.005) {
          data[idx + 3] = 0
          continue
        }

        // Stochastic grain dithering along inner and outer edges
        const grain = seededNoise(x, y, preset.seed)
        const angle = Math.atan2(dy, dx)
        const subtleBand = 0.92 + 0.08 * Math.sin(normR * 26 + angle * 2)

        if (grain < radialProfile * subtleBand) {
          // Velvety midnight ultramarine (#08194A -> #0E288A)
          const depth = Math.min(1, radialProfile * 1.15)
          const rCol = Math.round(8 + (14 - 8) * depth)
          const gCol = Math.round(25 + (40 - 25) * depth)
          const bCol = Math.round(74 + (138 - 74) * depth)
          const alpha = Math.round(
            Math.min(255, (145 + 110 * depth) * (isSelected ? 1 : 0.88))
          )

          data[idx] = rCol
          data[idx + 1] = gCol
          data[idx + 2] = bCol
          data[idx + 3] = alpha
        } else {
          data[idx + 3] = 0
        }
      }
    }

    ctx.putImageData(imgData, 0, 0)
  }, [isSelected, isHovered, preset.seed])

  const breatheScale = isSelected ? 1 + rmsEnergy * 0.14 : 1

  return (
    <button
      type="button"
      onClick={() => onSelect(preset)}
      onMouseEnter={() => onHoverChange(preset.id)}
      onMouseLeave={() => onHoverChange(null)}
      aria-pressed={isSelected}
      className="group flex flex-col items-center focus:outline-none cursor-pointer"
    >
      <div
        style={{
          transform: `scale(${breatheScale.toFixed(3)})`,
          transition: 'transform 140ms ease-out'
        }}
        className="relative w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center"
      >
        <canvas
          ref={canvasRef}
          className={`w-full h-full block transition-transform duration-500 ${
            isSelected && isPlaying ? 'disc-orbit-active' : ''
          } ${!isSelected ? 'group-hover:scale-[1.04]' : ''}`}
        />
      </div>

      <div className="mt-4 flex flex-col items-center gap-1 text-center">
        <div className="flex items-center gap-2">
          <span
            className={`w-1.5 h-1.5 rounded-full transition-colors ${
              isSelected
                ? 'bg-[#0C1C9C]'
                : 'bg-[#0C1C9C]/20 group-hover:bg-[#0C1C9C]/60'
            }`}
          />
          <span
            className={`font-mono-tech text-[11px] tracking-[0.16em] uppercase transition-colors ${
              isSelected
                ? 'text-[#0C1C9C] font-semibold'
                : 'text-[#0A0E29]/65 group-hover:text-[#0C1C9C]'
            }`}
          >
            {preset.code}
          </span>
        </div>
        <span className="font-mono-tech text-[9.5px] tracking-[0.12em] text-[#0A0E29]/45 uppercase">
          {preset.subtitle}
        </span>
      </div>
    </button>
  )
}

// ============================================================================
// MODULE 06: `RotaryKnob` (DRAG, WHEEL & DOUBLE-CLICK RESET)
// ============================================================================

function RotaryKnob({
  label,
  value,
  min,
  max,
  step = 0.01,
  defaultValue,
  formatValue,
  logarithmic = false,
  size = 'md',
  onChange
}) {
  const dragStartRef = useRef(null)

  const toNorm = (val) => {
    if (logarithmic && min > 0) {
      return Math.log(val / min) / Math.log(max / min)
    }
    return (val - min) / (max - min)
  }

  const fromNorm = (norm) => {
    const clamped = Math.min(1, Math.max(0, norm))
    let raw
    if (logarithmic && min > 0) {
      raw = min * Math.pow(max / min, clamped)
    } else {
      raw = min + clamped * (max - min)
    }
    const stepped = Math.round(raw / step) * step
    return Number(Math.min(max, Math.max(min, stepped)).toFixed(4))
  }

  const norm = toNorm(value)
  const angle = -135 + norm * 270

  const handlePointerDown = (e) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    dragStartRef.current = {
      y: e.clientY,
      startNorm: norm
    }
  }

  const handlePointerMove = (e) => {
    if (!dragStartRef.current) return
    const deltaY = dragStartRef.current.y - e.clientY
    const nextNorm = dragStartRef.current.startNorm + deltaY / 135
    onChange(fromNorm(nextNorm))
  }

  const handlePointerUp = (e) => {
    if (dragStartRef.current) {
      dragStartRef.current = null
      try {
        e.currentTarget.releasePointerCapture(e.pointerId)
      } catch (_) {}
    }
  }

  const handleWheel = (e) => {
    e.preventDefault()
    const delta = e.deltaY < 0 ? 0.04 : -0.04
    onChange(fromNorm(norm + delta))
  }

  const handleDoubleClick = () => {
    if (defaultValue !== undefined) {
      onChange(defaultValue)
    }
  }

  const displayText = formatValue ? formatValue(value) : `${Math.round(value)}`
  const isSmall = size === 'sm'
  const dim = isSmall ? 42 : 54
  const center = dim / 2
  const radius = isSmall ? 16 : 21
  const circumference = 2 * Math.PI * radius
  const totalArc = circumference * 0.75
  const activeArc = totalArc * norm

  return (
    <div className="flex flex-col items-center gap-1.5 select-none">
      <span className="font-mono-tech text-[9.5px] tracking-[0.14em] uppercase text-[#0A0E29]/60">
        {label}
      </span>

      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        onDoubleClick={handleDoubleClick}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
            e.preventDefault()
            onChange(fromNorm(norm + 0.05))
          } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
            e.preventDefault()
            onChange(fromNorm(norm - 0.05))
          }
        }}
        style={{ width: dim, height: dim }}
        className="relative flex items-center justify-center cursor-ns-resize touch-none focus:outline-none group"
        title="Drag vertically or scroll (Double-click to reset)"
      >
        <svg width={dim} height={dim} viewBox={`0 0 ${dim} ${dim}`}>
          {/* Track Arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="rgba(12, 28, 156, 0.14)"
            strokeWidth={isSmall ? '1.8' : '2.1'}
            strokeDasharray={`${totalArc} ${circumference}`}
            strokeLinecap="round"
            transform={`rotate(135 ${center} ${center})`}
          />

          {/* Ultramarine Active Arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#0C1C9C"
            strokeWidth={isSmall ? '2.1' : '2.5'}
            strokeDasharray={`${activeArc} ${circumference}`}
            strokeLinecap="round"
            transform={`rotate(135 ${center} ${center})`}
          />

          {/* Pointer Needle */}
          <g transform={`rotate(${angle} ${center} ${center})`}>
            <line
              x1={center}
              y1={center}
              x2={center}
              y2={isSmall ? 6 : 7}
              stroke="#0A0E29"
              strokeWidth={isSmall ? '1.6' : '2.0'}
              strokeLinecap="round"
            />
            <circle
              cx={center}
              cy={center}
              r={isSmall ? 1.8 : 2.2}
              fill="#0C1C9C"
            />
          </g>
        </svg>
      </div>

      <span className="font-mono-tech text-[10px] tracking-[0.08em] text-[#0C1C9C] font-medium">
        {displayText}
      </span>
    </div>
  )
}

// ============================================================================
// MODULE 07: `FieldAudioModule` (ЗВУКИ СРЕДЫ // ДОЖДЬ & ШТОРМ)
// ============================================================================

const RAIN_OPTIONS = [
  { id: 'drizzle', label: 'МОРОСЬ', sub: 'DRIZZLE' },
  { id: 'downpour', label: 'ЛИВЕНЬ', sub: 'DOWNPOUR' },
  { id: 'thunderstorm', label: 'ГРОЗА', sub: 'THUNDERSTORM' }
]

const STORM_OPTIONS = [
  { id: 'hurricane', label: 'УРАГАН', sub: 'HURRICANE' },
  { id: 'tornado', label: 'СМЕРЧ', sub: 'TORNADO' },
  { id: 'wind', label: 'СИЛЬНЫЙ ВЕТЕР', sub: 'STRONG WIND' }
]

function FieldAudioModule({
  rainMode,
  stormMode,
  fieldMix,
  onToggleRain,
  onToggleStorm,
  onChangeFieldMix,
  onTriggerThunderClap
}) {
  return (
    <section className="pt-8 border-t border-[#0C1C9C]/[0.14] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display-wide text-sm sm:text-base font-bold text-[#0C1C9C] tracking-wider">
            FIELD AUDIO // ЗВУКИ СРЕДЫ
          </h2>
          <p className="font-mono-tech text-[10px] tracking-[0.14em] text-[#0A0E29]/50 uppercase mt-1">
            REAL-WORLD PROCEDURAL ATMOSPHERE LAYERED WITH SYNTHESIS
          </p>
        </div>

        <button
          type="button"
          onClick={onTriggerThunderClap}
          className="h-9 px-4 border border-[#0C1C9C] text-[#0C1C9C] hover:bg-[#0C1C9C] hover:text-white font-mono-tech text-[10px] tracking-[0.16em] uppercase flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5" />
          <span>РАЗРЯД ГРОМА</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* ДОЖДЬ (RAIN) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.16em] text-[#0A0E29]/65 uppercase">
            <CloudRain className="w-3.5 h-3.5 text-[#0C1C9C]" />
            <span>ДОЖДЬ // RAIN</span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {RAIN_OPTIONS.map((opt) => {
              const isActive = rainMode === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onToggleRain(opt.id)}
                  aria-pressed={isActive}
                  className={`py-2.5 px-2 border text-center transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#0C1C9C] border-[#0C1C9C] text-white'
                      : 'bg-[#FAFAFC] border-[#0C1C9C]/[0.16] text-[#0A0E29] hover:border-[#0C1C9C]'
                  }`}
                >
                  <div className="font-mono-tech text-[10px] font-semibold tracking-[0.1em]">
                    {opt.label}
                  </div>
                  <div
                    className={`font-mono-tech text-[8.5px] tracking-[0.12em] mt-0.5 ${
                      isActive ? 'text-white/75' : 'text-[#0A0E29]/45'
                    }`}
                  >
                    {opt.sub}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* ШТОРМ (STORM) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.16em] text-[#0A0E29]/65 uppercase">
            <Wind className="w-3.5 h-3.5 text-[#0C1C9C]" />
            <span>ШТОРМ // STORM</span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {STORM_OPTIONS.map((opt) => {
              const isActive = stormMode === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onToggleStorm(opt.id)}
                  aria-pressed={isActive}
                  className={`py-2.5 px-2 border text-center transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#0C1C9C] border-[#0C1C9C] text-white'
                      : 'bg-[#FAFAFC] border-[#0C1C9C]/[0.16] text-[#0A0E29] hover:border-[#0C1C9C]'
                  }`}
                >
                  <div className="font-mono-tech text-[10px] font-semibold tracking-[0.08em]">
                    {opt.label}
                  </div>
                  <div
                    className={`font-mono-tech text-[8.5px] tracking-[0.12em] mt-0.5 ${
                      isActive ? 'text-white/75' : 'text-[#0A0E29]/45'
                    }`}
                  >
                    {opt.sub}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* FIELD MIX ROTARY KNOB */}
        <div className="lg:col-span-2 flex justify-center lg:justify-end">
          <RotaryKnob
            label="FIELD MIX"
            value={fieldMix}
            min={0}
            max={1}
            step={0.01}
            defaultValue={0.68}
            formatValue={(v) => `${Math.round(v * 100)}%`}
            onChange={onChangeFieldMix}
          />
        </div>
      </div>
    </section>
  )
}

// ============================================================================
// MODULE 08: `SequencerModule` (8-STEP SEQUENCER WITH ROTARY BPM)
// ============================================================================

function SequencerModule({
  steps,
  currentStep,
  isPlaying,
  bpm,
  onTogglePlay,
  onBpmChange,
  onToggleStep,
  onCycleStepPitch,
  onResetSteps
}) {
  return (
    <section className="pt-8 border-t border-[#0C1C9C]/[0.14] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display-wide text-sm sm:text-base font-bold text-[#0C1C9C] tracking-wider">
            SEQUENCER // 08-STEP
          </h2>
          <p className="font-mono-tech text-[10px] tracking-[0.14em] text-[#0A0E29]/50 uppercase mt-1">
            CLICK STEP TO TOGGLE GATE · CLICK NOTE TO CYCLE PITCH
          </p>
        </div>

        <div className="flex items-center gap-4">
          <RotaryKnob
            label="TEMPO"
            size="sm"
            value={bpm}
            min={60}
            max={160}
            step={1}
            defaultValue={122}
            formatValue={(v) => `${Math.round(v)} BPM`}
            onChange={onBpmChange}
          />

          <button
            type="button"
            onClick={onTogglePlay}
            className={`h-9 px-5 border font-mono-tech text-[10px] tracking-[0.16em] uppercase flex items-center gap-2 transition-colors cursor-pointer ${
              isPlaying
                ? 'bg-[#0C1C9C] border-[#0C1C9C] text-white'
                : 'bg-[#FAFAFC] border-[#0C1C9C] text-[#0C1C9C] hover:bg-[#0C1C9C] hover:text-white'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="w-3 h-3 fill-current" />
                <span>STOP</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3 fill-current" />
                <span>PLAY</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onResetSteps}
            title="Reset sequence steps to active disc preset"
            className="w-9 h-9 border border-[#0C1C9C]/25 hover:border-[#0C1C9C] text-[#0C1C9C] flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
        {steps.map((step, idx) => {
          const isCurrent = isPlaying && currentStep === idx
          return (
            <div
              key={idx}
              className={`border transition-all ${
                isCurrent
                  ? 'border-[#152CE0] ring-1 ring-[#152CE0]'
                  : 'border-[#0C1C9C]/[0.16]'
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleStep(idx)}
                className={`w-full py-4 px-2 flex flex-col items-center gap-2 transition-colors cursor-pointer ${
                  step.active
                    ? 'bg-[#0C1C9C] text-white'
                    : 'bg-[#FAFAFC] text-[#0A0E29]/60 hover:bg-[#0C1C9C]/[0.05]'
                }`}
              >
                <span className="font-mono-tech text-[9.5px] tracking-[0.14em] opacity-75">
                  0{idx + 1}
                </span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    step.active ? 'bg-white' : 'bg-[#0C1C9C]/25'
                  }`}
                />
                <span className="font-mono-tech text-[9.5px] tracking-[0.14em]">
                  {step.active ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onCycleStepPitch(idx)}
                title="Cycle pitch note"
                className="w-full py-2 border-t border-[#0C1C9C]/[0.14] bg-white hover:bg-[#0C1C9C]/[0.06] font-mono-tech text-[10px] tracking-[0.12em] text-[#0C1C9C] font-medium text-center cursor-pointer"
              >
                {midiToNoteLabel(step.midi)}
              </button>
            </div>
          )
        })}
      </div>
    </section>
  )
}

// ============================================================================
// MODULE 09: `KeyboardModule` (1.5-OCTAVE `C4–F5` WITH GLISSANDO & QWERTY)
// ============================================================================

function KeyboardModule({ activeMidis, onNoteDown, onNoteUp }) {
  const isPointerDownRef = useRef(false)

  useEffect(() => {
    const handleGlobalUp = () => {
      isPointerDownRef.current = false
    }
    window.addEventListener('pointerup', handleGlobalUp)
    window.addEventListener('pointercancel', handleGlobalUp)
    return () => {
      window.removeEventListener('pointerup', handleGlobalUp)
      window.removeEventListener('pointercancel', handleGlobalUp)
    }
  }, [])

  const whiteKeys = KEYBOARD_NOTES.filter((k) => !k.isBlack)
  const blackKeys = KEYBOARD_NOTES.filter((k) => k.isBlack)

  // Authentic 2-3-2 Black Key Positioning across 11 White Keys (C4..F5)
  const blackKeySlotMap = {
    61: 0, // C#4
    63: 1, // D#4
    66: 3, // F#4
    68: 4, // G#4
    70: 5, // A#4
    73: 7, // C#5
    75: 8 // D#5
  }

  return (
    <section className="pt-8 border-t border-[#0C1C9C]/[0.14] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display-wide text-sm sm:text-base font-bold text-[#0C1C9C] tracking-wider">
          KEYBOARD // C4 — F5
        </h2>
        <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[#0A0E29]/50 uppercase">
          QWERTY INPUT & GLISSANDO SUPPORTED · SPACE FOR DISCHARGE
        </span>
      </div>

      <div className="relative w-full h-44 sm:h-52 border border-[#0C1C9C]/25 bg-white select-none touch-none">
        {/* 11 White Keys */}
        <div className="grid grid-cols-11 w-full h-full">
          {whiteKeys.map((k) => {
            const isPressed = activeMidis.has(k.midi)
            return (
              <button
                key={k.midi}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault()
                  isPointerDownRef.current = true
                  onNoteDown(k.midi)
                }}
                onPointerEnter={() => {
                  if (isPointerDownRef.current) onNoteDown(k.midi)
                }}
                onPointerLeave={() => {
                  if (isPointerDownRef.current) onNoteUp(k.midi)
                }}
                onPointerUp={() => onNoteUp(k.midi)}
                className={`relative h-full border-r last:border-r-0 border-[#0C1C9C]/[0.14] flex flex-col items-center justify-end pb-3 transition-colors cursor-pointer focus:outline-none ${
                  isPressed
                    ? 'bg-[#0C1C9C]/[0.14] text-[#0C1C9C]'
                    : 'bg-white text-[#0A0E29] hover:bg-[#0C1C9C]/[0.04]'
                }`}
              >
                <span className="font-mono-tech text-[10px] font-semibold text-[#0C1C9C]">
                  {k.keyLabel}
                </span>
                <span className="font-mono-tech text-[9px] text-[#0A0E29]/45 mt-0.5">
                  {k.note}
                </span>
              </button>
            )
          })}
        </div>

        {/* 7 Deep Ultramarine Black Keys */}
        {blackKeys.map((k) => {
          const slotIndex = blackKeySlotMap[k.midi]
          const leftPercent = ((slotIndex + 0.68) / 11) * 100
          const widthPercent = (0.64 / 11) * 100
          const isPressed = activeMidis.has(k.midi)

          return (
            <button
              key={k.midi}
              type="button"
              style={{
                left: `${leftPercent}%`,
                width: `${widthPercent}%`
              }}
              onPointerDown={(e) => {
                e.preventDefault()
                e.stopPropagation()
                isPointerDownRef.current = true
                onNoteDown(k.midi)
              }}
              onPointerEnter={() => {
                if (isPointerDownRef.current) onNoteDown(k.midi)
              }}
              onPointerLeave={() => {
                if (isPointerDownRef.current) onNoteUp(k.midi)
              }}
              onPointerUp={(e) => {
                e.stopPropagation()
                onNoteUp(k.midi)
              }}
              className={`absolute top-0 h-[58%] z-10 flex flex-col items-center justify-end pb-2.5 text-white transition-transform cursor-pointer focus:outline-none ${
                isPressed
                  ? 'bg-[#152CE0] scale-[0.98]'
                  : 'bg-[#0C1C9C] hover:bg-[#152CE0]'
              }`}
            >
              <span className="font-mono-tech text-[9.5px] tracking-wider">
                {k.keyLabel}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

// ============================================================================
// MODULE 10: `App` SHELL (AIRY SWISS GALLERY LAYOUT)
// ============================================================================

export default function App() {
  const [activePresetId, setActivePresetId] = useState('BOLT')
  const [hoveredPresetId, setHoveredPresetId] = useState(null)
  const [params, setParams] = useState(DISC_PRESETS[0].params)
  const [steps, setSteps] = useState(DISC_PRESETS[0].steps)
  const [bpm, setBpm] = useState(DISC_PRESETS[0].bpm)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [activeMidis, setActiveMidis] = useState(() => new Set())

  // Independent, Layerable Real-World Weather Soundscapes
  const [rainMode, setRainMode] = useState(null)
  const [stormMode, setStormMode] = useState(null)
  const [fieldMix, setFieldMix] = useState(0.68)

  const visualTriggerRef = useRef(null)

  const handleRegisterTrigger = useCallback((fn) => {
    visualTriggerRef.current = fn
  }, [])

  const handleVisualTrigger = useCallback((payload) => {
    if (visualTriggerRef.current) {
      visualTriggerRef.current(payload)
    }
  }, [])

  const {
    audioState,
    initAudio,
    triggerNoteOn,
    triggerNoteOff,
    triggerThunderClap,
    triggerStormDischarge,
    playDiscSelection,
    telemetry,
    analyserRef
  } = useSynthEngine(
    params,
    { rainMode, stormMode, fieldMix },
    handleVisualTrigger
  )

  const handleToggleRain = useCallback((modeId) => {
    setRainMode((prev) => (prev === modeId ? null : modeId))
  }, [])

  const handleToggleStorm = useCallback((modeId) => {
    setStormMode((prev) => (prev === modeId ? null : modeId))
  }, [])

  const updateParam = useCallback((key, val) => {
    setParams((prev) => ({ ...prev, [key]: val }))
  }, [])

  const handleSelectDiscPreset = useCallback(
    (preset) => {
      setActivePresetId(preset.id)
      setParams({ ...preset.params })
      setSteps(preset.steps.map((s) => ({ ...s })))
      setBpm(preset.bpm)
      playDiscSelection(preset.chimeNotes)
    },
    [playDiscSelection]
  )

  const handleNoteDown = useCallback(
    (midi) => {
      setActiveMidis((prev) => {
        const next = new Set(prev)
        next.add(midi)
        return next
      })
      triggerNoteOn(midi, `kbd-${midi}`, { velocity: 0.42, intensity: 0.9 })
    },
    [triggerNoteOn]
  )

  const handleNoteUp = useCallback(
    (midi) => {
      setActiveMidis((prev) => {
        const next = new Set(prev)
        next.delete(midi)
        return next
      })
      triggerNoteOff(`kbd-${midi}`)
    },
    [triggerNoteOff]
  )

  // Global Keyboard Shortcuts (QWERTY notes + Spacebar Discharge)
  useEffect(() => {
    const codeToMidi = KEYBOARD_NOTES.reduce((acc, k) => {
      acc[k.keyCode] = k.midi
      return acc
    }, {})

    const onKeyDown = (e) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.code === 'Space') {
        e.preventDefault()
        triggerStormDischarge()
        return
      }
      const midi = codeToMidi[e.code]
      if (midi !== undefined) {
        e.preventDefault()
        handleNoteDown(midi)
      }
    }

    const onKeyUp = (e) => {
      const midi = codeToMidi[e.code]
      if (midi !== undefined) {
        e.preventDefault()
        handleNoteUp(midi)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [handleNoteDown, handleNoteUp, triggerStormDischarge])

  // 8-Step Sequencer Clock
  const stepsRef = useRef(steps)
  stepsRef.current = steps

  useEffect(() => {
    if (!isPlaying) return

    let stepIndex = 0
    const stepMs = (60 / bpm / 2) * 1000

    const tick = () => {
      setCurrentStep(stepIndex)
      const stepData = stepsRef.current[stepIndex]
      if (stepData && stepData.active) {
        const vId = `seq-${stepIndex}-${Date.now()}`
        triggerNoteOn(stepData.midi, vId, {
          velocity: 0.36,
          intensity: 0.78
        })
        setTimeout(() => {
          triggerNoteOff(vId)
        }, stepMs * 0.68)
      }
      stepIndex = (stepIndex + 1) % 8
    }

    tick()
    const intervalId = setInterval(tick, stepMs)
    return () => clearInterval(intervalId)
  }, [isPlaying, bpm, triggerNoteOn, triggerNoteOff])

  const handleTogglePlay = async () => {
    await initAudio()
    setIsPlaying((prev) => !prev)
  }

  const handleToggleStep = (idx) => {
    setSteps((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, active: !s.active } : s))
    )
  }

  const handleCycleStepPitch = (idx) => {
    setSteps((prev) =>
      prev.map((s, i) => {
        if (i !== idx) return s
        const currPoolIdx = STEP_PITCH_POOL.indexOf(s.midi)
        const nextMidi =
          STEP_PITCH_POOL[(currPoolIdx + 1) % STEP_PITCH_POOL.length]
        return { ...s, midi: nextMidi, active: true }
      })
    )
  }

  const handleResetSteps = () => {
    const activeDisc =
      DISC_PRESETS.find((p) => p.id === activePresetId) || DISC_PRESETS[0]
    setSteps(activeDisc.steps.map((s) => ({ ...s })))
  }

  return (
    <div className="min-h-screen w-full gallery-surface text-[#0A0E29] py-12 px-6 sm:py-16 sm:px-14 lg:px-16 antialiased selection:bg-[#0C1C9C] selection:text-white">
      <style>{GALLERY_STYLES}</style>

      <div className="max-w-5xl mx-auto space-y-12 sm:space-y-14">
        {/* 1. HEADER & LIVE TELEMETRY */}
        <header className="flex flex-wrap items-end justify-between gap-6 pb-8 border-b border-[#0C1C9C]/[0.14]">
          <div>
            <span className="block font-mono-tech text-[10px] tracking-[0.18em] text-[#0A0E29]/50 uppercase mb-2">
              WEB AUDIO POLYPHONIC SYNTHESIZER & ATMOSPHERE ENGINE
            </span>
            <h1 className="font-display-wide text-2xl sm:text-4xl font-extrabold text-[#0C1C9C] leading-none">
              STORM // 01
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={initAudio}
              className={`h-9 px-4 border font-mono-tech text-[10px] tracking-[0.16em] uppercase flex items-center gap-2 transition-colors cursor-pointer ${
                audioState === 'running'
                  ? 'border-[#0C1C9C]/30 bg-[#FAFAFC] text-[#0C1C9C]'
                  : 'border-[#0C1C9C] bg-[#0C1C9C] text-white'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  audioState === 'running'
                    ? 'bg-[#0C1C9C]'
                    : 'bg-white animate-pulse'
                }`}
              />
              <span>
                {audioState === 'running' ? 'AUDIO ONLINE' : 'ENABLE AUDIO'}
              </span>
            </button>

            <button
              type="button"
              onClick={triggerStormDischarge}
              title="Strike Ultramarine Chord & Lightning (Spacebar)"
              className="h-9 px-4 bg-[#0C1C9C] hover:bg-[#152CE0] text-white font-mono-tech text-[10px] tracking-[0.16em] uppercase flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>DISCHARGE</span>
            </button>
          </div>
        </header>

        {/* 2. ULTRAMARINE LIGHTNING & LOCALIZED WHITE FOG CANVAS */}
        <UltramarineAtmosphereCanvas
          analyserRef={analyserRef}
          fogNoise={params.fogNoise}
          rainMode={rainMode}
          stormMode={stormMode}
          telemetry={telemetry}
          onTriggerDischarge={triggerStormDischarge}
          onRegisterTrigger={handleRegisterTrigger}
        />

        {/* 3. STOCHASTIC MIDNIGHT ULTRAMARINE CD PRESET DISCS */}
        <section className="pt-8 border-t border-[#0C1C9C]/[0.14] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display-wide text-sm sm:text-base font-bold text-[#0C1C9C] tracking-wider">
              DISC SELECTOR // OPTICAL PATCHES
            </h2>
            <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[#0A0E29]/50 uppercase">
              SELECT A STOCHASTIC ULTRAMARINE DISC TO LOAD TIMBRE
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-8 justify-items-center py-2">
            {DISC_PRESETS.map((preset) => (
              <StochasticUltramarineDisc
                key={preset.id}
                preset={preset}
                isSelected={activePresetId === preset.id}
                isHovered={hoveredPresetId === preset.id}
                isPlaying={isPlaying}
                rmsEnergy={telemetry.rmsEnergy}
                onSelect={handleSelectDiscPreset}
                onHoverChange={setHoveredPresetId}
              />
            ))}
          </div>
        </section>

        {/* 4. REAL-WORLD WEATHER SOUNDSCAPES (ЗВУКИ СРЕДЫ) */}
        <FieldAudioModule
          rainMode={rainMode}
          stormMode={stormMode}
          fieldMix={fieldMix}
          onToggleRain={handleToggleRain}
          onToggleStorm={handleToggleStorm}
          onChangeFieldMix={setFieldMix}
          onTriggerThunderClap={triggerThunderClap}
        />

        {/* 5. SYNTHESIS MODULES: OSCILLATORS | FILTER & FOG | ENVELOPE */}
        <div className="pt-8 border-t border-[#0C1C9C]/[0.14] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          {/* OSCILLATORS */}
          <section className="lg:col-span-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display-wide text-sm sm:text-base font-bold text-[#0C1C9C] tracking-wider">
                OSCILLATORS
              </h2>

              <div className="flex items-center gap-1.5">
                {INTERVAL_MODES.map((intv) => (
                  <button
                    key={intv.id}
                    type="button"
                    onClick={() => updateParam('v2Interval', intv.id)}
                    className={`px-2 py-1 border font-mono-tech text-[9px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                      params.v2Interval === intv.id
                        ? 'bg-[#0C1C9C] border-[#0C1C9C] text-white'
                        : 'bg-[#FAFAFC] border-[#0C1C9C]/20 text-[#0A0E29]/65 hover:border-[#0C1C9C]'
                    }`}
                  >
                    {intv.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Voice I */}
            <div className="space-y-2">
              <span className="block font-mono-tech text-[9.5px] tracking-[0.14em] uppercase text-[#0A0E29]/60">
                VOICE I // PRIMARY
              </span>
              <div className="grid grid-cols-4 gap-2">
                {WAVEFORMS.map((w) => {
                  const isSelected = params.v1Wave === w.id
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => updateParam('v1Wave', w.id)}
                      className={`h-9 border font-mono-tech text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#0C1C9C] border-[#0C1C9C] text-white'
                          : 'bg-[#FAFAFC] border-[#0C1C9C]/20 text-[#0A0E29] hover:border-[#0C1C9C]'
                      }`}
                    >
                      {w.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Voice II */}
            <div className="space-y-2">
              <span className="block font-mono-tech text-[9.5px] tracking-[0.14em] uppercase text-[#0A0E29]/60">
                VOICE II // SUB & DETUNE (
                {params.detune > 0 ? `+${params.detune}` : params.detune} CT)
              </span>
              <div className="grid grid-cols-4 gap-2">
                {WAVEFORMS.map((w) => {
                  const isSelected = params.v2Wave === w.id
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => updateParam('v2Wave', w.id)}
                      className={`h-9 border font-mono-tech text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#0C1C9C] border-[#0C1C9C] text-white'
                          : 'bg-[#FAFAFC] border-[#0C1C9C]/20 text-[#0A0E29] hover:border-[#0C1C9C]'
                      }`}
                    >
                      {w.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </section>

          {/* FILTER & FOG */}
          <section className="lg:col-span-3 space-y-5 flex flex-col items-center">
            <h2 className="font-display-wide text-sm sm:text-base font-bold text-[#0C1C9C] tracking-wider">
              FILTER & FOG
            </h2>

            <div className="grid grid-cols-2 gap-x-7 gap-y-5">
              <RotaryKnob
                label="CUTOFF"
                value={params.cutoff}
                min={80}
                max={12000}
                step={1}
                defaultValue={4800}
                logarithmic
                formatValue={(v) =>
                  v >= 1000
                    ? `${(v / 1000).toFixed(1)} KHZ`
                    : `${Math.round(v)} HZ`
                }
                onChange={(v) => updateParam('cutoff', v)}
              />
              <RotaryKnob
                label="RESONANCE"
                value={params.resonance}
                min={0.5}
                max={14}
                step={0.1}
                defaultValue={4.2}
                formatValue={(v) => `${v.toFixed(1)} Q`}
                onChange={(v) => updateParam('resonance', v)}
              />
              <RotaryKnob
                label="FOG NOISE"
                value={params.fogNoise}
                min={0}
                max={1}
                step={0.01}
                defaultValue={0.16}
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onChange={(v) => updateParam('fogNoise', v)}
              />
              <RotaryKnob
                label="DELAY"
                value={params.delayMix}
                min={0}
                max={1}
                step={0.01}
                defaultValue={0.3}
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onChange={(v) => updateParam('delayMix', v)}
              />
            </div>
          </section>

          {/* ENVELOPE (ADSR) */}
          <section className="lg:col-span-4 space-y-5 flex flex-col items-center">
            <h2 className="font-display-wide text-sm sm:text-base font-bold text-[#0C1C9C] tracking-wider">
              ENVELOPE
            </h2>

            <div className="grid grid-cols-2 gap-x-8 gap-y-5">
              <RotaryKnob
                label="ATTACK"
                value={params.attack}
                min={0.005}
                max={1.5}
                step={0.005}
                defaultValue={0.008}
                logarithmic
                formatValue={(v) =>
                  v >= 1 ? `${v.toFixed(2)} S` : `${Math.round(v * 1000)} MS`
                }
                onChange={(v) => updateParam('attack', v)}
              />
              <RotaryKnob
                label="DECAY"
                value={params.decay}
                min={0.02}
                max={2.0}
                step={0.01}
                defaultValue={0.22}
                logarithmic
                formatValue={(v) =>
                  v >= 1 ? `${v.toFixed(2)} S` : `${Math.round(v * 1000)} MS`
                }
                onChange={(v) => updateParam('decay', v)}
              />
              <RotaryKnob
                label="SUSTAIN"
                value={params.sustain}
                min={0.05}
                max={1}
                step={0.01}
                defaultValue={0.42}
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onChange={(v) => updateParam('sustain', v)}
              />
              <RotaryKnob
                label="RELEASE"
                value={params.release}
                min={0.06}
                max={2.8}
                step={0.01}
                defaultValue={0.34}
                logarithmic
                formatValue={(v) =>
                  v >= 1 ? `${v.toFixed(2)} S` : `${Math.round(v * 1000)} MS`
                }
                onChange={(v) => updateParam('release', v)}
              />
            </div>
          </section>
        </div>

        {/* 6. 8-STEP SEQUENCER */}
        <SequencerModule
          steps={steps}
          currentStep={currentStep}
          isPlaying={isPlaying}
          bpm={bpm}
          onTogglePlay={handleTogglePlay}
          onBpmChange={setBpm}
          onToggleStep={handleToggleStep}
          onCycleStepPitch={handleCycleStepPitch}
          onResetSteps={handleResetSteps}
        />

        {/* 7. 1.5-OCTAVE KEYBOARD */}
        <KeyboardModule
          activeMidis={activeMidis}
          onNoteDown={handleNoteDown}
          onNoteUp={handleNoteUp}
        />
      </div>
    </div>
  )
}
