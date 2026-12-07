/* Independent photo-wall interactions: horizontal carousel + scratch-to-reveal. */
(() => {
  const track = document.getElementById('galleryTrack');
  if (!track) return;
  const cards = [...track.querySelectorAll('.gallery-card')];
  const count = document.getElementById('galleryCount');

  const updateCount = () => {
    const center = track.scrollLeft + track.clientWidth / 2;
    let active = 0, best = Infinity;
    cards.forEach((card, i) => {
      const mid = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(mid - center);
      if (dist < best) { best = dist; active = i; }
    });
    if (count) count.textContent = `${String(active + 1).padStart(2,'0')} / ${String(cards.length).padStart(2,'0')}`;
  };
  track.addEventListener('scroll', updateCount, {passive:true});
  window.addEventListener('resize', () => cards.forEach(mount), {passive:true});

  function mount(card) {
    const canvas = card.querySelector('.gallery-scratch');
    if (!canvas || canvas.dataset.ready === '1') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let drawing = false, last = null, revealed = false;
    const paint = () => {
      if (revealed) return;
      const rect = card.getBoundingClientRect();
      if (rect.width < 80 || rect.height < 100) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const g = ctx.createLinearGradient(0,0,rect.width,rect.height);
      g.addColorStop(0,'#b9b9b9'); g.addColorStop(.22,'#777'); g.addColorStop(.48,'#c5c5c5');
      g.addColorStop(.72,'#666'); g.addColorStop(1,'#a5a5a5');
      ctx.globalCompositeOperation='source-over'; ctx.fillStyle=g; ctx.fillRect(0,0,rect.width,rect.height);
      for(let y=0;y<rect.height;y+=5){
        ctx.fillStyle=y%10===0?'rgba(255,255,255,.18)':'rgba(0,0,0,.10)';
        ctx.fillRect(0,y,rect.width,1);
      }
      ctx.fillStyle='rgba(255,255,255,.13)';ctx.fillRect(0,0,rect.width,rect.height);
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';
      ctx.font='600 15px Georgia,serif';ctx.fillText('SCRATCH TO REVEAL',rect.width/2,rect.height/2-12);
      ctx.font='11px Georgia,serif';ctx.fillText('141  ·  A MEMORY',rect.width/2,rect.height/2+14);
    };
    const point = e => {
      const r=canvas.getBoundingClientRect();
      return {x:e.clientX-r.left,y:e.clientY-r.top};
    };
    const erase = p => {
      ctx.globalCompositeOperation='destination-out';
      ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=42;
      if(last){ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();}
      else {ctx.beginPath();ctx.arc(p.x,p.y,21,0,Math.PI*2);ctx.fill();}
      last=p;
    };
    const down=e=>{
      if(revealed)return;
      drawing=true;last=null;
      try{canvas.setPointerCapture(e.pointerId);}catch(_){}
      erase(point(e));
    };
    const move=e=>{if(!drawing||revealed)return;erase(point(e));};
    const up=()=>{drawing=false;last=null;};
    canvas.addEventListener('pointerdown',down);
    canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerup',up);
    canvas.addEventListener('pointercancel',up);
    canvas.addEventListener('lostpointercapture',up);
    canvas.dataset.ready='1';
    const observer=new ResizeObserver(paint);observer.observe(card);
    requestAnimationFrame(paint);
    canvas._reveal=()=>{revealed=true;canvas.classList.add('is-cleared');};
    // Reveal after a meaningful amount of foil has been scratched away.
    let checking=false;
    const check=()=>{
      if(checking||revealed)return;checking=true;
      requestAnimationFrame(()=>{
        checking=false;
        try{
          const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
          let clear=0;const total=Math.max(1,data.length/4);
          for(let i=3;i<data.length;i+=32) if(data[i]===0) clear++;
          if(clear/(total/8)>.38){revealed=true;canvas.classList.add('is-cleared');}
        }catch(_){}
      });
    };
    canvas.addEventListener('pointerup',check);
  }
  cards.forEach(mount);
  updateCount();
})();