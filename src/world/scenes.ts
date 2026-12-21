import type { PhotoName } from '../components/Photo'

type RGB = [number, number, number]

export type Scene = {
  // Largest WebP width on disk, and the photo's width divided by its height.
  width: number
  aspect: number
  // Photo height in screen heights, or 'cover' to fill the screen.
  size: number | 'cover'
  // Where the photo sits, from -1 to 1 across the screen, at the start and end of a chapter.
  at: [number, number]
  to?: [number, number]
  // The same two values for a portrait screen.
  phone: { size: number | 'cover'; at: [number, number]; to?: [number, number] }
  // The camera flies along the line of sight through this point of the photo,
  // from the first distance to the second. The subject usually sits 10 units away.
  path: { u: number; v: number; from: number; to: number }
  sky: [RGB, RGB]
  // How far particles thin out towards the edges, as a share of the photo.
  feather: number
  // Row where water starts, for photos with a shoreline.
  water?: number
  // Scatter the particles through depth and light only the bright ones.
  stars?: boolean
  // Fill in the sky hidden behind the foreground.
  fill?: boolean
}

const hex = (value: string): RGB => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)) as RGB

export const scenes: Record<PhotoName, Scene> = {
  mahir: {
    width: 800, aspect: 1, size: 0.92, at: [0, -0.1], phone: { size: 0.56, at: [0, -0.02] },
    path: { u: 0.52, v: 0.4, from: 0, to: 1.6 }, sky: [hex('#ffb02e'), hex('#ff8a3c')], feather: 0,
  },
  delhi: {
    width: 800, aspect: 800 / 983, size: 0.98, at: [0.42, -0.04], phone: { size: 0.56, at: [0, 0.36] },
    path: { u: 0.5, v: 0.4, from: -0.6, to: 1.6 }, sky: [hex('#e9d58f'), hex('#d9b765')], feather: 0.05,
  },
  'delhi-arch': {
    width: 800, aspect: 800 / 1144, size: 1.3, at: [0.42, 0.12], to: [0, 0.2], phone: { size: 'cover', at: [0, 0.2] },
    path: { u: 0.53, v: 0.63, from: -0.3, to: 11.4 }, sky: [hex('#eda75f'), hex('#d27f4c')], feather: 0.16, fill: true,
  },
  'delhi-train': {
    width: 800, aspect: 800 / 866, size: 'cover', at: [-0.1, 0.1], phone: { size: 'cover', at: [-0.2, 0.1] },
    path: { u: 0.585, v: 0.555, from: 0, to: 13 }, sky: [hex('#5a4275'), hex('#c4594f')], feather: 0.04, fill: true,
  },
  'delhi-tower': {
    width: 720, aspect: 720 / 1049, size: 1.05, at: [0.45, 0], phone: { size: 0.72, at: [0.1, 0.24] },
    path: { u: 0.5, v: 0.4, from: 0, to: 2 }, sky: [hex('#0c0d14'), hex('#241a16')], feather: 0.06,
  },
  night: {
    width: 640, aspect: 640 / 1138, size: 'cover', at: [0, 0], phone: { size: 'cover', at: [0, 0] },
    path: { u: 0.5, v: 0.5, from: 0, to: 34 }, sky: [hex('#0a1020'), hex('#1c2036')], feather: 0, stars: true,
  },
  victoria: {
    width: 800, aspect: 800 / 916, size: 'cover', at: [0.1, 0.05], phone: { size: 'cover', at: [0, 0.1] },
    path: { u: 0.45, v: 0.72, from: -0.5, to: 5 }, sky: [hex('#e3ebf3'), hex('#c3d09a')], feather: 0.05, fill: true,
  },
  laptop: {
    width: 800, aspect: 800 / 1067, size: 1.16, at: [0.44, -0.02], phone: { size: 0.72, at: [0, 0.3] },
    path: { u: 0.5, v: 0.5, from: -0.4, to: 1.6 }, sky: [hex('#f7f8fa'), hex('#dfe5ee')], feather: 0.07,
  },
  toronto: {
    width: 1280, aspect: 1280 / 960, size: 'cover', at: [0, 0.12], phone: { size: 0.8, at: [-0.1, 0.2] },
    path: { u: 0.5, v: 0.72, from: -0.4, to: 5 }, sky: [hex('#77717f'), hex('#8a5a55')], feather: 0.03, water: 0.775, fill: true,
  },
  fog: {
    width: 640, aspect: 640 / 1135, size: 1.25, at: [0.82, 0.02], phone: { size: 1, at: [0.62, 0.1] },
    path: { u: 0.49, v: 0.45, from: 0, to: 2.4 }, sky: [hex('#eceef0'), hex('#dcdfe3')], feather: 0.1,
  },
  joy: {
    width: 860, aspect: 860 / 1147, size: 1.24, at: [0.42, -0.06], phone: { size: 0.72, at: [0, 0.34] },
    path: { u: 0.4, v: 0.3, from: -0.5, to: 1.5 }, sky: [hex('#ff8f6b'), hex('#f9b07c')], feather: 0.05,
  },
  waterfront: {
    width: 800, aspect: 800 / 1067, size: 'cover', at: [0, 0.32], phone: { size: 'cover', at: [0, 0.1] },
    path: { u: 0.5, v: 0.63, from: 0, to: 0.6 }, sky: [hex('#7f9cbd'), hex('#3f3a2a')], feather: 0, water: 0.66,
  },
  snow: {
    width: 640, aspect: 640 / 1241, size: 1.5, at: [0.45, -0.2], phone: { size: 1, at: [0, 0.1] },
    path: { u: 0.4, v: 0.3, from: 0, to: 1.6 }, sky: [hex('#3f8fcf'), hex('#e8eef6')], feather: 0.1, fill: true,
  },
  plane: {
    width: 800, aspect: 800 / 1422, size: 1.4, at: [0.45, -0.12], phone: { size: 1, at: [0, 0.12] },
    path: { u: 0.5, v: 0.55, from: 0, to: 2.4 }, sky: [hex('#74808f'), hex('#545a66')], feather: 0.1, water: 0.592,
  },
  mirror: {
    width: 640, aspect: 640 / 897, size: 1.2, at: [0.45, 0], phone: { size: 0.8, at: [0, 0.3] },
    path: { u: 0.35, v: 0.55, from: 0, to: 1.6 }, sky: [hex('#d9c08c'), hex('#b99a62')], feather: 0.08,
  },
  'uvic-hoodie': {
    width: 800, aspect: 800 / 1067, size: 1.1, at: [0.42, -0.06], phone: { size: 0.7, at: [0, 0.3] },
    path: { u: 0.5, v: 0.4, from: 0, to: 1.6 }, sky: [hex('#ffc545'), hex('#f5a11f')], feather: 0.02,
  },
}
