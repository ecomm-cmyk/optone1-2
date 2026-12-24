# optone1-2

The OPTIONE1 coming soon page, built with React and Vite.

## Run it

Needs Node.js 22.12 or later.

```
npm install
npm run dev
```

## Change the text

All visible text is in `src/content.js`.

## Build it

```
npm run build
npm run preview
```

The finished site is written to `dist/`. The page text is included in the HTML, so it can be read without JavaScript.

## Where things are

| Path | Contents |
|---|---|
| `src/App.jsx` | The page |
| `src/components/` | The logo, the rings, the sky and the pause button |
| `src/rings.js` | The turning 3D rings of words |
| `src/sky.js` | The night sky |
| `src/styles.css` | All styles and the layout for each screen size |
| `src/assets/` | Manrope font (SIL Open Font License) and the picture of the clouds |
| `public/` | Icon, sharing picture, error page, crawler files and security headers |
