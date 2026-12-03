# 留给时间的信 — mobile-first private memory site

A native HTML/CSS/JavaScript UI prototype. No framework or build step is required.

## Preview

Run a local static server from this folder, for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` on a phone or in a mobile browser emulator.

## Included

- Warm sunset water opening with canvas ripple rings and progressive reveal text.
- Envelope opening transition into a near-full-screen letter sheet with three-page controls.
- Horizontal filmstrip gallery with tap-to-enlarge lightbox.
- Minimal vinyl player interface (visual-only until an audio file is supplied).
- Fixed bottom film-inspired navigation across all four views.

## Customization

Replace the sample letter copy in `app.js`, swap the four CSS photo-art placeholders for real photographs when ready, and connect an audio file to the player when desired. No personal content has been inserted.

## Note on the `eveninwinter/mist` reference

The opening currently implements a lightweight native canvas water/ripple treatment inspired by the interaction direction. It does not bundle the Mist repository's code or artwork. The Mist repository's own license is a custom noncommercial-use license; obtain separate written permission before commercial use if you later decide to integrate its actual implementation.
