import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFile, cp, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

import { siteMetadata } from './build/siteMetadata'

// Ship only cleared v2 media and the public résumé. Keep the previous site's
// original assets in the repository, and preserve the old headshot URL.
function approvedPublicAssets(): Plugin {
  let sourceDirectory: string
  let outputDirectory: string

  return {
    name: 'approved-public-assets',
    configResolved(config) {
      sourceDirectory = config.publicDir
      outputDirectory = resolve(config.root, config.build.outDir)
    },
    configureServer(server) {
      // Vite serves public files before its filesystem deny rules. Preserve
      // the clean headshot alias and keep archived root images off localhost.
      server.middlewares.use((request, response, next) => {
        let pathname: string
        try {
          pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname)
        } catch {
          response.statusCode = 400
          return response.end()
        }
        if (pathname === '/headshot.jpg') {
          request.url = '/life/photos/mahir.jpg'
          return next()
        }
        if (pathname.startsWith('/docs/') || pathname === '/README.md' || /^\/(?:public\/)?[^/]+\.(?:jpe?g|png)$/i.test(pathname)) {
          response.statusCode = 404
          return response.end()
        }
        next()
      })
    },
    async writeBundle() {
      await mkdir(resolve(outputDirectory, 'life'), { recursive: true })
      await Promise.all([
        cp(resolve(sourceDirectory, 'life'), resolve(outputDirectory, 'life'), { recursive: true }),
        copyFile(resolve(sourceDirectory, 'resume.pdf'), resolve(outputDirectory, 'resume.pdf')),
        copyFile(resolve(sourceDirectory, 'life/photos/mahir.jpg'), resolve(outputDirectory, 'headshot.jpg')),
      ])
    },
  }
}

export default defineConfig(({ isPreview }) => {
  const production = process.env.VERCEL_ENV === 'production'
  return {
    plugins: [react(), approvedPublicAssets(), siteMetadata(production)],
    appType: isPreview ? 'mpa' : 'spa',
    build: { copyPublicDir: false },
    server: {
      host: '127.0.0.1',
      fs: {
        deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/portfolio-materials/**', '**/public/*.{jpg,JPG,jpeg,png}'],
      },
    },
    define: {
      __VERCEL_PRODUCTION__: JSON.stringify(production),
    },
  }
})
