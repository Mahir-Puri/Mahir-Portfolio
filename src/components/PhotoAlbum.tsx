import { useRef, useState, type KeyboardEvent } from 'react'
import Photo, { type PhotoName } from './Photo'
import { journalSpreads } from '../data/photoJournal'
import './photo-album.css'

const entries = journalSpreads.flatMap(({ photos }) => photos)

// Render the existing album as a sequence of spreads with an on-demand viewer.
export default function PhotoAlbum() {
  const [index, setIndex] = useState<number | null>(null)
  const viewer = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const currentPhoto = index === null ? undefined : entries[index]

  // Open the native dialog and remember the exact photo button for focus return.
  function openPhoto(name: PhotoName, button: HTMLButtonElement) {
    trigger.current = button
    setIndex(entries.findIndex((photo) => photo.name === name))
    viewer.current?.showModal()
  }

  // Move through the displayed sequence and stop at either end of the album.
  function movePhoto(step: number) {
    setIndex((previous) => previous === null ? null : Math.max(0, Math.min(previous + step, entries.length - 1)))
  }

  // Let the native dialog handle Escape and keep arrow keys within the viewer.
  function handleViewerKeys(event: KeyboardEvent<HTMLDialogElement>) {
    event.stopPropagation()
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      movePhoto(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  // Unmount the enlarged image and return to the thumbnail that opened it.
  function resetViewer() {
    setIndex(null)
    trigger.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <div className="journal-spreads">
        {journalSpreads.map(({ layout, photos }) => (
          <div className={`album-spread album-${layout}`} key={photos[0].name}>
            {photos.map(({ name, alt, sizes, caption }) => (
              <figure id={name} tabIndex={-1} key={name}>
                <button type="button" className="album-photo" aria-label={`Enlarge photo. ${alt}`} aria-haspopup="dialog" onClick={(event) => openPhoto(name, event.currentTarget)}>
                  <Photo name={name} alt={alt} sizes={sizes} eager={name === entries[0].name} priority={name === entries[0].name} />
                </button>
                {caption && <figcaption>{caption}</figcaption>}
              </figure>
            ))}
          </div>
        ))}
      </div>
      <dialog className="journal-viewer" ref={viewer} aria-label="Photograph viewer" onClose={resetViewer} onKeyDown={handleViewerKeys}>
        <div className="viewer-header">
          <p aria-live="polite" aria-atomic="true">
            {index !== null && <>{index + 1} / {entries.length}<span className="sr-only">. {currentPhoto?.alt}</span></>}
          </p>
          <button type="button" className="viewer-control" aria-label="Close photo viewer" onClick={() => viewer.current?.close()}>Close</button>
        </div>
        {currentPhoto && (
          <figure className="viewer-photo">
            <Photo key={currentPhoto.name} name={currentPhoto.name} alt={currentPhoto.alt} sizes="(max-width: 700px) calc(100vw - 48px), 900px" eager />
            {currentPhoto.caption && <figcaption>{currentPhoto.caption}</figcaption>}
          </figure>
        )}
        <div className="viewer-nav" role="group" aria-label="Browse photographs">
          <button type="button" className="viewer-control" aria-label="Previous photo" aria-disabled={index === 0} onClick={() => movePhoto(-1)}><span aria-hidden="true">← </span>Previous</button>
          <button type="button" className="viewer-control" aria-label="Next photo" aria-disabled={index === entries.length - 1} onClick={() => movePhoto(1)}>Next<span aria-hidden="true"> →</span></button>
        </div>
      </dialog>
    </>
  )
}
