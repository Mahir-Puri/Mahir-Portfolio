// A small drum kit and guitar, synthesised on the spot so there are no audio files.
let audio: AudioContext | undefined
let output: AudioNode

function start() {
  if (!audio) {
    audio = new AudioContext()
    const limiter = audio.createDynamicsCompressor()
    limiter.connect(audio.destination)
    output = limiter
  }
  if (audio.state === 'suspended') void audio.resume()
  return audio
}

function envelope(ctx: AudioContext, peak: number, seconds: number) {
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(peak, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds)
  gain.connect(output)
  return gain
}

function tone(from: number, to: number, seconds: number, peak: number, type: OscillatorType = 'sine') {
  const ctx = start(), oscillator = ctx.createOscillator()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(from, ctx.currentTime)
  oscillator.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + seconds * 0.6)
  oscillator.connect(envelope(ctx, peak, seconds))
  oscillator.start()
  oscillator.stop(ctx.currentTime + seconds)
}

function hiss(seconds: number, peak: number, type: BiquadFilterType, frequency: number) {
  const ctx = start(), length = Math.ceil(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate), data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter()
  source.buffer = buffer
  filter.type = type
  filter.frequency.value = frequency
  source.connect(filter).connect(envelope(ctx, peak, seconds))
  source.start()
}

export type Drum = 'kick' | 'snare' | 'tom' | 'hat' | 'crash'

export function hit(drum: Drum) {
  if (drum === 'kick') tone(155, 42, 0.42, 1)
  if (drum === 'snare') { tone(210, 150, 0.14, 0.45, 'triangle'); hiss(0.2, 0.5, 'highpass', 1700) }
  if (drum === 'tom') tone(190, 88, 0.4, 0.75)
  if (drum === 'hat') hiss(0.07, 0.28, 'highpass', 7800)
  if (drum === 'crash') { hiss(1.5, 0.32, 'highpass', 4200); hiss(0.5, 0.15, 'bandpass', 2500) }
}

// Karplus-Strong: a burst of noise in a short loop that averages itself into a string.
export function pluck(frequency: number) {
  const ctx = start(), rate = ctx.sampleRate, length = Math.floor(rate * 2.4)
  const buffer = ctx.createBuffer(1, length, rate), data = buffer.getChannelData(0)
  const period = Math.round(rate / frequency)
  for (let i = 0; i < length; i++) {
    data[i] = i < period ? (Math.random() * 2 - 1) * 0.5 : (data[i - period] + data[i - period + (i > period ? -1 : 0)]) * 0.498
  }
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.connect(envelope(ctx, 0.6, 2.4))
  source.start()
}
