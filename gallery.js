/* Stable photo wall: canvas is always painted before interaction; no ResizeObserver dependency. */
(() => {
  const track = document.getElementById('galleryTrack');
  if (!track) return;
  const cards = [...track.querySelectorAll('.gallery-card')];
  const count = document.getElementById('galleryCount');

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

  function init(card) {
    const canvas = card.querySelector('canvas.gallery-scratch');
    if (!canvas || canvas.dataset.initialized) return;
    canvas.dataset.initialized = '1';

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let drawing = false, last = null, cleared = false;
    let cssW = 0, cssH = 0, dpr = 1;

    function paint() {
      if (cleared) return;
      const r = card.getBoundingClientRect();
      if (r.width < 40 || r.height < 80) return;

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = r.width;
      cssH = r.height;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 金属涂层
      const g = ctx.createLinearGradient(0, 0, cssW, cssH);
      g.addColorStop(0, '#bdbdbd');
      g.addColorStop(.25, '#777');
      g.addColorStop(.5, '#d0d0d0');
      g.addColorStop(.75, '#777');
      g.addColorStop(1, '#aaa');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cssW, cssH);

      // 细横纹
      for (let y = 0; y < cssH; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,.20)' : 'rgba(0,0,0,.10)';
        ctx.fillRect(0, y, cssW, 1);
      }

      // 提示文字
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.shadowColor = '#333';
      ctx.shadowBlur = 3;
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
      const radius = Math.max(22, Math.min(cssW, cssH) * 0.075);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = radius * 2;
      ctx.beginPath();
      if (last) {
        ctx.moveTo(last.x, last.y);
        ctx.lineTo(p.x, p.y);
      } else {
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      }
      ctx.stroke();
      last = p;
    }

    function reveal() {
      if (cleared) return;
      cleared = true;
      canvas.classList.add('is-cleared');
      canvas.style.pointerEvents = 'none';
      setTimeout(() => canvas.remove(), 700);
    }

    canvas.addEventListener('pointerdown', e => {
      if (cleared) return;
      drawing = true;
      last = null;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      erase(pos(e));
    });
    canvas.addEventListener('pointermove', e => {
      if (drawing && !cleared) erase(pos(e));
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
        if (sampled && transparent / sampled > 0.30) reveal();
      } catch (_) {}
    });
    canvas.addEventListener('pointercancel', stop);
    canvas.addEventListener('lostpointercapture', stop);

    paint();
    // 二次布局补偿：移动端首次可能出现 0 尺寸
    requestAnimationFrame(paint);
    window.addEventListener('resize', () => { if (!cleared) paint(); }, { passive: true });
  }

  cards.forEach(init);
  update();
  requestAnimationFrame(update);

  // 切到 PHOTOS 页时补一次绘制，防止初始 display:none 导致 canvas 0 尺寸
  document.querySelectorAll('.nav-item[data-target="memories"]').forEach(btn => {
    btn.addEventListener('click', () => {
      requestAnimationFrame(() => {
        cards.forEach(card => {
          const canvas = card.querySelector('canvas.gallery-scratch');
          if (canvas && !canvas.classList.contains('is-cleared')) {
            canvas.dataset.initialized = '';
            init(card);
          }
        });
        update();
      });
    });
  });
})();
