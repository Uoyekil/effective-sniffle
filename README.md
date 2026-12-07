# 留给时间的信 — mobile-first private memory site

A native HTML/CSS/JavaScript prototype. No framework or build step is required.

## Preview

Run a static server from this folder:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` on a phone or desktop browser.

## Current rebuild

- **照片页已重新搭建**：取消相册/翻页结构，改为独立横向滑动的相纸卡片。
- **刮开显影**：每张相纸有独立的灰色磨砂覆盖层；竖向滑动/鼠标擦动可刮开，横向滑动用于切换照片。刮开一定面积后自动完整显影。
- **占位图**：目前仍是灰度示意画面，不包含用户的真实照片；可替换 `.photo-under` 的占位背景/内容。
- **生日蛋糕**：根据用户提供的 R 代码思路，以 Canvas 绘制双层 3D 旋转粒子蛋糕、奶油边、装饰点、底盘、七根蜡烛和火焰闪烁；可通过“吹灭蜡烛”按钮熄灭火焰。
- **整体风格**：黑金底色与暖粉/奶油色蛋糕粒子，保留轻量花瓣效果。
- **导航**：最后一项使用生日蛋糕造型图标。

## Project files

- `index.html` — page structure and navigation
- `styles.css` — responsive layout and visual styling
- `app.js` — page transitions, letter interaction, scratch-to-reveal photo rail, particle cake animation
- `mist-quotes.js` — opening-screen quote data

## Customization

Replace the photo placeholders in the `.photo-under` elements with real image elements or background images when ready. The letter copy is in `app.js`. The cake's particle palette and geometry are in the `renderParticleCake` function.

## Third-party notice

The opening screen loads the original `MistSplash/splash.js`, photo, and related assets from `eveninwinter/mist` on GitHub and therefore requires an internet connection for that effect. Keep `LICENSE-MIST.txt` and `THIRD-PARTY-NOTICES.md` when sharing. The upstream project has a custom noncommercial-use license; obtain separate written permission before commercial use.


## Photo wall rewrite deployment

This archive is packaged with `index.html`, `styles.css`, `app.js`, and the other site files at the ZIP root. Extract the archive, then replace the matching files at the root of the GitHub Pages publishing branch (do not upload the ZIP file itself and do not nest the files inside another folder). The photo wall has been rebuilt as an isolated horizontal swipe rail with a scratch-to-reveal silver canvas layer. Other pages and the existing black-and-gold cake styling are retained.
