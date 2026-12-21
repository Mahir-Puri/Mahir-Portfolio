# Life, so far. | Mahir Puri

Mahir Puri’s personal portfolio. The site uses React 18, TypeScript, React Router, Vite and Tailwind CSS. The original Netflix portfolio is preserved on `archive/netflix-portfolio`, with production baseline `185b224`.

## Develop locally

Use Node 20.19 or later in the Node 20 line, or Node 22.12 or later. CI uses Node 20.

```sh
npm ci
npm run dev
```

Vite listens on loopback. Use the address printed by Vite. The live tracker IDs and domains are configured in `src/main.tsx`. The production deployment flag and exact production hostname must both match before either tracker runs.

- `src/pages/` holds the homepage, experience and project pages, personal chapters, photo journal and privacy disclosure. `src/components/SiteFrame.tsx` owns the shared navigation and footer.
- `src/data/content.ts`, `src/data/experienceDetails.ts` and `src/data/personal.ts` hold approved site content. Edit `src/data/pageMetadata.ts` when changing standalone public routes. Project, experience and city metadata are derived from their content data.
- [Little moments maintenance](docs/little-moments.md) covers approved image derivatives, photo descriptions and journal spreads. Keep originals and preparation files in the ignored `portfolio-materials/` directory.
- `public/resume.pdf` is the approved résumé and is served at `/resume.pdf`. The build copies it verbatim.

## Build and test

```sh
npx tsc -b
npm run build
npm run preview
```

This repository has no automated test script or committed test suite. Test deep links and refreshes, keyboard navigation, browser history, page anchors, the journal dialog, and the résumé before release. Run Chrome Lighthouse in mobile and desktop modes against a loopback build. Vite preview checks the output locally. Vercel owns the final static-file, response-header and custom 404 behavior.

To more closely model the indexable artifact, run `VERCEL_ENV=production npm run build` and preview it on loopback. Loopback still stays outside analytics. Vite generates an HTML shell with unique metadata for every canonical route, a custom `404.html`, and production `robots.txt` and `sitemap.xml`. Preview pages have `noindex` in their HTML. Vercel adds an indexing exclusion header on its standard preview URLs. Verify the header on any future preview hostname.

The build copies public files from `public/life/` and `public/resume.pdf` plus the cleared `/headshot.jpg` compatibility alias. The rest of the old media and local source documents are outside the output. React renders the page content and shared navigation in the browser. Search engines discover routes through the sitemap and can render the content, while unfurled links get their metadata directly from HTML.

## Authorized Vercel release

Use the existing Vercel project and production domains. The Vite build command is `npm run build` with `dist` as the output. Keep Vercel’s `VERCEL_ENV` build variable available. `vercel.json` serves the generated extensionless routes and configures response headers and asset caching.

After the authorized release:

1. Check the apex redirect, canonical URLs, direct route refreshes, old aliases, proper HTTP 404s, the response headers, the preview indexing exclusion and the original résumé bytes.
2. Fetch the production sitemap and inspect a homepage, project and personal chapter in Search Console and a social link debugger.
3. Verify the existing Umami property and Vercel production dashboard. Confirm one page view per distinct route and inspect direct links, browser history, filtered URLs, referrers and preview silence. Keep the existing Umami website ID and Vercel project.
4. Check real-user Core Web Vitals when enough field data exists. Use LCP ≤ 2.5 seconds, CLS ≤ 0.1 and INP ≤ 200 milliseconds at the 75th percentile as targets.
