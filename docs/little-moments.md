# Adding a photograph to Little moments

The photo journal lives at `/life/little-moments`. The album and its enlarged view read from the same ordered list in [photoJournal.ts](../src/data/photoJournal.ts).

1. Record the approved use, credit if required, and any consent or privacy conditions in your private asset inventory. Keep the original in the Git-excluded `portfolio-materials` directory. Finish the publication and crop review before preparing anything for the site.
2. Apply the original display orientation and make any approved crop. Export a JPEG fallback and two or three WebP widths to `public/life/photos/`, for example `new-photo.jpg`, `new-photo-320.webp`, and `new-photo-640.webp`. Preserve the natural colours and proportions. Remove EXIF, GPS, and other private metadata and inspect the largest export.
3. Register the photo in [Photo.tsx](../src/components/Photo.tsx). Set `width` and `height` to the dimensions of the largest derivative and list the actual WebP widths in `sources`.
4. Add an entry to [photoJournal.ts](../src/data/photoJournal.ts) with that `name`, descriptive `alt` text, and a `sizes` value that matches its displayed width. Add a `caption` only if you want one shown. Reuse a spread layout from an existing entry. Use `wide` for a standalone landscape, `quiet` for a standalone portrait, or an existing two-photo spread for a pairing.
5. Run `npm run build` and check the album locally at desktop and phone widths. Confirm the image opens, the viewer follows the displayed order, and the output contains only the approved derivatives.

The photo name is also its link anchor, such as `/life/little-moments#joy`. Keep names unique within the album so those links and the viewer sequence stay stable.
