import { config, mediaUrl } from '../content'

export type Mood = 'normal' | 'intimate'
export type SfxName = 'hover' | 'select' | 'travel' | 'discover' | 'open' | 'close'
export interface AudioState {
  muted: boolean
  volume: number
  unlocked: boolean
}

const STORAGE_KEY = 'nu:audio'
const DUCK_LEVEL = 0.15
const INTIMATE_LEVEL = 0.35

/** Uma "voz" de música: um GainNode de saída e uma forma de pará-la. */
interface Voice {
  gain: GainNode
  stop: (afterSec: number) => void
}

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext }

function clamp01(v: number): number {
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0
}

function loadStored(): { muted?: boolean; volume?: number } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const p = JSON.parse(raw) as { muted?: unknown; volume?: unknown }
    return {
      muted: typeof p.muted === 'boolean' ? p.muted : undefined,
      volume: typeof p.volume === 'number' ? clamp01(p.volume) : undefined,
    }
  } catch {
    return {}
  }
}

class AudioEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private musicBus: GainNode | null = null
  private moodFilter: BiquadFilterNode | null = null
  private introBus: GainNode | null = null
  private ambientBus: GainNode | null = null
  private sfxBus: GainNode | null = null
  private reverbSend: GainNode | null = null
  private noiseBuf: AudioBuffer | null = null

  private introVoice: Voice | null = null
  private ambientVoice: Voice | null = null
  private phase: 'none' | 'intro' | 'ambient' = 'none'

  private mood: Mood = 'normal'
  private ducked = false
  private lastHover = 0
  private suspendTimer: number | null = null

  private listeners = new Set<() => void>()
  private state: AudioState

  constructor() {
    const s = loadStored()
    this.state = {
      muted: s.muted ?? false,
      volume: s.volume ?? clamp01(config.audio.volume),
      unlocked: false,
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => this.onVisibility())
    }
  }

  // ---------- estado / store ----------

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn)
    return () => {
      this.listeners.delete(fn)
    }
  }

  getState = (): AudioState => this.state

  private setState(patch: Partial<AudioState>): void {
    const next = { ...this.state, ...patch }
    if (
      next.muted === this.state.muted &&
      next.volume === this.state.volume &&
      next.unlocked === this.state.unlocked
    )
      return
    this.state = next
    this.listeners.forEach((l) => l())
  }

  private persist(): void {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ muted: this.state.muted, volume: this.state.volume }),
      )
    } catch {
      /* armazenamento indisponível */
    }
  }

  isMuted = (): boolean => this.state.muted
  getVolume = (): number => this.state.volume

  setVolume = (v: number): void => {
    this.setState({ volume: clamp01(v) })
    this.persist()
    this.applyMaster()
  }

  setMuted = (m: boolean): void => {
    this.setState({ muted: m })
    this.persist()
    this.applyMaster()
    if (!this.ctx) return
    this.clearSuspendTimer()
    if (m) {
      // suspende depois da rampa para poupar bateria
      this.suspendTimer = window.setTimeout(() => {
        if (this.state.muted && this.ctx) void this.ctx.suspend().catch(() => undefined)
      }, 600)
    } else {
      this.resume()
    }
  }

  // ---------- contexto ----------

  unlock = (): void => {
    if (this.ctx) {
      this.resume()
      return
    }
    // iOS 16.4+/17: sessão "playback" para tocar mesmo com a chave de silêncio ativada.
    try {
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
      if (session) session.type = 'playback'
    } catch {
      /* ignore */
    }
    const Ctor = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext
    if (!Ctor) return
    let ctx: AudioContext
    try {
      ctx = new Ctor()
    } catch {
      return
    }
    this.ctx = ctx
    this.buildGraph(ctx)
    this.setState({ unlocked: true })
    if (!this.state.muted) this.resume()
    // aplica o que foi pedido antes do desbloqueio
    if (this.phase === 'intro') this.startIntro()
    else if (this.phase === 'ambient') this.startAmbient()
  }

  private resume(): void {
    if (!this.ctx || this.state.muted || document.visibilityState === 'hidden') return
    if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => undefined)
  }

  private clearSuspendTimer(): void {
    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer)
      this.suspendTimer = null
    }
  }

  private onVisibility(): void {
    if (!this.ctx) return
    if (document.visibilityState === 'hidden') {
      void this.ctx.suspend().catch(() => undefined)
    } else {
      this.resume()
    }
  }

  private buildGraph(ctx: AudioContext): void {
    const master = ctx.createGain()
    master.gain.value = this.state.muted ? 0 : this.state.volume
    master.connect(ctx.destination)

    const musicBus = ctx.createGain()
    musicBus.gain.value = 1
    musicBus.connect(master)

    const moodFilter = ctx.createBiquadFilter()
    moodFilter.type = 'lowpass'
    moodFilter.frequency.value = 12000
    moodFilter.Q.value = 0.3
    moodFilter.connect(musicBus)

    const introBus = ctx.createGain()
    introBus.gain.value = 0
    introBus.connect(moodFilter)
    const ambientBus = ctx.createGain()
    ambientBus.gain.value = 0
    ambientBus.connect(moodFilter)

    const sfxBus = ctx.createGain()
    sfxBus.gain.value = 1
    sfxBus.connect(master)

    // "espaço" compartilhado: convolver com ruído decaindo
    const conv = ctx.createConvolver()
    conv.buffer = this.makeImpulse(ctx, 2.5)
    const wet = ctx.createGain()
    wet.gain.value = 0.55
    const send = ctx.createGain()
    send.gain.value = 1
    send.connect(conv)
    conv.connect(wet)
    wet.connect(sfxBus)

    // buffer de ruído branco compartilhado (2s, em loop quando usado)
    const nb = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 2), ctx.sampleRate)
    const nd = nb.getChannelData(0)
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1

    this.master = master
    this.musicBus = musicBus
    this.moodFilter = moodFilter
    this.introBus = introBus
    this.ambientBus = ambientBus
    this.sfxBus = sfxBus
    this.reverbSend = send
    this.noiseBuf = nb
  }

  private makeImpulse(ctx: AudioContext, seconds: number): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * seconds)
    const buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c)
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
      }
    }
    return buf
  }

  private ramp(param: AudioParam, value: number, tc: number): void {
    if (!this.ctx) return
    const t = this.ctx.currentTime
    param.cancelScheduledValues(t)
    param.setTargetAtTime(value, t, tc)
  }

  private linear(param: AudioParam, value: number, secs: number): void {
    if (!this.ctx) return
    const t = this.ctx.currentTime
    param.cancelScheduledValues(t)
    param.setValueAtTime(param.value, t)
    param.linearRampToValueAtTime(value, t + secs)
  }

  private applyMaster(): void {
    if (!this.master) return
    this.ramp(this.master.gain, this.state.muted ? 0 : this.state.volume, 0.12)
  }

  // ---------- música ----------

  private makeNoiseSource(ctx: AudioContext): AudioBufferSourceNode {
    const src = ctx.createBufferSource()
    src.buffer = this.noiseBuf
    src.loop = true
    return src
  }

  /** Toca um arquivo via MediaElementSource (necessário no iOS). */
  private fileVoice(src: string, out: AudioNode, onFail: () => void): Voice | null {
    const ctx = this.ctx
    if (!ctx) return null
    const el = new Audio()
    el.crossOrigin = 'anonymous'
    el.preload = 'auto'
    el.loop = true
    el.setAttribute('playsinline', '')
    let failed = false
    const fail = (): void => {
      if (failed) return
      failed = true
      el.pause()
      onFail()
    }
    el.addEventListener('error', fail)
    let node: MediaElementAudioSourceNode
    try {
      node = ctx.createMediaElementSource(el)
    } catch {
      return null
    }
    const gain = ctx.createGain()
    node.connect(gain)
    gain.connect(out)
    el.src = mediaUrl(src)
    el.play().catch(fail)
    return {
      gain,
      stop: (after) => {
        window.setTimeout(() => {
          failed = true
          el.pause()
          el.removeAttribute('src')
          el.load()
          node.disconnect()
          gain.disconnect()
        }, after * 1000)
      },
    }
  }

  /** Pad suave de abertura: notas baixas, inchando devagar. */
  private proceduralIntro(out: AudioNode): Voice | null {
    const ctx = this.ctx
    if (!ctx) return null
    const gain = ctx.createGain()
    gain.gain.value = 0.5
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 420
    gain.connect(lp)
    lp.connect(out)
    const swell = ctx.createGain()
    swell.gain.value = 0.6
    swell.connect(gain)
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.08
    const lfoDepth = ctx.createGain()
    lfoDepth.gain.value = 0.35
    lfo.connect(lfoDepth)
    lfoDepth.connect(swell.gain)
    const oscs: OscillatorNode[] = [lfo]
    const freqs = [55, 82.41, 110.3, 164.8]
    const levels = [0.5, 0.3, 0.2, 0.08]
    freqs.forEach((f, i) => {
      const o = ctx.createOscillator()
      o.type = 'sine'
      o.frequency.value = f
      const g = ctx.createGain()
      g.gain.value = levels[i] * 0.5
      o.connect(g)
      g.connect(swell)
      o.start()
      oscs.push(o)
    })
    lfo.start()
    return {
      gain,
      stop: (after) => {
        const t = ctx.currentTime + after
        oscs.forEach((o) => {
          try {
            o.stop(t)
          } catch {
            /* já parado */
          }
        })
        window.setTimeout(() => {
          gain.disconnect()
          lp.disconnect()
        }, after * 1000 + 100)
      },
    }
  }

  /** Drone de espaço profundo: osciladores graves desafinados + vento cósmico. */
  private proceduralDrone(out: AudioNode): Voice | null {
    const ctx = this.ctx
    if (!ctx) return null
    const gain = ctx.createGain()
    gain.gain.value = 0.7
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 380
    lp.Q.value = 0.7
    lp.connect(gain)
    gain.connect(out)

    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.045
    const lfoDepth = ctx.createGain()
    lfoDepth.gain.value = 160
    lfo.connect(lfoDepth)
    lfoDepth.connect(lp.frequency)
    lfo.start()
    const srcs: AudioScheduledSourceNode[] = [lfo]

    const layers: { f: number; type: OscillatorType; level: number; detune: number }[] = [
      { f: 55, type: 'sine', level: 0.32, detune: 0 },
      { f: 55, type: 'triangle', level: 0.14, detune: 7 },
      { f: 82.41, type: 'sine', level: 0.18, detune: -5 },
      { f: 110, type: 'triangle', level: 0.08, detune: 4 },
      { f: 110.6, type: 'sine', level: 0.1, detune: -6 },
    ]
    layers.forEach((l) => {
      const o = ctx.createOscillator()
      o.type = l.type
      o.frequency.value = l.f
      o.detune.value = l.detune
      const g = ctx.createGain()
      g.gain.value = l.level
      o.connect(g)
      g.connect(lp)
      o.start()
      srcs.push(o)
    })

    // vento cósmico: ruído filtrado, bem baixo, respirando devagar
    const noise = this.makeNoiseSource(ctx)
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 500
    bp.Q.value = 0.8
    const ng = ctx.createGain()
    ng.gain.value = 0.02
    const nl = ctx.createOscillator()
    nl.frequency.value = 0.07
    const nlD = ctx.createGain()
    nlD.gain.value = 0.012
    nl.connect(nlD)
    nlD.connect(ng.gain)
    const nf = ctx.createOscillator()
    nf.frequency.value = 0.03
    const nfD = ctx.createGain()
    nfD.gain.value = 250
    nf.connect(nfD)
    nfD.connect(bp.frequency)
    noise.connect(bp)
    bp.connect(ng)
    ng.connect(gain)
    noise.start()
    nl.start()
    nf.start()
    srcs.push(noise, nl, nf)

    return {
      gain,
      stop: (after) => {
        const t = ctx.currentTime + after
        srcs.forEach((s) => {
          try {
            s.stop(t)
          } catch {
            /* já parado */
          }
        })
        window.setTimeout(() => {
          gain.disconnect()
          lp.disconnect()
        }, after * 1000 + 100)
      },
    }
  }

  startIntro = (): void => {
    if (this.phase === 'ambient') return
    this.phase = 'intro'
    if (!this.ctx || !this.introBus || this.introVoice) return
    const bus = this.introBus
    const procedural = (): void => {
      if (this.phase !== 'intro' || !this.introVoice) return
      this.introVoice.stop(0.1)
      this.introVoice = this.proceduralIntro(bus)
    }
    const intro = config.audio.intro
    this.introVoice = intro
      ? (this.fileVoice(intro, bus, procedural) ?? this.proceduralIntro(bus))
      : this.proceduralIntro(bus)
    this.linear(bus.gain, 1, 2)
  }

  startAmbient = (): void => {
    if (this.phase === 'ambient' && (this.ambientVoice || !this.ctx)) return
    this.phase = 'ambient'
    if (!this.ctx || !this.ambientBus || !this.introBus) return
    const bus = this.ambientBus

    const drone = (): void => {
      if (this.phase !== 'ambient') return
      this.ambientVoice?.stop(0.1)
      this.ambientVoice = config.audio.proceduralAmbient ? this.proceduralDrone(bus) : null
    }
    const ambient = config.audio.ambient
    if (ambient) {
      this.ambientVoice = this.fileVoice(ambient, bus, drone)
      if (!this.ambientVoice) drone()
    } else {
      drone()
    }
    this.linear(bus.gain, 1, 3)

    if (this.introVoice) {
      const old = this.introVoice
      this.introVoice = null
      this.linear(this.introBus.gain, 0, 3)
      old.stop(3.5)
    }
  }

  private applyMusicLevel(tc: number): void {
    if (!this.musicBus || !this.moodFilter) return
    const level = (this.ducked ? DUCK_LEVEL : 1) * (this.mood === 'intimate' ? INTIMATE_LEVEL : 1)
    this.ramp(this.musicBus.gain, level, tc)
    this.ramp(this.moodFilter.frequency, this.mood === 'intimate' ? 1800 : 12000, tc)
  }

  setMood = (mood: Mood): void => {
    this.mood = mood
    this.applyMusicLevel(1.3)
  }

  /** Contagem de mídias tocando: duas mídias não "desabaixam" uma à outra. */
  private duckCount = 0
  duck = (on: boolean): void => {
    this.duckCount = Math.max(0, this.duckCount + (on ? 1 : -1))
    const next = this.duckCount > 0
    if (next === this.ducked) return
    this.ducked = next
    this.applyMusicLevel(0.2)
  }

  // ---------- sfx ----------

  /** Tom com envelope; envia ao bus e (opcional) ao reverb. Limpa ao terminar. */
  private tone(
    freq: number,
    t0: number,
    attack: number,
    dur: number,
    peak: number,
    opts: { type?: OscillatorType; reverb?: number; out?: AudioNode } = {},
  ): void {
    const ctx = this.ctx
    if (!ctx || !this.sfxBus) return
    const o = ctx.createOscillator()
    o.type = opts.type ?? 'sine'
    o.frequency.value = freq
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.linearRampToValueAtTime(peak, t0 + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + dur)
    o.connect(g)
    g.connect(opts.out ?? this.sfxBus)
    let s: GainNode | null = null
    if (opts.reverb && this.reverbSend) {
      s = ctx.createGain()
      s.gain.value = opts.reverb
      g.connect(s)
      s.connect(this.reverbSend)
    }
    o.start(t0)
    o.stop(t0 + attack + dur + 0.05)
    o.onended = () => {
      o.disconnect()
      g.disconnect()
      s?.disconnect()
    }
  }

  /** Ruído filtrado com varredura de frequência (whoosh / ar). */
  private noiseSweep(
    t0: number,
    dur: number,
    peak: number,
    f0: number,
    fMid: number,
    f1: number,
    q: number,
    reverb: number,
  ): void {
    const ctx = this.ctx
    if (!ctx || !this.sfxBus || !this.noiseBuf) return
    const n = this.makeNoiseSource(ctx)
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = q
    bp.frequency.setValueAtTime(f0, t0)
    bp.frequency.exponentialRampToValueAtTime(fMid, t0 + dur * 0.45)
    bp.frequency.exponentialRampToValueAtTime(f1, t0 + dur)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.linearRampToValueAtTime(peak, t0 + dur * 0.45)
    g.gain.linearRampToValueAtTime(0.0001, t0 + dur)
    n.connect(bp)
    bp.connect(g)
    g.connect(this.sfxBus)
    let s: GainNode | null = null
    if (this.reverbSend) {
      s = ctx.createGain()
      s.gain.value = reverb
      g.connect(s)
      s.connect(this.reverbSend)
    }
    n.start(t0)
    n.stop(t0 + dur + 0.05)
    n.onended = () => {
      n.disconnect()
      bp.disconnect()
      g.disconnect()
      s?.disconnect()
    }
  }

  sfx = (name: SfxName): void => {
    const ctx = this.ctx
    if (!ctx || !this.sfxBus || !config.audio.interactionSounds) return
    if (this.state.muted || ctx.state !== 'running') return
    const t = ctx.currentTime + 0.01

    switch (name) {
      case 'hover': {
        const now = performance.now()
        if (now - this.lastHover < 120) return
        this.lastHover = now
        this.tone(2400, t, 0.004, 0.05, 0.012)
        break
      }
      case 'select':
        this.tone(880, t, 0.005, 0.7, 0.05, { reverb: 0.5 })
        this.tone(1318.5, t, 0.005, 0.45, 0.025, { reverb: 0.5 })
        break
      case 'travel':
        this.noiseSweep(t, 2.5, 0.09, 250, 2200, 300, 1.2, 0.4)
        this.tone(110, t, 1.1, 1.4, 0.03, { reverb: 0.3 })
        break
      case 'discover': {
        // Cmaj7 em arpejo, com eco por delay com feedback
        const delay = ctx.createDelay(1)
        delay.delayTime.value = 0.3
        const fb = ctx.createGain()
        fb.gain.value = 0.38
        const dg = ctx.createGain()
        dg.gain.value = 0.5
        delay.connect(fb)
        fb.connect(delay)
        delay.connect(dg)
        dg.connect(this.sfxBus)
        if (this.reverbSend) dg.connect(this.reverbSend)
        const notes = [523.25, 659.25, 987.77]
        notes.forEach((f, i) => {
          this.tone(f, t + i * 0.16, 0.01, 1.2, 0.035, { reverb: 0.7, out: delay })
          this.tone(f, t + i * 0.16, 0.01, 1.2, 0.03, { reverb: 0.7 })
          this.tone(f * 2.003, t + i * 0.16, 0.01, 0.6, 0.008, { reverb: 0.7 })
        })
        window.setTimeout(() => {
          delay.disconnect()
          fb.disconnect()
          dg.disconnect()
        }, 5000)
        break
      }
      case 'open':
        this.noiseSweep(t, 0.9, 0.04, 400, 1800, 900, 0.8, 0.5)
        this.tone(440, t + 0.1, 0.25, 0.7, 0.02, { reverb: 0.6 })
        break
      case 'close':
        this.noiseSweep(t, 0.8, 0.035, 1600, 700, 300, 0.8, 0.5)
        this.tone(330, t, 0.05, 0.6, 0.02, { reverb: 0.6 })
        break
    }
  }
}

export const audio = new AudioEngine()
