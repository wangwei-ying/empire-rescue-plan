// Synthesized classical Ming court SFX via Web Audio API (zero external audio dependencies)
let ctx: AudioContext | null = null
let enabled = true

function getCtx(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null
  try {
    if (!ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      if (!AudioCtor) return null
      ctx = new AudioCtor()
    }
    if (ctx.state === 'suspended') {
      void ctx.resume()
    }
    return ctx
  } catch {
    return null
  }
}

export function setSoundEnabled(val: boolean) {
  enabled = val
}

export function playStamp() {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(145, now)
  osc.frequency.exponentialRampToValueAtTime(48, now + 0.11)
  gain.gain.setValueAtTime(0.22, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13)
  osc.connect(gain)
  gain.connect(c.destination)
  osc.start(now)
  osc.stop(now + 0.14)
}

export function playPageFlip() {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime
  const bufferSize = Math.floor(c.sampleRate * 0.08)
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize) * 0.35
  }
  const src = c.createBufferSource()
  src.buffer = buffer
  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(1600, now)
  const gain = c.createGain()
  gain.gain.setValueAtTime(0.14, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)
  src.connect(filter)
  filter.connect(gain)
  gain.connect(c.destination)
  src.start(now)
}

export function playGong() {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime
  const freqs = [110, 165, 246.9, 329.6]
  freqs.forEach((f, idx) => {
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = idx === 0 ? 'sine' : 'triangle'
    osc.frequency.setValueAtTime(f, now)
    osc.frequency.exponentialRampToValueAtTime(f * 0.985, now + 0.95)
    gain.gain.setValueAtTime(idx === 0 ? 0.16 : 0.05, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95)
    osc.connect(gain)
    gain.connect(c.destination)
    osc.start(now)
    osc.stop(now + 0.96)
  })
}

export function playBurn() {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(72, now)
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.25)
  gain.gain.setValueAtTime(0.24, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)
  osc.connect(gain)
  gain.connect(c.destination)
  osc.start(now)
  osc.stop(now + 0.3)
}

export function playGuqinNote(freq = 293.66) {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(freq, now)
  gain.gain.setValueAtTime(0.11, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65)
  osc.connect(gain)
  gain.connect(c.destination)
  osc.start(now)
  osc.stop(now + 0.66)
}
