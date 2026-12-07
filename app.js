const pages=[...document.querySelectorAll('.page')];
const nav=[...document.querySelectorAll('.nav-item')];
function showPage(name){pages.forEach(p=>p.classList.toggle('active',p.dataset.page===name));nav.forEach(n=>n.classList.toggle('selected',n.dataset.target===name));window.mistSplashEnvironment?.({active:name==='intro'});}
nav.forEach(n=>n.addEventListener('click',()=>showPage(n.dataset.target)));
// Light, low-density grayscale petals only appear while the Memories page is active.
const memoriesPage=document.querySelector('.memories');
const petalField=document.createElement('div');
petalField.className='petal-field';
petalField.setAttribute('aria-hidden','true');
memoriesPage.appendChild(petalField);
const petalSettings=[
  [4,11,18,17,-32,.48],[12,14,22,13,26,.64],[19,9,20,21,-18,.42],
  [27,13,25,16,34,.56],[35,10,19,12,-28,.52],[43,15,24,19,22,.44],
  [51,8,21,14,-36,.62],[59,12,23,18,30,.48],[67,9,18,13,-20,.55],
  [75,14,26,20,28,.42],[83,10,22,15,-30,.58],[92,13,24,18,24,.46],
  [23,17,28,23,38,.35],[71,16,27,22,-34,.38],[96,8,20,14,-24,.52],[2,16,29,24,32,.34]
];
petalSettings.forEach(([x,size,duration,delay,drift,alpha])=>{
  const petal=document.createElement('i');
  petal.className='falling-petal';
  petal.style.setProperty('--x',x+'%');
  petal.style.setProperty('--size',size+'px');
  petal.style.setProperty('--duration',duration+'s');
  petal.style.setProperty('--delay',(-delay)+'s');
  petal.style.setProperty('--drift',drift+'vw');
  petal.style.setProperty('--alpha',alpha);
  petalField.appendChild(petal);
});

window.addEventListener('mist:enter',()=>showPage('letter'));
// A single folded sheet unfolds into the full letter.
const letter=document.querySelector('.letter');
const foldedSheet=document.querySelector('#foldedSheet');
let opened=false;
foldedSheet.addEventListener('click',async()=>{
  if(opened)return;
  opened=true;
  document.querySelector('#openNote').style.opacity=0;
  letter.classList.add('opened');
  await wait(1050);
  letter.classList.add('unfolded');
});
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const letterPages=[
  `<p class="paper-date">A DAY TO REMEMBER</p><h2>亲爱的你：</h2><p>这里会放下那些想认真保存的话。</p><p>不必急着读完。就像旧信一样，慢慢展开，慢慢读。</p><p>愿每一次翻页，都能把那一天轻轻带回来。</p><p class="paper-sign">一直珍藏着<br><span>— 你的某个人</span></p>`,
  `<p class="paper-date">A SMALL MEMORY</p><h2>我想记得的事：</h2><p>那些看似平常的片刻，后来都变成了很珍贵的收藏。</p><p>一阵风、一段路、一句没说完的话。</p><p>它们不需要多么盛大，只要曾经真实地发生过，就值得被好好保存。</p><p class="paper-sign">写于某个安静的夜晚</p>`,
  `<p class="paper-date">UNTIL WE MEET AGAIN</p><h2>最后一页：</h2><p>如果有一天我们再次翻开这封信，希望仍能记得此刻的心情。</p><p>时间会往前走，而这里会替我们留住一点点从前。</p><p class="paper-sign">珍重<br><span>— 141</span></p>`
];let pageNo=0;function renderLetter(){document.querySelector('#paperContent').innerHTML=letterPages[pageNo];document.querySelector('#pageCount').textContent=`0${pageNo+1} / 03`;document.querySelector('#prevPage').disabled=pageNo===0;document.querySelector('#nextPage').disabled=pageNo===2;}
document.querySelector('#prevPage').addEventListener('click',()=>{pageNo=Math.max(0,pageNo-1);renderLetter()});document.querySelector('#nextPage').addEventListener('click',()=>{pageNo=Math.min(2,pageNo+1);renderLetter()});renderLetter();
// PHOTO WALL V2 — self-contained swipe + scratch interaction.
(() => {
  const root = document.getElementById('photoWallV2');
  if (!root) return;
  const viewport = root.querySelector('#photoRail');
  const track = root.querySelector('.pw-track');
  const cards = [...root.querySelectorAll('.pw-card')];
  const counter = root.querySelector('#photoCounter');
  if (!viewport || !track || !cards.length) return;

  let currentIndex = 0;
  const states = new WeakMap();

  function paintFoil(card, canvas) {
    const rect = card.getBoundingClientRect();
    if (rect.width < 80 || rect.height < 120) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(rect.width * dpr);
    const height = Math.round(rect.height * dpr);
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width, h = rect.height;
    const silver = ctx.createLinearGradient(0, 0, w, h);
    silver.addColorStop(0, '#c7c7c7');
    silver.addColorStop(.22, '#777');
    silver.addColorStop(.48, '#bcbcbc');
    silver.addColorStop(.72, '#686868');
    silver.addColorStop(1, '#aaa');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = silver;
    ctx.fillRect(0, 0, w, h);

    for (let y = 0; y < h; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,.15)' : 'rgba(0,0,0,.08)';
      ctx.fillRect(0, y, w, 1);
    }
    const shine = ctx.createLinearGradient(0, 0, w, 0);
    shine.addColorStop(0, 'rgba(255,255,255,.05)');
    shine.addColorStop(.5, 'rgba(255,255,255,.28)');
    shine.addColorStop(1, 'rgba(255,255,255,.04)');
    ctx.fillStyle = shine;
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,246,222,.96)';
    ctx.font = '600 11px Georgia, serif';
    ctx.fillText('SCRATCH TO REVEAL', w / 2, h * .48);
    ctx.fillStyle = 'rgba(255,255,255,.82)';
    ctx.font = '9px Georgia, serif';
    ctx.fillText('141  ·  A MEMORY', w / 2, h * .48 + 22);
    return true;
  }

  function updateCounter() {
    const center = viewport.scrollLeft + viewport.clientWidth / 2;
    let nearest = 0, minDistance = Infinity;
    cards.forEach((card, index) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(cardCenter - center);
      if (distance < minDistance) { minDistance = distance; nearest = index; }
    });
    currentIndex = nearest;
    if (counter) counter.textContent = `0${nearest + 1} / 0${cards.length}`;
  }

  cards.forEach(card => {
    const canvas = card.querySelector('.pw-foil');
    if (!canvas) return;
    const state = { ready: false, drawing: false, mode: '', revealed: false, startX: 0, startY: 0, startScroll: 0, last: null };
    states.set(canvas, state);

    const draw = () => {
      if (state.revealed) return;
      state.ready = paintFoil(card, canvas);
    };
    const erase = (x, y) => {
      const ctx = canvas.getContext('2d');
      const rect = card.getBoundingClientRect();
      const radius = Math.max(20, rect.width * .075);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = radius * 2;
      ctx.beginPath();
      if (state.last) {
        ctx.moveTo(state.last.x, state.last.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      state.last = { x, y };
      ctx.globalCompositeOperation = 'source-over';
    };
    const scratchedEnough = () => {
      const ctx = canvas.getContext('2d');
      try {
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let transparent = 0, samples = 0;
        for (let i = 3; i < data.length; i += 4 * 80) {
          samples++;
          if (data[i] < 32) transparent++;
        }
        return transparent / Math.max(1, samples) > .38;
      } catch (_) { return false; }
    };
    const finish = () => {
      if (!state.drawing) return;
      state.drawing = false;
      state.last = null;
      if (state.mode === 'scratch' && scratchedEnough()) {
        state.revealed = true;
        canvas.classList.add('pw-cleared');
        window.setTimeout(() => canvas.remove(), 520);
      }
      state.mode = '';
    };

    canvas.addEventListener('pointerdown', event => {
      if (state.revealed || !state.ready) return;
      state.drawing = true;
      state.mode = 'pending';
      state.startX = event.clientX;
      state.startY = event.clientY;
      state.startScroll = viewport.scrollLeft;
      state.last = null;
      try { canvas.setPointerCapture(event.pointerId); } catch (_) {}
      event.preventDefault();
    });
    canvas.addEventListener('pointermove', event => {
      if (!state.drawing || state.revealed) return;
      const dx = event.clientX - state.startX;
      const dy = event.clientY - state.startY;
      if (state.mode === 'pending' && Math.hypot(dx, dy) > 7) {
        state.mode = Math.abs(dx) > Math.abs(dy) * 1.15 ? 'swipe' : 'scratch';
      }
      if (state.mode === 'swipe') {
        viewport.scrollLeft = state.startScroll - dx;
      } else if (state.mode === 'scratch') {
        const rect = canvas.getBoundingClientRect();
        erase(event.clientX - rect.left, event.clientY - rect.top);
      }
      event.preventDefault();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => canvas.addEventListener(name, finish));
    draw();
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(() => {
        if (!state.drawing && !state.revealed) draw();
      });
      observer.observe(card);
    }
  });

  viewport.addEventListener('scroll', () => requestAnimationFrame(updateCounter), { passive: true });
  window.addEventListener('resize', () => {
    cards.forEach(card => {
      const canvas = card.querySelector('.pw-foil');
      const state = canvas && states.get(canvas);
      if (canvas && state && !state.revealed && !state.drawing) {
        state.ready = paintFoil(card, canvas);
      }
    });
    requestAnimationFrame(updateCounter);
  });
  const activate = () => {
    requestAnimationFrame(() => {
      cards.forEach(card => {
        const canvas = card.querySelector('.pw-foil');
        const state = canvas && states.get(canvas);
        if (canvas && state && !state.revealed && !state.drawing) {
          state.ready = paintFoil(card, canvas);
        }
      });
      updateCounter();
    });
  };
  document.querySelectorAll('.nav-item[data-target="memories"]').forEach(button => button.addEventListener('click', activate));
  window.addEventListener('pageshow', activate);
  window.addEventListener('load', activate);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(activate);
  activate();
})();
// Cake interaction: tap flames or use the blow-out button. A small original
// music-box phrase is synthesized locally; no external audio asset is required.
const cakeScene=document.querySelector('#cakeScene');
const candles=[...document.querySelectorAll('.candle')];

// Animated 3D point-cloud cake, adapted from the supplied R reference.
// The cake geometry is drawn locally on canvas (no image or external library required).
(function renderParticleCake(){
  const canvas=document.getElementById('cakeParticles');
  if(!canvas||!cakeScene)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  let width=0,height=0,dpr=1,angle=0,raf=0;
  let seed=5200;
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const points=[];
  const add=(x,y,z,color,size,type='cake',alpha=1)=>points.push({x,y,z,color,size,type,alpha});
  const cakeColors=['#FFB6C1','#FFC0CB','#FFD1DC'];
  // Lower tier, upper tier and their soft, stippled cake surfaces.
  for(let i=0;i<3000;i++){
    const y=-.52+rand()*.37,r=.52*Math.sqrt(rand()),t=rand()*Math.PI*2;
    add(r*Math.cos(t),y,r*Math.sin(t),cakeColors[Math.floor(rand()*3)],.8+rand()*.9,'body',.96);
  }
  for(let i=0;i<2300;i++){
    const y=-.15+rand()*.33,r=.33*Math.sqrt(rand()),t=rand()*Math.PI*2;
    add(r*Math.cos(t),y,r*Math.sin(t),cakeColors[Math.floor(rand()*3)],.8+rand()*.8,'body',.97);
  }
  // Cream piping around each tier.
  for(let i=0;i<1250;i++){
    const t=rand()*Math.PI*2, r=.52+.025*Math.sin(16*t);
    add(r*Math.cos(t),-.15+.012*Math.cos(16*t),r*Math.sin(t),'#FFF0F5',1.6+rand()*1.1,'cream');
  }
  for(let i=0;i<900;i++){
    const t=rand()*Math.PI*2,r=.33+.018*Math.sin(12*t);
    add(r*Math.cos(t),.18+.01*Math.cos(12*t),r*Math.sin(t),'#FFF0F5',1.5+rand(),'cream');
  }
  // Plate.
  for(let i=0;i<1000;i++){
    const r=.75*Math.sqrt(rand()),t=rand()*Math.PI*2;
    add(r*Math.cos(t),-.56+(rand()-.5)*.018,r*Math.sin(t),'#E0A899',.8+rand(),'plate',.9);
  }
  // Tiny pearls and berries around both tiers.
  const decor=['#FF1493','#FF69B4','#FFFFFF','#FFD700'];
  for(let i=0;i<620;i++){
    const upper=rand()>.52,t=rand()*Math.PI*2;
    const r=upper?.337:.528;
    const y=upper?-.12+rand()*.29:-.49+rand()*.33;
    add(r*Math.cos(t),y,r*Math.sin(t),decor[Math.floor(rand()*decor.length)],1.4+rand()*2.1,'decor');
  }
  // Seven candles, evenly spaced on the top tier.
  const candleCenters=[];
  for(let k=0;k<7;k++){
    const t=k*Math.PI*2/7, cx=.20*Math.cos(t),cz=.20*Math.sin(t);
    candleCenters.push({x:cx,z:cz});
    for(let i=0;i<105;i++){
      const y=.18+rand()*.20;
      add(cx+(rand()-.5)*.014,y,cz+(rand()-.5)*.014,'#FF1493',1.3+rand()*.8,'candle');
    }
  }
  // Flame points are redrawn each frame so the flame can flicker and be blown out.
  for(let i=0;i<220;i++){
    const x=rand()*1.8-.9,y=rand()*1.8-.3,z=rand()*1.8-.9;
    add(x,y,z,['#FF8C00','#FFFF00','#FFB347'][Math.floor(rand()*3)],1+rand()*1.5,'sparkle',.35+rand()*.55);
  }
  let flamesOn=true;
  const fit=()=>{
    const r=canvas.getBoundingClientRect();if(r.width<20||r.height<20)return;
    dpr=Math.min(window.devicePixelRatio||1,2);width=r.width;height=r.height;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  };
  const resizeObserver=('ResizeObserver'in window)?new ResizeObserver(fit):null;
  resizeObserver?.observe(canvas);window.addEventListener('resize',fit);fit();
  const frame=()=>{
    if(!width||!height){fit();raf=requestAnimationFrame(frame);return;}
    ctx.clearRect(0,0,width,height);
    const scale=Math.min(width/1.65,height/1.65),cx=width/2,cy=height*.56;
    const draw=[];
    for(const p of points){
      if(p.type==='sparkle')continue;
      const xr=p.x*Math.cos(angle)-p.z*Math.sin(angle);
      const zr=p.z*Math.cos(angle)+p.x*Math.sin(angle);
      const depth=1/(2.6-zr);
      draw.push({x:cx+xr*depth*2.1*scale,y:cy-p.y*depth*2.1*scale,z:zr,
        color:p.color,size:p.size*depth*1.45,alpha:p.alpha*((zr+1.2)/2.2)});
    }
    if(flamesOn){
      candleCenters.forEach((c,k)=>{
        const flicker=Math.sin(performance.now()/125+k*1.7)*.012;
        for(let j=0;j<46;j++){
          const y=.385+rand()*.09;
          const radius=(.46-y)*(.23+rand()*.3);
          const t=rand()*Math.PI*2;
          const x=c.x+radius*Math.cos(t)+flicker;
          const z=c.z+radius*Math.sin(t);
          const xr=x*Math.cos(angle)-z*Math.sin(angle),zr=z*Math.cos(angle)+x*Math.sin(angle);
          const depth=1/(2.6-zr);
          draw.push({x:cx+xr*depth*2.1*scale,y:cy-y*depth*2.1*scale,z:zr,
            color:rand()>.42?'#FF8C00':'#FFFF00',size:(1.6+rand()*2.2)*depth,alpha:.92});
        }
      });
    }
    draw.sort((a,b)=>a.z-b.z);
    draw.forEach(p=>{
      ctx.globalAlpha=Math.max(.12,Math.min(1,p.alpha));
      ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.55,p.size),0,Math.PI*2);ctx.fill();
    });
    ctx.globalAlpha=1;
    angle+=.0036;
    raf=requestAnimationFrame(frame);
  };
  frame();
  const syncFlames=()=>{flamesOn=candles.some(c=>!c.classList.contains('extinguished'));};
  candles.forEach(c=>c.addEventListener('click',()=>requestAnimationFrame(syncFlames)));
  document.getElementById('blowCandles')?.addEventListener('click',()=>setTimeout(syncFlames,0));
  document.getElementById('cakeScene')?.addEventListener('click',()=>setTimeout(syncFlames,0));
})();
function blowOut(){candles.forEach(c=>c.classList.add('extinguished'));cakeScene.classList.add('wished');}
candles.forEach(c=>c.addEventListener('click',()=>{c.classList.toggle('extinguished');if(candles.every(x=>x.classList.contains('extinguished')))cakeScene.classList.add('wished')}));
document.querySelector('#blowCandles').addEventListener('click',()=>{const allOff=candles.every(c=>c.classList.contains('extinguished'));if(allOff){candles.forEach(c=>c.classList.remove('extinguished'));cakeScene.classList.remove('wished')}else blowOut()});
let melodyContext=null,melodyTimer=null,melodyPlaying=false;
const melody=[523.25,659.25,783.99,659.25,587.33,698.46,880,783.99,659.25,587.33,523.25];
function stopMelody(){if(melodyTimer)clearInterval(melodyTimer);melodyTimer=null;melodyPlaying=false;document.querySelector('#cakePlay').textContent='♫ 播放旋律';if(melodyContext){melodyContext.close();melodyContext=null}}
document.querySelector('#cakePlay').addEventListener('click',async()=>{
  if(melodyPlaying){stopMelody();return}
  const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;
  melodyContext=new AudioCtx();await melodyContext.resume();melodyPlaying=true;document.querySelector('#cakePlay').textContent='Ⅱ 暂停旋律';let i=0;
  const playNote=()=>{if(!melodyContext)return;const osc=melodyContext.createOscillator(),gain=melodyContext.createGain();osc.type='sine';osc.frequency.value=melody[i%melody.length];gain.gain.setValueAtTime(.0001,melodyContext.currentTime);gain.gain.exponentialRampToValueAtTime(.09,melodyContext.currentTime+.025);gain.gain.exponentialRampToValueAtTime(.0001,melodyContext.currentTime+.42);osc.connect(gain);gain.connect(melodyContext.destination);osc.start();osc.stop(melodyContext.currentTime+.44);i++};playNote();melodyTimer=setInterval(playNote,480);
});
window.addEventListener('pagehide',stopMelody);
// Player controls are UI-only until the owner supplies an audio file.

