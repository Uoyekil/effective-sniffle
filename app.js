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
// Robust horizontal photo rail + scratch reveal.
// Initialize after the page is visible so mobile browsers report real canvas dimensions.
const photoRail=document.querySelector('.photo-rail');
const photoCards=[...document.querySelectorAll('.reveal-card')];
const photoCounter=document.querySelector('#photoCounter');
const photoLightbox=document.querySelector('#photoLightbox');
const scratchStates=new WeakMap();

function mountScratch(card){
  const canvas=card.querySelector('.scratch-foil');
  if(!canvas || scratchStates.has(canvas)) return;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const state={ctx,ready:false,revealed:false,drawing:false,mode:null,last:null,width:0,height:0};
  scratchStates.set(canvas,state);

  function paint(){
    if(state.revealed)return;
    const rect=card.getBoundingClientRect();
    if(rect.width<40 || rect.height<100)return;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    const w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);
    if(canvas.width===w && canvas.height===h && state.ready)return;
    // Preserve the existing erased mask when the browser only changes CSS size slightly.
    const old=state.ready?document.createElement('canvas'):null;
    if(old){old.width=canvas.width;old.height=canvas.height;old.getContext('2d').drawImage(canvas,0,0);}
    canvas.width=w;canvas.height=h;
    canvas.style.width='100%';canvas.style.height='100%';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const cw=rect.width,ch=rect.height;
    const g=ctx.createLinearGradient(0,0,cw,ch);
    g.addColorStop(0,'#353535');g.addColorStop(.24,'#777');g.addColorStop(.48,'#454545');g.addColorStop(.72,'#898989');g.addColorStop(1,'#292929');
    ctx.globalCompositeOperation='source-over';ctx.fillStyle=g;ctx.fillRect(0,0,cw,ch);
    for(let y=0;y<ch;y+=3){ctx.fillStyle=y%6?'rgba(255,255,255,.035)':'rgba(0,0,0,.07)';ctx.fillRect(0,y,cw,1)}
    const shine=ctx.createLinearGradient(0,0,cw,0);
    shine.addColorStop(0,'rgba(255,255,255,.02)');shine.addColorStop(.5,'rgba(255,255,255,.15)');shine.addColorStop(1,'rgba(255,255,255,.02)');
    ctx.fillStyle=shine;ctx.fillRect(0,0,cw,ch);
    ctx.textAlign='center';ctx.fillStyle='rgba(239,220,177,.96)';ctx.font='600 11px Georgia,serif';
    ctx.fillText('SCRATCH TO REVEAL',cw/2,ch*.48);
    ctx.fillStyle='rgba(255,255,255,.68)';ctx.font='9px Georgia,serif';
    ctx.fillText('141  ·  A MEMORY',cw/2,ch*.48+21);
    if(old){ctx.globalCompositeOperation='destination-out';ctx.drawImage(old,0,0,old.width/dpr,old.height/dpr);ctx.globalCompositeOperation='source-over';}
    state.ready=true;state.width=w;state.height=h;
  }
  function erase(x,y){
    ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';ctx.lineJoin='round';
    ctx.lineWidth=Math.max(38,card.clientWidth*.16);ctx.beginPath();
    if(state.last){ctx.moveTo(state.last.x,state.last.y);ctx.lineTo(x,y)}else{ctx.arc(x,y,ctx.lineWidth/2,0,Math.PI*2)}
    ctx.stroke();state.last={x,y};
  }
  function progress(){
    const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;let clear=0,total=0;
    for(let i=3;i<data.length;i+=64){total++;if(data[i]<24)clear++}
    return clear/Math.max(1,total);
  }
  function finish(){
    if(!state.drawing)return;
    state.drawing=false;state.last=null;
    if(state.mode==='scratch' && progress()>.32){
      state.revealed=true;canvas.classList.add('is-revealed');
      window.setTimeout(()=>canvas.remove(),600);
    }
    state.mode=null;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(state.revealed||!state.ready)return;
    state.drawing=true;state.mode='pending';state.startX=e.clientX;state.startY=e.clientY;state.startScroll=photoRail.scrollLeft;state.last=null;
    try{canvas.setPointerCapture(e.pointerId)}catch(_){}
  });
  canvas.addEventListener('pointermove',e=>{
    if(!state.drawing||state.revealed)return;
    const dx=e.clientX-state.startX,dy=e.clientY-state.startY;
    if(state.mode==='pending' && Math.hypot(dx,dy)>7){
      // Horizontal swipes navigate the rail; vertical/diagonal rubbing scratches the card.
      state.mode=Math.abs(dx)>Math.abs(dy)*1.15?'scroll':'scratch';
    }
    if(state.mode==='scroll'){photoRail.scrollLeft=state.startScroll-dx;return;}
    if(state.mode==='scratch'){
      const r=canvas.getBoundingClientRect();erase(e.clientX-r.left,e.clientY-r.top);
    }
  });
  canvas.addEventListener('pointerup',finish);
  canvas.addEventListener('pointercancel',finish);
  canvas.addEventListener('lostpointercapture',finish);
  paint();
  if('ResizeObserver'in window){const ro=new ResizeObserver(()=>{if(!state.drawing)paint()});ro.observe(card)}
  card._mountScratch=paint;
}
function initializePhotoRail(){
  photoCards.forEach(card=>{mountScratch(card);card._mountScratch?.()});
  updatePhotoCounter();
}
function updatePhotoCounter(){
  if(!photoRail||!photoCounter)return;
  const center=photoRail.scrollLeft+photoRail.clientWidth/2;
  let nearest=0,dist=Infinity;
  photoCards.forEach((c,i)=>{const d=Math.abs(c.offsetLeft+c.offsetWidth/2-center);if(d<dist){dist=d;nearest=i}});
  photoCounter.textContent=`0${nearest+1} / 0${photoCards.length}`;
}
photoRail.addEventListener('scroll',()=>requestAnimationFrame(updatePhotoCounter),{passive:true});
window.addEventListener('resize',()=>requestAnimationFrame(initializePhotoRail));
nav.filter(n=>n.dataset.target==='memories').forEach(n=>n.addEventListener('click',()=>requestAnimationFrame(()=>requestAnimationFrame(initializePhotoRail))));
window.addEventListener('pageshow',()=>requestAnimationFrame(initializePhotoRail));
initializePhotoRail();

photoCards.forEach(card=>card.addEventListener('click',e=>{
  if(e.target.closest('canvas'))return;
  if(card.querySelector('.scratch-foil'))return;
  document.querySelector('#photoLightboxCaption').textContent=card.dataset.caption;
  photoLightbox.classList.add('show');
}));
document.querySelector('#photoLightboxClose').addEventListener('click',()=>photoLightbox.classList.remove('show'));
photoLightbox.addEventListener('click',e=>{if(e.target===photoLightbox)photoLightbox.classList.remove('show')});

// Cake interaction: tap flames or use the blow-out button. A small original
// music-box phrase is synthesized locally; no external audio asset is required.
const cakeScene=document.querySelector('#cakeScene');
const candles=[...document.querySelectorAll('.candle')];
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

