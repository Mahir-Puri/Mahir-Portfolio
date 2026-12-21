import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'

function Switch({ on, onChange, children }: { on: boolean; onChange: (on: boolean) => void; children: string }) {
  return (
    <button type="button" className="switch" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span className="switch-track" aria-hidden="true" />{children}
    </button>
  )
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const dollars = (cents: number) => `${cents < 0 ? '−' : ''}$${(Math.abs(cents) / 100).toFixed(2)}`

// BidForge. Two bids reach the same dollar, with and without the lock.
export function LastDollar() {
  const [locked, setLocked] = useState(false)
  const [step, setStep] = useState(0)
  const [winner, setWinner] = useState(0)
  const run = useRef(0)

  async function bid() {
    const id = ++run.current
    setWinner(Math.random() < 0.5 ? 0 : 1)
    for (const [next, pause] of [[0, 60], [1, 620], [2, 760], [3, 0]]) {
      if (run.current !== id) return
      setStep(next)
      await wait(pause)
    }
  }
  function change(on: boolean) { run.current++; setStep(0); setLocked(on) }
  useEffect(() => () => { run.current++ }, [])

  const left = step < 2 ? 1 : locked ? 0 : step === 2 ? 0 : -1
  const message = step < 3
    ? step === 0 ? 'One dollar left in the budget. Two ads want it.' : 'Both ads check the budget. Both see $1.00.'
    : locked ? `Ad ${'AB'[winner]} reserved the dollar. Ad ${'BA'[winner]} waited its turn, saw $0.00 and was turned away.`
      : 'Both ads spent the same dollar. The budget is now a dollar in debt.'

  return (
    <div className="machine last-dollar" data-step={step} data-locked={locked} data-winner={winner}>
      <div className="duel" aria-hidden="true">
        {['A', 'B'].map((name, i) => <span key={name} className={`coin coin-${name.toLowerCase()} ${locked && i !== winner ? 'loses' : ''}`}><b>Ad {name}</b>$1.00</span>)}
        <span className={`vault ${left < 0 ? 'broke' : ''}`}><small>Budget left</small>{dollars(left * 100)}</span>
      </div>
      <p className="machine-message" aria-live="polite">{message}</p>
      <div className="machine-controls">
        <button type="button" className="press" onClick={bid}>Bid at the same time</button>
        <Switch on={locked} onChange={change}>Lock the budget</Switch>
      </div>
    </div>
  )
}

const SEARCHES = 600
const SCALE = 120 // Milliseconds across the chart.

// Fix the random waits once, so moving the line changes only the policy.
function makeSearches() {
  let seed = 7
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  const wobble = () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random())
  return Array.from({ length: SEARCHES }, (_, i) => ({
    primary: 1.5 * Math.exp(wobble() * 0.33) + (i % 20 === 7 ? 100 : 0),
    backup: 1.5 * Math.exp(wobble() * 0.33),
    lane: random(),
  }))
}

// SlowSearch. Drag the moment when the gateway gives up waiting and asks a second server.
export function BackupLine() {
  const [delay, setDelay] = useState(SCALE)
  const canvas = useRef<HTMLCanvasElement>(null)
  const shown = useRef<Float32Array>()
  const searches = useMemo(makeSearches, [])
  const waits = searches.map(({ primary, backup }) => Math.min(primary, delay + backup))
  const p99 = [...waits].sort((a, b) => a - b)[Math.floor(SEARCHES * 0.99)]
  const extra = (searches.filter(({ primary }) => primary > delay).length / SEARCHES) * 100

  useEffect(() => {
    const element = canvas.current!, context = element.getContext('2d')!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const x = shown.current ??= Float32Array.from(waits)
    let frame = 0
    const draw = () => {
      const { clientWidth: w, clientHeight: h } = element
      const ratio = Math.min(devicePixelRatio, 2)
      if (element.width !== Math.round(w * ratio)) { element.width = Math.round(w * ratio); element.height = Math.round(h * ratio) }
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, w, h)
      let moving = false
      searches.forEach(({ primary, lane }, i) => {
        const gap = waits[i] - x[i]
        x[i] = still || Math.abs(gap) < 0.05 ? waits[i] : x[i] + gap * 0.16
        moving ||= x[i] !== waits[i]
        const rescued = primary > delay
        context.fillStyle = rescued ? '#ffc545' : waits[i] > 50 ? '#ff7a5c' : '#ffffff'
        context.globalAlpha = rescued || waits[i] > 50 ? 1 : 0.62
        context.beginPath()
        context.arc(6 + (x[i] / SCALE) * (w - 12), 8 + lane * (h - 16), rescued || waits[i] > 50 ? 4.5 : 2.6, 0, 7)
        context.fill()
      })
      if (moving) frame = requestAnimationFrame(draw)
    }
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(element)
    return () => { cancelAnimationFrame(frame); observer.disconnect() }
  })

  return (
    <div className="machine backup-line">
      <dl className="readouts">
        <div><dt>Slowest 1% wait at least</dt><dd>{p99.toFixed(1)} ms</dd></div>
        <div><dt>Extra requests per 100</dt><dd>{extra.toFixed(0)}</dd></div>
      </dl>
      <div className="race" style={{ '--line': delay / SCALE } as CSSProperties}>
        <canvas ref={canvas} aria-hidden="true" />
        <span className="race-line" aria-hidden="true"><b>{delay >= SCALE ? 'Drag me left' : delay === 0 ? 'Ask both at once' : `Ask again at ${delay} ms`}</b></span>
        <input type="range" id="backup-delay" min={0} max={SCALE} step={1} value={delay} onChange={(event) => setDelay(+event.target.value)}
          aria-label="Milliseconds to wait before asking a second server" aria-valuetext={`${delay} milliseconds`} />
      </div>
      <p className="race-axis" aria-hidden="true"><span>0 ms</span><span>Each dot is one search</span><span>120 ms</span></p>
      <div className="machine-controls">
        <button type="button" className="press" onClick={() => setDelay(5)}>Try 5 ms</button>
        <button type="button" className="press quiet" onClick={() => setDelay(0)}>Always ask both</button>
        <button type="button" className="press quiet" onClick={() => setDelay(SCALE)}>Never ask twice</button>
      </div>
    </div>
  )
}

type Envelope = { id: number; accepted: boolean }

// RTPN. Send the same payment as often as you like.
export function PayOnce() {
  const [keyed, setKeyed] = useState(true)
  const [presses, setPresses] = useState(0)
  const [moved, setMoved] = useState(0)
  const [flying, setFlying] = useState<Envelope[]>([])
  const start = 200

  function send() {
    const accepted = moved < start && (!keyed || presses === 0)
    const id = Date.now() + Math.random()
    setPresses(presses + 1)
    if (accepted) setMoved(moved + 20)
    setFlying((all) => [...all.slice(-11), { id, accepted }])
  }
  function reset(on = keyed) { setKeyed(on); setPresses(0); setMoved(0); setFlying([]) }

  return (
    <div className="machine pay-once">
      <div className="banks">
        <p><small>Your bank</small>{dollars((start - moved) * 100)}</p>
        <div className="wire" aria-hidden="true">
          {flying.map(({ id, accepted }) => <span key={id} className={accepted ? 'note' : 'note bounced'} onAnimationEnd={() => setFlying((all) => all.filter((item) => item.id !== id))}>$20</span>)}
        </div>
        <p><small>Their bank</small>{dollars(moved * 100)}</p>
      </div>
      <button type="button" className="press huge" onClick={send}>{presses ? 'Send it again' : 'Send $20'}</button>
      <p className="machine-message" aria-live="polite">
        {presses === 0 ? 'Did it go through? Better press it a few more times.'
          : `You pressed ${presses === 1 ? 'once' : `${presses} times`}. $${moved} moved.${presses > 1 ? keyed ? ' The ledger knew it was the same payment.' : ' Every retry was charged.' : ''}`}
      </p>
      <div className="machine-controls">
        <Switch on={keyed} onChange={reset}>Give the payment its own key</Switch>
        <button type="button" className="press quiet" onClick={() => reset()}>Start over</button>
      </div>
    </div>
  )
}

const shelf = [
  { name: 'Hoodie', price: 8000, hoodie: true },
  { name: 'Hoodie', price: 6000, hoodie: true },
  { name: 'Beanie', price: 2400, hoodie: false },
]

// The rules of CartProof's weekend sale: 25% off hoodies, then $20 off from $100.
function ring(cart: number[], checkBefore: boolean) {
  const subtotal = cart.reduce((sum, count, i) => sum + count * shelf[i].price, 0)
  const hoodies = cart.reduce((sum, count, i) => sum + (shelf[i].hoodie ? count * shelf[i].price * 0.25 : 0), 0)
  const basis = checkBefore ? subtotal : subtotal - hoodies
  const order = basis >= 10000 ? 2000 : 0
  return { hoodies, basis, order, total: subtotal - hoodies - order }
}

function Receipt({ cart, checkBefore, title }: { cart: number[]; checkBefore: boolean; title: string }) {
  const { hoodies, basis, order, total } = ring(cart, checkBefore)
  return (
    <div className="receipt">
      <h4>{title}</h4>
      <ul>
        {cart.map((count, i) => count > 0 && <li key={i}><span>{count} × {shelf[i].name}</span><span>{dollars(count * shelf[i].price)}</span></li>)}
        {hoodies > 0 && <li><span>25% off hoodies</span><span>{dollars(-hoodies)}</span></li>}
        <li className="basis"><span>Counts towards $100</span><span>{dollars(basis)}</span></li>
        <li><span>$20 off $100</span><span>{order ? dollars(-order) : 'No'}</span></li>
      </ul>
      <p><span>Pay</span><strong>{dollars(total)}</strong></p>
    </div>
  )
}

// CartProof. Two readings of one sale, and a search for the smallest cart that splits them.
export function TwoReceipts() {
  const [cart, setCart] = useState([1, 0, 1])
  const [searching, setSearching] = useState(false)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  const gap = ring(cart, false).total - ring(cart, true).total

  async function search() {
    setSearching(true)
    for (let size = 1; size <= 4; size++) {
      const carts: number[][] = []
      for (let a = 0; a <= size; a++) for (let b = 0; a + b <= size; b++) carts.push([a, b, size - a - b])
      carts.sort((a, b) => ring(a, true).basis - ring(b, true).basis)
      for (const next of carts) {
        if (!alive.current) return
        setCart(next)
        await wait(260)
        if (ring(next, true).total !== ring(next, false).total) { setSearching(false); return }
      }
    }
  }
  const change = (index: number, by: number) => setCart(cart.map((count, i) => (i === index ? Math.max(0, Math.min(4, count + by)) : count)))

  return (
    <div className="machine two-receipts">
      <ul className="shelf">
        {shelf.map(({ name, price }, i) => (
          <li key={price}>
            <span>{name} {dollars(price)}</span>
            <span className="stepper">
              <button type="button" disabled={searching} aria-label={`Remove a ${dollars(price)} ${name}`} onClick={() => change(i, -1)}>−</button>
              <output aria-label={`${dollars(price)} ${name} count`}>{cart[i]}</output>
              <button type="button" disabled={searching} aria-label={`Add a ${dollars(price)} ${name}`} onClick={() => change(i, 1)}>+</button>
            </span>
          </li>
        ))}
      </ul>
      <div className={gap ? 'receipts apart' : 'receipts'}>
        <Receipt cart={cart} checkBefore={false} title="Check $100 after the discount" />
        <Receipt cart={cart} checkBefore title="Check $100 before the discount" />
      </div>
      <p className="machine-message" aria-live="polite">{searching ? 'Trying every cart, smallest first…' : gap ? `Same cart, ${dollars(gap)} apart.` : 'Both rules agree on this cart.'}</p>
      <div className="machine-controls">
        <button type="button" className="press" disabled={searching} onClick={search}>Find the smallest cart that disagrees</button>
      </div>
    </div>
  )
}

const ACROSS = 16, DOWN = 10

function shuffled() {
  const order = Array.from({ length: ACROSS * DOWN }, (_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

// MARMOTSat. A picture arrives in pieces, in whatever order the radio manages.
export function PacketPicture() {
  const [order, setOrder] = useState(shuffled) // order[n] is the piece that arrives nth
  const [arrived, setArrived] = useState(58)
  const [numbered, setNumbered] = useState(false)
  const total = ACROSS * DOWN

  useEffect(() => {
    if (arrived >= total) return
    if (arrived === 58) return // Rest half received until someone starts a pass.
    const timer = setTimeout(() => setArrived(arrived + 1), 24)
    return () => clearTimeout(timer)
  }, [arrived, total])

  function pass() { setOrder(shuffled()); setArrived(0) }

  return (
    <div className="machine packet-picture">
      <div className="picture" role="img" aria-label={numbered ? 'The Toronto skyline, rebuilt from its pieces' : 'A photo of the Toronto skyline with its pieces out of order'}>
        {order.map((piece, n) => {
          const spot = numbered ? piece : n
          return <span key={piece} style={{
            '--x': spot % ACROSS, '--y': Math.floor(spot / ACROSS),
            backgroundPosition: `${((piece % ACROSS) / (ACROSS - 1)) * 100}% ${(Math.floor(piece / ACROSS) / (DOWN - 1)) * 100}%`,
          } as CSSProperties} className={n < arrived ? 'landed' : undefined} />
        })}
      </div>
      <p className="machine-message" aria-live="off">{arrived} of {total} pieces received. {numbered ? 'Each one knows where it belongs.' : 'Placed in the order they arrived.'}</p>
      <div className="machine-controls">
        <button type="button" className="press" onClick={pass}>Start a new pass</button>
        <Switch on={numbered} onChange={(on) => { setNumbered(on); if (arrived === 58) setArrived(59) }}>Read each piece’s position</Switch>
      </div>
    </div>
  )
}
