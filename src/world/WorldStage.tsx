import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import type { PhotoName } from '../components/Photo'
import { photoForPath, pilot, steerPage } from './pilot'
import { World } from './World'

// The order of the homepage flight, so each photo is ready before it is needed.
const journey: PhotoName[] = ['mahir', 'delhi', 'delhi-arch', 'delhi-train', 'night', 'victoria', 'laptop', 'toronto', 'fog', 'joy', 'waterfront', 'snow']

// Keep one particle world alive behind every page, so following a link turns one
// photo into another. Without WebGL, or with reduced motion, pages show the photos themselves.
export default function WorldStage() {
  const { pathname } = useLocation()
  const stage = useRef<HTMLDivElement>(null)
  const first = useRef(pathname)

  useEffect(() => {
    if (pathname !== '/') steerPage(pathname)
  }, [pathname])

  useEffect(() => {
    const page = document.documentElement
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = document.createElement('canvas')
    let world: World
    try {
      world = new World(canvas)
    } catch (error) {
      console.warn(error)
      return
    }
    pilot.world = world
    page.classList.add('has-world')
    stage.current!.append(canvas)
    world.onSky = (top, low) => {
      stage.current?.style.setProperty('--sky-top', top)
      stage.current?.style.setProperty('--sky-low', low)
    }
    const start = photoForPath(first.current)
    void world.prepare([start, ...(first.current === '/' ? journey : [])])
    return () => {
      world.destroy()
      pilot.world = null
      canvas.remove()
      page.classList.remove('has-world')
    }
  }, [])

  // Reaching the homepage from an inner page still needs the whole flight.
  useEffect(() => {
    if (pathname === '/') void pilot.world?.prepare(journey)
  }, [pathname])

  return <div className="stage" ref={stage} aria-hidden="true" />
}
