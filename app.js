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
// Horizontal scratch-to-reveal photo rail. Each card owns its canvas, so resizing
// or scrolling one card never changes another card's reveal state.
const photoRail=document.querySelector('.photo-rail');
const photoCards=[...document.querySelectorAll('.reveal-card')];
const photoCounter=document.querySelector('#photoCounter');
function mountScratch(card,index){
  const canvas=card.querySelector('.scratch-foil');
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  let drawing=false,last=null,revealed=false,ready=false;
  function paint(){
    const rect=card.getBoundingClientRect();
    if(rect.width<2||rect.height<2)return;
    const dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);
    canvas.style.width='100%';canvas.style.height='100%';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const w=rect.width,h=rect.height;
    const g=ctx.createLinearGradient(0,0,w,h);
    g.addColorStop(0,'#55585b');g.addColorStop(.22,'#a2a4a5');g.addColorStop(.48,'#686b6e');g.addColorStop(.72,'#b5b6b6');g.addColorStop(1,'#55575a');
    ctx.globalCompositeOperation='source-over';ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    // restrained brushed-metal grain
    for(let y=0;y<h;y+=3){ctx.fillStyle=y%6?'rgba(255,255,255,.035)':'rgba(0,0,0,.045)';ctx.fillRect(0,y,w,1)}
    const shine=ctx.createLinearGradient(0,0,w,0);shine.addColorStop(0,'rgba(255,255,255,.02)');shine.addColorStop(.5,'rgba(255,255,255,.18)');shine.addColorStop(1,'rgba(255,255,255,.02)');ctx.fillStyle=shine;ctx.fillRect(0,0,w,h);
    ctx.textAlign='center';ctx.fillStyle='rgba(248,239,218,.96)';ctx.font='600 10px Georgia,serif';ctx.letterSpacing='2px';ctx.fillText('SCRATCH TO REVEAL',w/2,h*.49);
    ctx.fillStyle='rgba(255,255,255,.72)';ctx.font='9px Georgia,serif';ctx.fillText('141  ·  A MEMORY',w/2,h*.49+20);
    ready=true;
  }
  function erase(e){const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=Math.max(34,r.width*.17);ctx.beginPath();if(last){ctx.moveTo(last.x,last.y);ctx.lineTo(x,y)}else{ctx.moveTo(x,y);ctx.lineTo(x+.1,y+.1)}ctx.stroke();last={x,y};}
  function revealProgress(){const d=ctx.getImageData(0,0,canvas.width,canvas.height).data;let n=0,total=0;for(let i=3;i<d.length;i+=64){total++;if(d[i]<20)n++}return n/total}
  canvas.addEventListener('pointerdown',e=>{if(revealed||!ready)return;e.preventDefault();drawing=true;last=null;canvas.setPointerCapture(e.pointerId);erase(e)});
  canvas.addEventListener('pointermove',e=>{if(drawing&&!revealed)erase(e)});
  function end(){if(!drawing)return;drawing=false;last=null;if(revealProgress()>.38){revealed=true;canvas.classList.add('is-revealed');setTimeout(()=>canvas.remove(),550)}}
  canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
  paint();
  if('ResizeObserver'in window){const observer=new ResizeObserver(()=>{if(!revealed)paint()});observer.observe(card)}
}
photoCards.forEach(mountScratch);
function updatePhotoCounter(){const center=photoRail.scrollLeft+photoRail.clientWidth/2;let nearest=0,dist=Infinity;photoCards.forEach((c,i)=>{const d=Math.abs(c.offsetLeft+c.offsetWidth/2-center);if(d<dist){dist=d;nearest=i}});photoCounter.textContent=`0${nearest+1} / 0${photoCards.length}`}
photoRail.addEventListener('scroll',()=>requestAnimationFrame(updatePhotoCounter),{passive:true});window.addEventListener('resize',updatePhotoCounter);updatePhotoCounter();
const photoLightbox=document.querySelector('#photoLightbox');
photoCards.forEach(card=>card.addEventListener('click',e=>{if(e.target.closest('canvas'))return;if(card.querySelector('.scratch-foil'))return;document.querySelector('#photoLightboxCaption').textContent=card.dataset.caption;photoLightbox.classList.add('show')}));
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

