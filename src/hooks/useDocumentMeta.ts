import { useEffect } from 'react'

const DEFAULT_TITLE = 'Mahir Puri | Software Engineering Student'
const DEFAULT_DESCRIPTION =
  "I study software engineering at the University of Victoria and work on real-time payments at Royal Bank of Canada (RBC)."

function setMeta(attr: 'property' | 'name', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function applyMeta(title: string, description: string) {
  document.title = title
  setMeta('property', 'og:title', title)
  setMeta('property', 'og:description', description)
  setMeta('name', 'twitter:title', title)
  setMeta('name', 'twitter:description', description)
}

export function useDocumentMeta(title: string, description: string) {
  useEffect(() => {
    applyMeta(title, description)
    return () => applyMeta(DEFAULT_TITLE, DEFAULT_DESCRIPTION)
  }, [title, description])
}
