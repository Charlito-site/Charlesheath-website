# Charles Heath

Portfolio for Charles Heath, an artist in the Bryson City area. The owl series is The Who’s of Bryson. The site is a single page meant to live at the root of charlesheath.com.

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes the production site to `dist/`. `npm test` checks that every gallery image and motion video exists, and that the placeholder email and bio are still marked.

## Add a drawing

Edit `src/data/artworks.js`. Each piece is one object in `gallery` (or `collection` for wine labels). Put the image file in `public/images/` and point `src` at it with a root-relative path such as `/images/new-owl.webp`.

The hero film is only `public/videos/gallery-frog-loop.mp4`. It is set in `index.html` and does not appear anywhere else.

Moving pictures live in the `motion` list in the same file. Put each `.mp4` and its poster `.jpg` in `public/videos/`.

## Edit the words

- About placeholder: in `index.html`, replace the paragraph with class `placeholder-copy`.
- Email: in `index.html`, replace `hello@charlesheath.com` in both the visible link and the `mailto:` address. It is labeled “Placeholder email” until you do.

Artwork is © Charles Heath. All rights reserved.
