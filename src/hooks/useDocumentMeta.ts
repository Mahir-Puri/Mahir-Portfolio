import { useEffect } from 'react'
import { renderPageMetadata } from '../data/pageMetadata'

export function useDocumentMeta(pathname: string) {
  useEffect(() => {
    const markup = renderPageMetadata(pathname, __VERCEL_PRODUCTION__)
    const parsed = new DOMParser().parseFromString(markup, 'text/html')
    document.head.querySelectorAll('[data-page-meta]').forEach((element) => element.remove())
    document.head.append(...parsed.head.children)
  }, [pathname])
}
