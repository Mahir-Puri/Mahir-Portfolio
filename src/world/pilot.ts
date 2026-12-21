import type { PhotoName } from '../components/Photo'
import type { Flight, World } from './World'
import { scenes } from './scenes'

type Box = Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>

// The page steers and the world follows. Pages replace these three functions
// when they mount, and the running world reads them on every frame.
export const pilot: {
  world: World | null
  getFlight: () => Flight
  getQuiet: () => Box | null
  isCovered: () => boolean
} = {
  world: null,
  getFlight: () => ({ from: 'mahir', to: 'mahir', mix: 0, pathFrom: 0, pathTo: 0 }),
  getQuiet: () => null,
  isCovered: () => false,
}

const cities: Record<string, PhotoName> = { delhi: 'delhi-arch', victoria: 'victoria', toronto: 'toronto' }

// Pick the photo that greets each inner page.
export function photoForPath(path: string): PhotoName {
  if (path === '/') return 'mahir'
  if (path === '/about') return 'uvic-hoodie'
  if (path === '/life') return 'delhi-train'
  if (path === '/life/little-moments') return 'plane'
  if (path.startsWith('/life/')) return cities[path.slice(6)] ?? 'snow'
  if (path === '/projects') return 'laptop'
  if (path.startsWith('/project/')) return 'night'
  if (path.startsWith('/experience')) return path.endsWith('cyber-tech') ? 'fog' : 'toronto'
  return path === '/privacy' ? 'fog' : 'snow'
}

// Titles over a dark photo need light lettering.
export function darkSky(path: string) {
  return path !== '/' && ['delhi-train', 'night', 'toronto', 'plane', 'delhi-tower'].includes(photoForPath(path))
}

// Measure the lettering itself, since a heading's own box runs the full width of the page.
function boxAround(elements: Iterable<Element>): Box | null {
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity
  const range = document.createRange()
  for (const element of elements) {
    range.selectNodeContents(element)
    for (const rect of range.getClientRects()) {
      left = Math.min(left, rect.left)
      top = Math.min(top, rect.top)
      right = Math.max(right, rect.right)
      bottom = Math.max(bottom, rect.bottom)
    }
  }
  return right > left ? { left, top, width: right - left, height: bottom - top } : null
}

// Hold one photo behind the title of an inner page and drift into it on scroll.
export function steerPage(path: string) {
  const photo = photoForPath(path)
  // Begin where the camera stands exactly where the photo was taken from.
  const { from, to } = scenes[photo].path
  const start = -from / (to - from)
  // Project pages also carry small print on the right, so calm the stars behind both.
  const lettering = photo === 'night' ? '.work-title-block > *, .work-facts > *' : '.work-title-block > *, .story-title > *'
  pilot.getFlight = () => {
    const along = start + (scrollY / innerHeight) * 0.45
    return { from: photo, to: photo, mix: 0, pathFrom: along, pathTo: along }
  }
  pilot.getQuiet = () => boxAround(document.querySelectorAll(lettering))
  pilot.isCovered = () => scrollY > innerHeight * 0.98
}

const clamp = (value: number) => Math.max(0, Math.min(1, value))

// Turn the scroll position of the homepage into a flight through its chapters.
export function steerHome(root: HTMLElement) {
  const chapters = [...root.querySelectorAll<HTMLElement>('[data-photo]')]
  const solids = [...root.querySelectorAll<HTMLElement>('[data-solid]')]
  const words = chapters.map((chapter) => chapter.querySelector<HTMLElement>('.words'))
  const photo = (index: number) => chapters[index].dataset.photo as PhotoName
  let y = scrollY
  let before = performance.now()
  let active = 0

  const show = (index: number, value: number) => {
    const element = words[index]
    if (!element) return
    const next = value.toFixed(2)
    if (element.dataset.shown === next) return
    element.dataset.shown = next
    element.style.opacity = next
    element.style.pointerEvents = value < 0.3 ? 'none' : ''
  }

  pilot.getFlight = () => {
    const now = performance.now()
    const target = scrollY
    y = Math.abs(target - y) > innerHeight * 2.6 ? target : y + (target - y) * (1 - Math.exp(-(now - before) / 110))
    before = now

    const height = innerHeight
    let index = 0
    while (index < chapters.length - 1 && chapters[index + 1].offsetTop <= y + 1) index++
    const chapter = chapters[index]
    const top = chapter.offsetTop, end = top + chapter.offsetHeight - height
    const path = end > top ? (y - top) / (end - top) : 0.5

    let flight: Flight = { from: photo(index), to: photo(index), mix: 0, pathFrom: path, pathTo: path }
    let mix = 0
    if (y > end && index < chapters.length - 1) {
      const next = chapters[index + 1].offsetTop
      const start = Math.max(end, next - height)
      mix = clamp((y - start) / (next - start))
      flight = { from: photo(index), to: photo(index + 1), mix, pathFrom: 1 + mix * 0.3, pathTo: (mix - 1) * 0.22 }
    }

    active = mix > 0.5 ? index + 1 : index
    chapters.forEach((_, i) => {
      show(i, i === index ? clamp(1 - mix / 0.42) : i === index + 1 ? clamp((mix - 0.62) / 0.38) : 0)
    })
    const opening = index === 0 ? clamp(path) + mix : 9
    const closing = index === chapters.length - 1 ? 1 : index === chapters.length - 2 ? mix : 0
    root.style.setProperty('--opening', Math.min(opening, 2).toFixed(4))
    root.style.setProperty('--closing', closing.toFixed(4))
    return flight
  }
  pilot.getQuiet = () => {
    const element = words[active]
    if (!element || Number(element.style.opacity || 1) <= 0.25) return null
    // Words beside a photo can sit over it untouched. A narrow screen stacks the two.
    const { loud } = element.dataset
    if (loud === 'true' || (loud && innerWidth > innerHeight * 0.95)) return null
    return element.getBoundingClientRect()
  }
  pilot.isCovered = () => solids.some((solid) => {
    const { top, bottom } = solid.getBoundingClientRect()
    return top <= 0 && bottom >= innerHeight
  })
}
