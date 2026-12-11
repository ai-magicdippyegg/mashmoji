# Mashmoji

A playful, static-hosted emoji mixer with a public JSON/JavaScript API.

## Features

- Searchable emoji drawer with category filters.
- Two-slot emoji picker, random pair, swap and clear actions.
- Curated named combinations plus deterministic fallback mash-ups.
- Download a composed PNG sticker and copy the combo.
- API documentation and a live combination playground at `/api/`.

## Run locally

The site uses native browser JavaScript modules and fetches its JSON catalogue, so serve the folder over HTTP rather than opening `index.html` directly.

```sh
python -m http.server 8000
```

Then open http://localhost:8000.

## API

- `/api/v1/emojis.json` — emoji catalogue
- `/api/v1/combinations.json` — curated recipes
- `/api/v1/health.json` — static health response
- `/api/v1/mashmoji.js` — browser JavaScript helper

Example:

```js
import { combine, getCombinations } from './api/v1/mashmoji.js';

const recipes = await getCombinations();
const result = combine('🐱', '🍓', recipes);
console.log(result);
```

GitHub Pages is static hosting: it can serve the JSON and JavaScript files, but it cannot run server-side API functions. The helper does the combination in the browser.

## Publish with GitHub Pages

This repository is intended to use `gh-pages` as its default/main branch and publish from the branch root:

1. Create an empty repository on GitHub (do not add a README or licence).
2. Add it as the `origin` remote.
3. Push the `gh-pages` branch.
4. In the repository's **Settings → Pages**, select **Deploy from a branch**, branch `gh-pages`, folder `/ (root)`.

The Pages URL will be `https://USERNAME.github.io/REPOSITORY/`.
