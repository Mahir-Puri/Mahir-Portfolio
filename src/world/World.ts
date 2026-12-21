import type { PhotoName } from '../components/Photo'
import { pilot } from './pilot'
import { COLS, ROWS, Ripples } from './ripples'
import { scenes, type Scene } from './scenes'
import { HIDDEN, fragment, vertex } from './shaders'

// One moment of the flight: how far `from` has turned into `to`, and how far the
// camera has travelled inside each of them.
export type Flight = { from: PhotoName; to: PhotoName; mix: number; pathFrom: number; pathTo: number }
type Cloud = { vao?: WebGLVertexArrayObject; buffer: WebGLBuffer; cell: number }

const VIEW = 8 // World units from the top to the bottom of the screen, 10 units away.
const STRIDE = 8 // Bytes per particle: position in the photo, colour and disparity.
const mixNumber = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => t * t * (3 - 2 * t)

function compile(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getAttachedShaders(program)?.map((shader) => gl.getShaderInfoLog(shader)).join('\n')
    throw new Error(`World shader failed: ${log ?? gl.getProgramInfoLog(program)}`)
  }
  return program
}

async function pixels(url: string, width?: number) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  const bitmap = await createImageBitmap(await response.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
  const w = width ? Math.min(width, bitmap.width) : bitmap.width
  const h = Math.round((bitmap.height * w) / bitmap.width)
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  context.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  return context.getImageData(0, 0, w, h)
}

const FAR = 12 // Disparity of the open sky, out of 255.

// Average the open sky along each row of the photo.
function horizonColors(photo: ImageData, depth: ImageData) {
  const colors = new Float32Array(photo.height * 3)
  const rows = depth.height / 2
  let until = 0
  for (let y = 0; y < photo.height; y++) {
    const total = [0, 0, 0]
    let count = 0
    for (let x = 0; x < photo.width; x += 3) {
      const cell = Math.floor((y / photo.height) * rows) * depth.width + Math.floor((x / photo.width) * depth.width)
      if (depth.data[cell * 4] > FAR) continue
      for (let c = 0; c < 3; c++) total[c] += photo.data[(y * photo.width + x) * 4 + c]
      count++
    }
    if (count > 4) until = (y + 1) / photo.height
    for (let c = 0; c < 3; c++) colors[y * 3 + c] = count > 4 ? total[c] / count : y ? colors[y * 3 - 3 + c] : 180
  }
  return { colors, until }
}

export class World {
  readonly ripples = new Ripples()
  onSky: (top: string, low: string) => void = () => {}
  onReady: () => void = () => {}
  // True while solid page content hides the whole canvas.
  private covered = false

  private gl: WebGL2RenderingContext
  private uniforms: Record<string, WebGLUniformLocation | null> = {}
  private clouds = new Map<PhotoName, Cloud>()
  private loading = new Map<PhotoName, Promise<void>>()
  private pairs = new Map<string, WebGLVertexArrayObject>()
  private random: WebGLBuffer
  private ripple: WebGLTexture
  private count: number
  drawn: number
  private gather = 0
  private last?: Flight
  private morph?: { from: PhotoName; path: number; start: number }
  private look = [0, 0]
  private aim = [0, 0]
  private quiet = [0, 0, 1, 1]
  private calm = 0
  private frame = 0
  private before = 0
  private frames: number[] = []
  private trial?: { drawn: number; time: number }
  private paced = false
  private alive = true

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' })
    if (!gl) throw new Error('WebGL2 is unavailable')
    this.gl = gl
    const phone = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700
    this.count = this.drawn = phone ? 130_000 : 480_000

    const program = compile(gl)
    gl.useProgram(program)
    for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(program, i)!
      this.uniforms[name] = gl.getUniformLocation(program, name)
    }

    const noise = new Uint8Array(this.count * 4)
    for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 256
    this.random = this.buffer(noise)

    this.ripple = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, this.ripple)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, COLS, ROWS, 0, gl.RGBA, gl.HALF_FLOAT, this.ripples.pixels)
    for (const [key, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ]) gl.texParameteri(gl.TEXTURE_2D, key, value)

    gl.enable(gl.DEPTH_TEST)
    gl.clearColor(0, 0, 0, 0)
    this.resize()
    addEventListener('resize', this.resize)
    addEventListener('pointermove', this.move, { passive: true })
    addEventListener('pointerdown', this.press, { passive: true })
    this.frame = requestAnimationFrame(this.render)
  }

  destroy() {
    this.alive = false
    cancelAnimationFrame(this.frame)
    removeEventListener('resize', this.resize)
    removeEventListener('pointermove', this.move)
    removeEventListener('pointerdown', this.press)
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }

  // Fetch the photos in the order they will be needed.
  async prepare(names: PhotoName[]) {
    for (const name of names) {
      if (!this.alive) return
      await this.load(name).catch(() => { this.loading.delete(name) })
    }
  }

  get aspect() { return innerWidth / innerHeight }

  private buffer(data: ArrayBufferView) {
    const buffer = this.gl.createBuffer()!
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, buffer)
    this.gl.bufferData(this.gl.ARRAY_BUFFER, data, this.gl.STATIC_DRAW)
    return buffer
  }

  private load(name: PhotoName) {
    let task = this.loading.get(name)
    if (!task) this.loading.set(name, task = this.scatter(name))
    return task
  }

  // Spread every particle across the parts of the photo that matter. The R2 sequence
  // fills the plane evenly from its first point, so drawing fewer particles on a slow
  // device thins the picture without leaving holes.
  private async scatter(name: PhotoName) {
    const scene = scenes[name]
    const [photo, depth] = await Promise.all([
      pixels(`/life/photos/${name}-${scene.width}.webp`, 1000), pixels(`/life/depth/${name}.png`),
    ])
    if (!this.alive) return
    const rows = depth.height / 2
    const behind = scene.fill ? horizonColors(photo, depth) : null
    const data = new ArrayBuffer(this.count * STRIDE)
    const place = new Uint16Array(data), paint = new Uint8Array(data)
    let u = 0.5, v = 0.5, tried = 0, slice = performance.now()
    for (let i = 0; i < this.count;) {
      u = (u + 0.7548776662466927) % 1
      v = (v + 0.5698402909980532) % 1
      tried++
      const cell = Math.floor(v * rows) * depth.width + Math.floor(u * depth.width)
      const pixel = (Math.floor(v * photo.height) * photo.width + Math.floor(u * photo.width)) * 4
      const [r, g, b] = [photo.data[pixel], photo.data[pixel + 1], photo.data[pixel + 2]]
      let keep = depth.data[(cell + rows * depth.width) * 4] / 255
      if (scene.stars) keep = 0.02 + Math.max(0, (r * 0.3 + g * 0.59 + b * 0.11) / 255 - 0.12) ** 1.3 * 1.6
      if (scene.feather) {
        const edge = Math.min(u, 1 - u, v, 1 - v) / scene.feather
        if (edge < 1) keep *= edge * edge
      }
      // Give up on perfection if a photo keeps almost nothing.
      if (keep < 1 && Math.random() > keep && tried < this.count * 24) continue
      // Hand the frame back every few milliseconds so the flight never stutters.
      if (tried % 512 === 0 && performance.now() - slice > 5) {
        await new Promise((resolve) => setTimeout(resolve, 8))
        if (!this.alive) return
        slice = performance.now()
      }
      place[i * 4] = u * 65535
      place[i * 4 + 1] = v * 65535
      const lift = scene.stars ? 1.7 : 1
      paint[i * 8 + 4] = Math.min(255, r * lift)
      paint[i * 8 + 5] = Math.min(255, g * lift)
      paint[i * 8 + 6] = Math.min(255, b * lift)
      paint[i * 8 + 7] = depth.data[cell * 4] === HIDDEN ? HIDDEN + 1 : depth.data[cell * 4]
      i++
      // Add some sky behind whatever stands in front of it, for when the camera gets past.
      if (behind && i < this.count && depth.data[cell * 4] > FAR && behind.until > v && Math.random() < 0.34) {
        const row = Math.floor(v * photo.height) * 3
        const shade = 0.95 + Math.random() * 0.1
        place[i * 4] = u * 65535
        place[i * 4 + 1] = v * 65535
        for (let c = 0; c < 3; c++) paint[i * 8 + 4 + c] = Math.min(255, behind.colors[row + c] * shade)
        paint[i * 8 + 7] = HIDDEN
        i++
      }
    }
    // Side of the square each particle stands for, in photo heights.
    this.clouds.set(name, { buffer: this.buffer(paint), cell: Math.sqrt(scene.aspect / tried) })
  }

  private pair(from: PhotoName, to: PhotoName) {
    const key = `${from} ${to}`
    let vao = this.pairs.get(key)
    if (vao) return vao
    const gl = this.gl
    vao = gl.createVertexArray()!
    gl.bindVertexArray(vao)
    const attribute = (index: number, buffer: WebGLBuffer, size: number, type: number, stride: number, offset: number) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.enableVertexAttribArray(index)
      gl.vertexAttribPointer(index, size, type, true, stride, offset)
    }
    ;[from, to].forEach((name, i) => {
      const { buffer } = this.clouds.get(name)!
      attribute(i * 2, buffer, 2, gl.UNSIGNED_SHORT, STRIDE, 0)
      attribute(i * 2 + 1, buffer, 4, gl.UNSIGNED_BYTE, STRIDE, 4)
    })
    attribute(4, this.random, 4, gl.UNSIGNED_BYTE, 0, 0)
    this.pairs.set(key, vao)
    return vao
  }

  private layout(name: PhotoName, scene: Scene, path: number) {
    const portrait = this.aspect < 0.95
    const { size, at, to = at } = portrait ? scene.phone : scene
    const wide = VIEW * this.aspect
    const height = size === 'cover' ? Math.max(VIEW, wide / scene.aspect) * 1.06 : VIEW * size
    const width = height * scene.aspect
    const along = Math.max(0, Math.min(1, path))
    const x = (mixNumber(at[0], to[0], along) * wide) / 2
    const y = (mixNumber(at[1], to[1], along) * VIEW) / 2
    const { u, v, from, to: end } = scene.path
    const distance = mixNumber(from, end, path)
    const cell = this.clouds.get(name)!.cell * height * Math.sqrt(this.count / this.drawn) * (scene.fill ? 2.06 : 1.66)
    return {
      box: [width, height, x, y],
      eye: [((u - 0.5) * width + x) * distance / 10, ((0.5 - v) * height + y) * distance / 10, -distance],
      kind: [cell, scene.water ?? 2, scene.stars ? 1 : 0],
    }
  }

  // Follow the page directly while it moves from one photo to the next one along,
  // and swirl across in one go when it jumps somewhere else.
  private follow(now: number): Flight | null {
    const wanted = pilot.getFlight()
    const target = wanted.mix > 0.5 ? wanted.to : wanted.from
    const has = (name: PhotoName) => this.clouds.has(name)
    const last = this.last

    if (this.morph) {
      const t = (now - this.morph.start) / 1500
      if (t < 1 && this.last && this.last.to === target) {
        return { from: this.morph.from, to: target, mix: ease(Math.max(0, t)), pathFrom: this.morph.path, pathTo: wanted.mix > 0.5 ? wanted.pathTo : wanted.pathFrom }
      }
      this.morph = undefined
    }

    if (has(wanted.from) && has(wanted.to)) {
      const joined = !last
        || (last.from === wanted.from && last.to === wanted.to)
        || (last.mix > 0.55 && (last.to === wanted.from || last.to === wanted.to))
        || (last.mix < 0.45 && (last.from === wanted.from || last.from === wanted.to))
      if (joined) return wanted
    } else if (!has(target)) {
      void this.load(target).catch(() => {})
      return last ?? null
    }

    const shown = last && (last.mix > 0.5 ? last.to : last.from)
    const path = wanted.mix > 0.5 ? wanted.pathTo : wanted.pathFrom
    if (!last || !shown || shown === target) return { from: target, to: target, mix: 0, pathFrom: path, pathTo: path }
    this.morph = { from: shown, path: last.mix > 0.5 ? last.pathTo : last.pathFrom, start: now }
    return { from: shown, to: target, mix: 0, pathFrom: this.morph.path, pathTo: path }
  }

  // Thin the cloud on a device that cannot keep up. Some browsers cap the frame rate
  // to save power, where thinning gains nothing, so undo a cut that did not help.
  private pace(elapsed: number) {
    if (this.paced) return
    this.frames.push(elapsed)
    if (this.frames.length < 45) return
    const time = this.frames.sort((a, b) => a - b)[22]
    this.frames = []
    if (this.trial && time > this.trial.time * 0.88) {
      this.drawn = this.trial.drawn
      this.paced = true
      return
    }
    this.trial = undefined
    if (time < 24 || this.drawn < 60_000) return
    this.trial = { drawn: this.drawn, time }
    this.drawn = Math.round(this.drawn * 0.6)
  }

  private resize = () => {
    const ratio = Math.min(devicePixelRatio, 2)
    this.canvas.width = Math.round(innerWidth * ratio)
    this.canvas.height = Math.round(innerHeight * ratio)
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height)
  }

  private move = (event: PointerEvent) => {
    const x = event.clientX / innerWidth, y = event.clientY / innerHeight
    if (event.pointerType !== 'touch') this.aim = [(x - 0.5) * 0.16, (y - 0.5) * 0.09]
    if (this.covered) return
    const push = 26 / innerHeight
    const limit = (value: number) => Math.max(-3, Math.min(3, value * push))
    this.ripples.drag(x, y, limit(event.movementX), limit(event.movementY), this.aspect)
  }

  private press = (event: PointerEvent) => {
    if (this.covered || (event.target as Element).closest?.('a, button, input, dialog')) return
    this.ripples.strike(event.clientX / innerWidth, event.clientY / innerHeight, 14, 0.09, this.aspect)
  }

  private render = (now: number) => {
    if (!this.alive) return
    this.frame = requestAnimationFrame(this.render)
    const elapsed = now - this.before
    this.before = now
    const dt = Math.min(elapsed / 1000, 0.034)

    const flight = this.follow(now)
    if (!flight) return
    this.last = flight
    const gl = this.gl, u = this.uniforms
    const a = scenes[flight.from], b = scenes[flight.to]
    const sky = [0, 1].map((i) => a.sky[i].map((channel, c) => mixNumber(channel, b.sky[i][c], ease(flight.mix))))
    this.onSky(...sky.map((c) => `rgb(${c.map(Math.round).join(' ')})`) as [string, string])
    this.covered = pilot.isCovered()
    if (this.covered) return

    if (this.gather >= 1 && elapsed < 120) this.pace(elapsed)

    if (this.gather === 0) this.onReady()
    this.gather = Math.min(1, this.gather + Math.min(elapsed, 120) / 2100 + 1e-5)
    this.look = this.look.map((value, i) => value + (this.aim[i] - value) * (1 - Math.exp(-dt * 4)))
    if (this.ripples.step(dt)) {
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, COLS, ROWS, gl.RGBA, gl.HALF_FLOAT, this.ripples.pixels)
    }

    const words = pilot.getQuiet()
    if (words && words.width) {
      this.quiet = [
        ((words.left + words.width / 2) / innerWidth) * 2 - 1, 1 - ((words.top + words.height / 2) / innerHeight) * 2,
        Math.max(words.width / innerWidth, 0.1), Math.max(words.height / innerHeight, 0.1),
      ]
    }
    this.calm += ((words ? (this.aspect < 0.95 ? 0.95 : 0.86) : 0) - this.calm) * (1 - Math.exp(-dt * 7))

    const first = this.layout(flight.from, a, flight.pathFrom), second = this.layout(flight.to, b, flight.pathTo)
    gl.uniform4fv(u.u_boxA, first.box); gl.uniform4fv(u.u_boxB, second.box)
    gl.uniform3fv(u.u_eyeA, first.eye); gl.uniform3fv(u.u_eyeB, second.eye)
    gl.uniform3fv(u.u_kindA, first.kind); gl.uniform3fv(u.u_kindB, second.kind)
    gl.uniform1f(u.u_mix, flight.mix)
    gl.uniform1f(u.u_time, now / 1000 % 3600)
    gl.uniform1f(u.u_gather, this.gather)
    gl.uniform1f(u.u_pixels, this.canvas.height)
    gl.uniform1f(u.u_aspect, this.aspect)
    gl.uniform2fv(u.u_look, this.look)
    gl.uniform4fv(u.u_quiet, this.quiet)
    gl.uniform1f(u.u_calm, this.calm)
    gl.uniform3fv(u.u_skyTop, sky[0].map((c) => c / 255))
    gl.uniform3fv(u.u_skyLow, sky[1].map((c) => c / 255))
    gl.bindVertexArray(this.pair(flight.from, flight.to))
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.drawArrays(gl.POINTS, 0, this.drawn)
  }
}
