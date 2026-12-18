import type { PhotoName } from '../components/Photo'

type JournalPhoto = {
  name: PhotoName
  alt: string
  sizes: string
  caption?: string
}

type Spread = {
  layout: 'opening' | 'wide' | 'dark' | 'everyday' | 'quiet'
  photos: JournalPhoto[]
}

export const journalPath = '/life/little-moments'
export const journalOpeningSizes = '(max-width: 699px) calc(100vw - 36px), 510px'

export const journalPreviews = {
  waterfront: { name: 'waterfront', alt: 'A tree beside a waterfront path at sunset' },
  night: { name: 'night', alt: 'A dark, starry sky with a warm glow above the horizon' },
} as const

export const journalSpreads: Spread[] = [
  {
    layout: 'opening',
    photos: [
      { ...journalPreviews.waterfront, sizes: journalOpeningSizes },
      { name: 'plane', alt: 'A small plane above the skyline and water at dusk', sizes: '(max-width: 699px) 68vw, 340px' },
    ],
  },
  {
    layout: 'wide',
    photos: [
      {
        name: 'toronto',
        alt: 'The Toronto skyline across the water at sunset',
        sizes: '(max-width: 699px) calc(100vw - 36px), (max-width: 1050px) 90vw, 960px',
        caption: 'A little reminder to appreciate where I am right now.',
      },
    ],
  },
  {
    layout: 'dark',
    photos: [
      { ...journalPreviews.night, sizes: '(max-width: 374px) 62vw, (max-width: 699px) 48vw, 330px' },
      { name: 'fog', alt: 'A tower disappearing into fog', sizes: '(max-width: 374px) 52vw, (max-width: 699px) 39vw, 235px' },
    ],
  },
  {
    layout: 'everyday',
    photos: [
      { name: 'mirror', alt: 'Mahir taking a mirror selfie in a dark coat', sizes: '(max-width: 699px) 65vw, 345px' },
      {
        name: 'joy',
        alt: 'Joy lying on the floor, tongue out',
        sizes: '(max-width: 699px) 70vw, 370px',
        caption: 'Joy, easily the cutest member of my family.',
      },
    ],
  },
  {
    layout: 'quiet',
    photos: [
      { name: 'snow', alt: 'A small figure in a red jacket on a bright snowy slope', sizes: '(max-width: 699px) 66vw, 330px' },
    ],
  },
]
