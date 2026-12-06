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

## Memories 相册交互
照片页已改为立体相册封面与双页剪贴簿布局：点击封面打开相册，使用左右箭头翻页，点击内页照片可打开大图查看。当前照片画面为视觉占位，后续可替换为自己的照片与说明文字。


## 2026-12 grayscale revision

- Updated the site-wide palette to a restrained black, white, and gray system.
- Kept the scrapbook album layout, page-turn interaction, and photo lightbox intact.
- Added a low-density grayscale falling-petal layer that is visible only on the Memories page, respects reduced-motion settings, and is reduced on small screens.
- Refined the envelope's two-sided 3D turn and flap-opening timing. The front and back are separate faces rather than a mirrored front graphic.


## 2026-12 black & gold / scratch-to-reveal revision

- Replaced the washed grayscale look with a true black-and-gold palette and warmer metallic accents.
- Tightened the mobile Memories title and album layout to prevent the title and cover from colliding.
- Added a touch/mouse Canvas scratch coating to the scrapbook photo frames. Scratch approximately 43% of the surface to clear the foil automatically.
- The current album still contains illustrative placeholder art, not personal photographs. Replace each `.photo-placeholder` background with an actual image (or provide the photographs) to reveal real photos under the foil.
