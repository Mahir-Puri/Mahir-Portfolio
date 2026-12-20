import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import type { Plugin } from 'vite'
import type {} from 'vite/types/metadata.d.ts'
import { aliases, pages, renderPageMetadata, siteOrigin } from '../src/data/pageMetadata'
import { homePortrait, photoSrcSet, waterfrontPhoto } from '../src/data/photoSources'
import { journalOpeningSizes, journalPath, journalPreviews } from '../src/data/photoJournal'

const marker = '<!-- site-metadata -->'

function imagePreload(name: string, widths: number[], sizes: string) {
  return `<link rel="preload" as="image" type="image/webp" imagesrcset="${photoSrcSet(name, widths)}" imagesizes="${sizes}" fetchpriority="high">`
}

const serifPreload = '<link rel="preload" href="/life/fonts/instrument-serif-normal.woff2" as="font" type="font/woff2" crossorigin>'

export function siteMetadata(production: boolean): Plugin {
  let outDir: string
  return {
    name: 'site-metadata',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    transformIndexHtml(_html, ctx) {
      if (!ctx.server) return
      return _html.replace(marker, renderPageMetadata('/', false))
    },
    async writeBundle(_options, bundle) {
      const template = await readFile(resolve(outDir, 'index.html'), 'utf8')
      if (!template.includes(marker)) throw new Error('Site metadata placeholder is missing')

      const personalModule = Object.values(bundle).find((output) =>
        output.type === 'chunk' && output.facadeModuleId?.endsWith('/src/pages/Personal.tsx'),
      )
      const homePreloads = [
        imagePreload('mahir', homePortrait.sources, homePortrait.sizes),
        serifPreload,
        '<link rel="preload" href="/life/fonts/instrument-serif-italic.woff2" as="font" type="font/woff2" crossorigin>',
      ]
      const journalPreloads = [
        imagePreload(journalPreviews.waterfront.name, waterfrontPhoto.sources, journalOpeningSizes),
        serifPreload,
        ...(personalModule ? [`<link rel="modulepreload" crossorigin href="/${personalModule.fileName}">`] : []),
      ]
      const journalStyles = personalModule?.type === 'chunk'
        ? [...(personalModule.viteMetadata?.importedCss ?? [])].map((file) => `<link rel="stylesheet" crossorigin href="/${file}">`)
        : []
      const routes = [...Object.keys(pages), ...Object.keys(aliases), '/404']
      await Promise.all(routes.map(async (path) => {
        const file = resolve(outDir, path === '/' ? 'index.html' : `.${path}.html`)
        const tags = [renderPageMetadata(path, production)]
        if (path === '/') tags.push(...homePreloads)
        if (path === journalPath) tags.push(...journalPreloads)
        await mkdir(dirname(file), { recursive: true })
        const html = template.replace(marker, tags.join('\n    '))
        await writeFile(file, path === journalPath && journalStyles.length
          ? html.replace('</head>', `  ${journalStyles.join('\n    ')}\n  </head>`)
          : html)
      }))

      const robots = ['User-agent: *', 'Allow: /']
      if (production) {
        robots.push(`Sitemap: ${siteOrigin}/sitemap.xml`)
        const urls = Object.keys(pages).map((path) => `  <url><loc>${siteOrigin}${path}</loc></url>`)
        await writeFile(resolve(outDir, 'sitemap.xml'), [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...urls,
          '</urlset>',
          '',
        ].join('\n'))
      }
      await writeFile(resolve(outDir, 'robots.txt'), robots.join('\n') + '\n')
    },
  }
}
