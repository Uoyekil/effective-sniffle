<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#030303"><title>𝓛𝓸𝓿𝓮 𝓽𝓱𝓪𝓽 𝓷𝓮𝓿𝓮𝓻 𝓯𝓪𝓭𝓮𝓼</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main class="app" id="app">
    <!-- 顶部音乐开关，由 music.js 控制 -->
    <button class="site-music-toggle" id="siteMusicToggle" type="button" aria-label="播放或暂停音乐" aria-pressed="false">
/* Stable photo wall: canvas is always painted before interaction; no ResizeObserver dependency. */
(() => {
  const track = document.getElementById('galleryTrack');
  if (!track) return;
  const cards = [...track.querySelectorAll('.gallery-card')];
  const count = document.getElementById('galleryCount');

  // 4 张回忆照片直链
  const photoUrls = [
    'https://i.postimg.cc/3Nm4qx4p/mmexport1796612459516.jpg',
    'https://i.postimg.cc/ZYMj9Q5Z/mmexport1796647368815.jpg',
    'https://i.postimg.cc/2SzqCkNj/mmexport1796647284158.jpg',
    'https://i.postimg.cc/90K24Br4/mmexport1796612538291.jpg'
  ];

  const update = () => {
    const center = track.scrollLeft + track.clientWidth / 2;
    let index = 0, dist = Infinity;
    cards.forEach((c, i) => {
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - center);
      if (d < dist) { dist = d; index = i; }
    });
    if (count) count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
  };
  track.addEventListener('scroll', update, { passive: true });

  // 保存每张卡片的 resize 函数，切到照片页时统一重绘
  const painters = [];

  function init(card, idx) {
    // 自动把对应链接设为照片底图
    const photoBox = card.querySelector('.gallery-photo');
    if (photoBox && photoUrls[idx]) {
      photoBox.style.backgroundImage = `linear-gradient(to top, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0.22) 100%), url("${photoUrls[idx]}")`;
      photoBox.style.backgroundSize = 'cover';
      photoBox.style.backgroundPosition = 'center';
    }

    const canvas = card.querySelector('canvas.gallery-scratch');
    if (!canvas || canvas.dataset.initialized) return;
    canvas.dataset.initialized = '1';

    // ★ 关键 1：禁止浏览器把手指滑动当成页面滚动
    canvas.style.touchAction = 'none';
    canvas.style.display = 'block';

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let drawing = false, last = null, cleared = false, cssW = 0, cssH = 0;

    function resize() {
      if (cleared) return;
      const r = card.getBoundingClientRect();
      // 页面隐藏时宽高为 0，直接返回，等切到照片页会再调用
      if (r.width < 40 || r.height < 80) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = r.width; cssH = r.height;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const g = ctx.createLinearGradient(0, 0, cssW, cssH);
      g.addColorStop(0, '#bdbdbd'); g.addColorStop(.25, '#777'); g.addColorStop(.5, '#d0d0d0'); g.addColorStop(.75, '#777'); g.addColorStop(1, '#aaa');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cssW, cssH);
      for (let y = 0; y < cssH; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,.20)' : 'rgba(0,0,0,.10)';
        ctx.fillRect(0, y, cssW, 1);
      }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff'; ctx.shadowColor = '#333'; ctx.shadowBlur = 3;
      ctx.font = '600 15px Georgia,serif';
      ctx.fillText('SCRATCH TO REVEAL', cssW / 2, cssH / 2 - 12);
      ctx.font = '11px Georgia,serif';
      ctx.fillText('141  ·  A MEMORY', cssW / 2, cssH / 2 + 13);
      ctx.shadowBlur = 0;
    }

    function pos(e) {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function erase(p) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 44;
      ctx.beginPath();
      if (last) { ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); }
      else { ctx.arc(p.x, p.y, 22, 0, Math.PI * 2); }
      ctx.stroke();
      last = p;
    }

    function reveal() {
      if (cleared) return;
      cleared = true;
      canvas.classList.add('is-cleared');
    }

    canvas.addEventListener('pointerdown', e => {
      if (cleared) return;
      // ★ 关键 2：阻止移动端滚动/缩放
      e.preventDefault();
      drawing = true; last = null;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      erase(pos(e));
    });

    canvas.addEventListener('pointermove', e => {
      if (!drawing || cleared) return;
      e.preventDefault();
      erase(pos(e));
    });

    const stop = () => { drawing = false; last = null; };
    canvas.addEventListener('pointerup', () => {
      stop();
      if (cleared) return;
      try {
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let transparent = 0, sampled = 0;
        for (let i = 3; i < data.length; i += 64) {
          sampled++;
          if (data[i] < 32) transparent++;
        }
        if (sampled && transparent / sampled > .30) reveal();
      } catch (_) {}
    });
    canvas.addEventListener('pointercancel', stop);
    canvas.addEventListener('lostpointercapture', stop);

    // 首次绘制 + 下一次帧再试一次（兼容隐藏页初始尺寸为 0）
    resize();
    requestAnimationFrame(resize);

    // ★ 关键 3：窗口尺寸变化时重绘（仅在尚未刮开时）
    window.addEventListener('resize', () => { if (!cleared) resize(); }, { passive: true });

    // 把 resize 存起来，切到照片页时再调一次
    painters.push(() => { if (!cleared) resize(); });
  }

  cards.forEach((c, i) => init(c, i));
  update();
  requestAnimationFrame(update);

  // ★ 关键 4：点击底部“PHOTOS”导航时，等页面显示后重新绘制 canvas
  document.querySelectorAll('.nav-item[data-target="memories"]').forEach(btn => {
    btn.addEventListener('click', () => {
      setTimeout(() => {
        painters.forEach(fn => fn());
        update();
      }, 60);
    });
  });
})();
