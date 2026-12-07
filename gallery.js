/* 照片墙刮刮卡：用 <img> 加载照片，确保刮开后一定能看到图 */
(() => {
  const track = document.getElementById('galleryTrack');
  if (!track) return;
  const cards = [...track.querySelectorAll('.gallery-card')];
  const count = document.getElementById('galleryCount');

  // 4 张回忆照片直链（换成你自己的仓库图片也可以）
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

  const painters = [];

  function init(card, idx) {
    // 1. 确保卡片是定位上下文
    if (getComputedStyle(card).position === 'static') card.style.position = 'relative';

    // 2. 照片容器：定位、裁切、层级
    const photoBox = card.querySelector('.gallery-photo');
    if (!photoBox) return;
    if (getComputedStyle(photoBox).position === 'static') photoBox.style.position = 'relative';
    photoBox.style.overflow = 'hidden';
    photoBox.style.zIndex = '0';

    // 3. 插入真实 <img> 来显示照片（比 background-image 可靠）
    let img = photoBox.querySelector('.gallery-img');
    if (!img) {
      img = document.createElement('img');
      img.className = 'gallery-img';
      img.alt = '';
      img.referrerPolicy = 'no-referrer'; // 防止部分图床防盗链
      photoBox.insertBefore(img, photoBox.firstChild);
    }
    Object.assign(img.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      objectPosition: 'center',
      zIndex: '0',
      display: 'block',
      pointerEvents: 'none',
      opacity: '1'
    });
    img.onerror = () => {
      // 图片加载失败时给容器一个可见的提示，避免“刮开空白”
      photoBox.classList.add('img-error');
      img.style.display = 'none';
      console.warn('[gallery] 图片加载失败:', photoUrls[idx]);
    };
    img.onload = () => {
      photoBox.classList.remove('img-error');
      photoBox.classList.add('img-loaded');
    };
    img.src = photoUrls[idx];

    // 4. 文字浮在照片上面
    photoBox.querySelectorAll('.gallery-number, .gallery-name, .gallery-caption').forEach(el => {
      el.style.position = 'relative';
      el.style.zIndex = '1';
    });

    // 5. 背景兜底（img 失败时至少有一层暗色）
    photoBox.style.backgroundImage = `linear-gradient(to top, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0.22) 100%), url("${photoUrls[idx]}")`;
    photoBox.style.backgroundSize = 'cover';
    photoBox.style.backgroundPosition = 'center';
    photoBox.style.backgroundColor = '#1a1a1a';

    // 6. 刮刮层 canvas
    const canvas = card.querySelector('canvas.gallery-scratch');
    if (!canvas || canvas.dataset.initialized) return;
    canvas.dataset.initialized = '1';
    Object.assign(canvas.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      zIndex: '2',
      touchAction: 'none',
      display: 'block'
    });

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let drawing = false, last = null, cleared = false, cssW = 0, cssH = 0;

    function resize() {
      if (cleared) return;
      const r = card.getBoundingClientRect();
      if (r.width < 40 || r.height < 80) return; // 隐藏页尺寸为 0，等切过来再绘

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = r.width; cssH = r.height;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const g = ctx.createLinearGradient(0, 0, cssW, cssH);
      g.addColorStop(0, '#bdbdbd');
      g.addColorStop(.25, '#777');
      g.addColorStop(.5, '#d0d0d0');
      g.addColorStop(.75, '#777');
      g.addColorStop(1, '#aaa');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cssW, cssH);
      for (let y = 0; y < cssH; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,.20)' : 'rgba(0,0,0,.10)';
        ctx.fillRect(0, y, cssW, 1);
      }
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
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 44;
      ctx.beginPath();
      if (last) {
        ctx.moveTo(last.x, last.y);
        ctx.lineTo(p.x, p.y);
      } else {
        ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
      }
      ctx.stroke();
      last = p;
    }

    function reveal() {
      if (cleared) return;
      cleared = true;
      canvas.classList.add('is-cleared');
      canvas.style.transition = 'opacity .4s ease';
      canvas.style.opacity = '0';
      setTimeout(() => { canvas.style.display = 'none'; }, 420);
    }

    canvas.addEventListener('pointerdown', e => {
      if (cleared) return;
      e.preventDefault();
      drawing = true;
      last = null;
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

    resize();
    requestAnimationFrame(resize);
    window.addEventListener('resize', () => { if (!cleared) resize(); }, { passive: true });

    painters.push(() => { if (!cleared) resize(); });
  }

  cards.forEach((c, i) => init(c, i));
  update();
  requestAnimationFrame(update);

  // 切到照片页时，等 DOM 显示后重绘 canvas
  document.querySelectorAll('.nav-item[data-target="memories"]').forEach(btn => {
    btn.addEventListener('click', () => {
      setTimeout(() => {
        painters.forEach(fn => fn());
        update();
      }, 80);
    });
  });
})();
