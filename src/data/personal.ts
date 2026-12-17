export const cities = [
  {
    slug: 'delhi',
    name: 'Delhi',
    subtitle: 'Where I grew up',
    photo: 'delhi',
    alt: 'A childhood portrait of Mahir',
    preview: 'After school, I’d throw my bag aside and go play cricket.',
  },
  {
    slug: 'victoria',
    name: 'Victoria',
    subtitle: 'Finding a home at UVic',
    photo: 'victoria',
    alt: 'Deer on the campus lawn beneath a broad tree',
    preview: 'Familiar faces became friends.',
  },
  {
    slug: 'toronto',
    name: 'Toronto',
    subtitle: 'My first co-ops',
    photo: 'toronto',
    alt: 'The Toronto waterfront skyline at sunset',
    preview: 'A little reminder to enjoy where I am.',
  },
] as const

export type City = (typeof cities)[number]
export type CitySlug = City['slug']

export const joyIntro = 'Easily the cutest member of my family, and probably the happiest too.'
