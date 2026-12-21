// A sheet of springs laid over the screen. The pointer drags it, clicks and drums
// strike it, and every particle in front of a cell moves with that cell.
export const COLS = 96
export const ROWS = 54
const CELLS = COLS * ROWS

const bits = new Float32Array(1)
const raw = new Uint32Array(bits.buffer)

// Pack a small number as a 16-bit float, flushing anything tiny to zero.
function half(value: number) {
  bits[0] = value
  const x = raw[0]
  const exponent = ((x >>> 23) & 255) - 112
  if (exponent <= 0) return 0
  return ((x >>> 16) & 0x8000) | (Math.min(exponent, 30) << 10) | ((x >>> 13) & 0x3ff)
}

export class Ripples {
  readonly pixels = new Uint16Array(CELLS * 4)
  private value = [0, 1, 2].map(() => new Float32Array(CELLS))
  private speed = [0, 1, 2].map(() => new Float32Array(CELLS))
  // Skip the work once the sheet has come to rest.
  energy = 0

  // x and y run from 0 to 1 across the screen, from the top left.
  drag(x: number, y: number, dx: number, dy: number, aspect: number) {
    this.each(x, y, 0.11, aspect, (i, weight) => {
      this.speed[0][i] += dx * weight
      this.speed[1][i] -= dy * weight
      this.speed[2][i] += Math.hypot(dx, dy) * weight * 0.12
    })
  }

  strike(x: number, y: number, strength: number, radius: number, aspect: number) {
    this.each(x, y, radius, aspect, (i, weight) => { this.speed[2][i] += strength * weight })
  }

  // Shake a whole horizontal band at once, like a plucked string.
  pluck(y: number, strength: number) {
    const row = y * ROWS
    for (let r = 1; r < ROWS - 1; r++) {
      const weight = Math.exp(-((r - row) ** 2) / 5)
      if (weight < 0.02) continue
      for (let c = 1; c < COLS - 1; c++) this.speed[1][r * COLS + c] += strength * weight * Math.sin((c / COLS) * Math.PI)
    }
    this.energy = 1
  }

  private each(x: number, y: number, radius: number, aspect: number, apply: (cell: number, weight: number) => void) {
    for (let r = 1; r < ROWS - 1; r++) {
      for (let c = 1; c < COLS - 1; c++) {
        const distance = Math.hypot((c / COLS - x) * aspect, r / ROWS - y) / radius
        if (distance < 2) apply(r * COLS + c, Math.exp(-distance * distance * 2))
      }
    }
    this.energy = 1
  }

  // Advance in short, equal steps. Waves this fast tear the grid apart in long ones.
  step(seconds: number) {
    if (this.energy < 0.0004) return false
    const steps = Math.max(1, Math.ceil(seconds / 0.009))
    for (let i = 0; i < steps; i++) this.advance(seconds / steps)
    return true
  }

  private advance(dt: number) {
    let energy = 0
    for (let field = 0; field < 3; field++) {
      const value = this.value[field], speed = this.speed[field]
      const [stiffness, damping, spread] = field === 2 ? [6, 2.2, 620] : [46, 5, 130]
      const fade = Math.exp(-damping * dt)
      for (let r = 1; r < ROWS - 1; r++) {
        for (let c = 1; c < COLS - 1; c++) {
          const i = r * COLS + c
          const around = value[i - 1] + value[i + 1] + value[i - COLS] + value[i + COLS] - 4 * value[i]
          speed[i] = (speed[i] + (around * spread - value[i] * stiffness) * dt) * fade
        }
      }
      for (let i = 0; i < CELLS; i++) {
        value[i] = Math.max(-1.1, Math.min(1.1, value[i] + speed[i] * dt))
        energy += Math.abs(value[i]) + Math.abs(speed[i]) * 0.05
        this.pixels[i * 4 + field] = half(value[i])
      }
    }
    this.energy = energy / CELLS
  }
}
