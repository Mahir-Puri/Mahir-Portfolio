import { homePortrait, photoSrcSet, waterfrontPhoto } from '../data/photoSources'

const PHOTOS = {
  mahir: homePortrait,
  delhi: { width: 800, height: 983, sources: [320, 560, 800], sizes: '(max-width: 700px) 45vw, 270px' },
  victoria: { width: 800, height: 916, sources: [320, 560, 800], sizes: '(max-width: 700px) 54vw, 340px' },
  toronto: { width: 1280, height: 960, sources: [400, 640, 960, 1280], sizes: '(max-width: 700px) calc(100vw - 36px), 550px' },
  joy: { width: 860, height: 1147, sources: [240, 400, 640, 860], sizes: '(max-width: 480px) 45vw, 259px' },
  waterfront: waterfrontPhoto,
  night: { width: 640, height: 1138, sources: [240, 400, 640], sizes: '(max-width: 700px) 40vw, 215px' },
  'delhi-arch': { width: 800, height: 1144, sources: [320, 560, 800] },
  'delhi-tower': { width: 720, height: 1049, sources: [320, 480, 720] },
  'delhi-train': { width: 800, height: 866, sources: [320, 560, 800] },
  'uvic-hoodie': { width: 800, height: 1067, sources: [320, 560, 800] },
  laptop: { width: 800, height: 1067, sources: [320, 560, 800] },
  fog: { width: 640, height: 1135, sources: [280, 480, 640] },
  snow: { width: 640, height: 1241, sources: [280, 480, 640] },
  plane: { width: 800, height: 1422, sources: [320, 560, 800] },
  mirror: { width: 640, height: 897, sources: [280, 480, 640] },
} satisfies Record<string, { width: number; height: number; sources: number[]; sizes?: string }>

export type PhotoName = keyof typeof PHOTOS

// Render a cleared photograph with reserved dimensions and width candidates.
export default function Photo({ name, alt, sizes, eager = false, priority = false }: {
  name: PhotoName; alt: string; sizes?: string; eager?: boolean; priority?: boolean
}) {
  const photo = PHOTOS[name]
  const { width, height, sources } = photo
  const displaySizes = sizes ?? ('sizes' in photo ? photo.sizes : undefined)
  const base = `/life/photos/${name}`
  return (
    <picture>
      <source type="image/webp" srcSet={photoSrcSet(name, sources)} sizes={displaySizes} />
      <img src={`${base}.jpg`} width={width} height={height} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} />
    </picture>
  )
}
