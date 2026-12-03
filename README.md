# 留给时间的信 — mobile-first private memory site

A native HTML/CSS/JavaScript UI prototype. No framework or build step is required.

## Preview

Run a local static server from this folder, for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` on a phone or in a mobile browser emulator.

## Included

- Mist opening integrated from `eveninwinter/mist`: WebGL water refraction, fog-clearing gestures, ripple response, and progressive quote reveal. The upstream photo and font assets are loaded from the original GitHub repository.
- Envelope opening transition into a near-full-screen letter sheet with three-page controls.
- Horizontal filmstrip gallery with tap-to-enlarge lightbox.
- Minimal vinyl player interface (visual-only until an audio file is supplied).
- Fixed bottom film-inspired navigation across all four views.

## Customization

Replace the sample letter copy in `app.js`, swap the four CSS photo-art placeholders for real photographs when ready, and connect an audio file to the player when desired. No personal content has been inserted.

## Note on the `eveninwinter/mist` reference

The opening now loads the original `MistSplash/splash.js`, `splash.css`-equivalent styling, quote module, photo, and fonts from `eveninwinter/mist` on GitHub. This means the splash requires an internet connection and the upstream paths to remain available. The repository uses a custom noncommercial-use license (not MIT): keep the license/notices when sharing, and obtain separate written permission before any commercial use. The rest of this site remains your original prototype code.
