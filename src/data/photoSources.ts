export const homePortrait = {
  width: 800,
  height: 800,
  sources: [240, 360, 480, 640, 800],
  sizes: '(max-width: 350px) 176px, (max-width: 700px) 240px, (max-width: 1024px) 390px, 449px',
}

export const waterfrontPhoto = {
  width: 800,
  height: 1067,
  sources: [320, 560, 720, 800],
  sizes: '(max-width: 700px) 52vw, 310px',
}

export function photoSrcSet(name: string, widths: number[]) {
  return widths.map((width) => `/life/photos/${name}-${width}.webp ${width}w`).join(', ')
}
