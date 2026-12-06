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
// Interactive scrapbook album: open cover, turn pages, and inspect individual photos.
const albumStage=document.querySelector('#albumStage');
const albumCover=document.querySelector('#albumCover');
const albumBook=document.querySelector('#albumBook');
const turnPage=document.querySelector('#turnPage');
const albumPrev=document.querySelector('#albumPrev');
const albumNext=document.querySelector('#albumNext');
const albumPageCount=document.querySelector('#albumPageCount');
let albumOpened=false,albumFlipped=false;
function syncAlbum(){albumPageCount.textContent=albumFlipped?'03 — 04':'01 — 02';albumPrev.disabled=!albumFlipped;albumNext.disabled=albumFlipped;turnPage.classList.toggle('flipped',albumFlipped);}
albumCover.addEventListener('click',()=>{albumOpened=true;albumStage.classList.add('is-open');syncAlbum();});
document.querySelector('#albumClose').addEventListener('click',()=>{albumOpened=false;albumFlipped=false;albumStage.classList.remove('is-open');syncAlbum();});
albumNext.addEventListener('click',()=>{albumFlipped=true;syncAlbum();});
albumPrev.addEventListener('click',()=>{albumFlipped=false;syncAlbum();});
syncAlbum();

// Scratch-to-reveal: a textured black-and-gold photo coating erased by finger or mouse.
function mountScratchReveal(){
  document.querySelectorAll('.photo-placeholder').forEach((stage,index)=>{
    if(stage.querySelector('canvas')) return;
    stage.classList.add('scratch-stage');
    const canvas=document.createElement('canvas');
    canvas.className='scratch-foil';
    canvas.setAttribute('aria-label','用手指刮开相纸，显现照片');
    stage.appendChild(canvas);
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    let drawing=false, revealed=false, last=null;
    function paint(){
      const rect=stage.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      const dpr=Math.min(window.devicePixelRatio||1,2);
      canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);
      canvas.style.width=rect.width+'px';canvas.style.height=rect.height+'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const w=rect.width,h=rect.height;
      const grad=ctx.createLinearGradient(0,0,w,h);
      grad.addColorStop(0,'#17130d');grad.addColorStop(.28,'#4a371b');grad.addColorStop(.5,'#17130d');grad.addColorStop(.72,'#80602b');grad.addColorStop(1,'#17130d');
      ctx.globalCompositeOperation='source-over';ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
      // Fine metallic grain and restrained gold flecks.
      for(let i=0;i<Math.floor(w*h/34);i++){
        const x=Math.random()*w,y=Math.random()*h;
        ctx.fillStyle=Math.random()>.72?'rgba(226,190,112,.34)':'rgba(255,255,255,.07)';
        ctx.fillRect(x,y,Math.random()*1.2+.25,Math.random()*1.2+.25);
      }
      const vignette=ctx.createRadialGradient(w*.5,h*.42,2,w*.5,h*.5,Math.max(w,h)*.72);
      vignette.addColorStop(.5,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,0,0,.56)');ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
      ctx.textAlign='center';ctx.fillStyle='rgba(236,205,143,.9)';ctx.font='600 9px Georgia,serif';ctx.letterSpacing='2px';ctx.fillText('SCRATCH TO REVEAL',w/2,h/2-3);
      ctx.fillStyle='rgba(255,255,255,.45)';ctx.font='8px Georgia,serif';ctx.fillText('141  ·  A MEMORY',w/2,h/2+14);
    }
    function point(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
    function erase(e){const p=point(e);ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=Math.max(28,canvas.clientWidth*.19);ctx.beginPath();if(last){ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y)}else{ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+.1,p.y+.1)}ctx.stroke();last=p;}
    function progress(){try{const d=ctx.getImageData(0,0,canvas.width,canvas.height).data;let clear=0;for(let i=3;i<d.length;i+=32)if(d[i]<30)clear++;return clear/(d.length/32)}catch(_){return 0}}
    canvas.addEventListener('pointerdown',e=>{if(revealed)return;e.preventDefault();drawing=true;last=null;canvas.setPointerCapture(e.pointerId);erase(e)});
    canvas.addEventListener('pointermove',e=>{if(!drawing||revealed)return;erase(e)});
    const finish=()=>{if(!drawing)return;drawing=false;last=null;if(progress()>.43){revealed=true;canvas.classList.add('scratched-away');setTimeout(()=>canvas.remove(),650)}};
    canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);canvas.addEventListener('lostpointercapture',finish);
    paint();
    if('ResizeObserver'in window){const ro=new ResizeObserver(()=>{if(!revealed){const old=canvas.width;paint()}});ro.observe(stage)}
  });
}
mountScratchReveal();
const albumLightbox=document.querySelector('#albumLightbox');
function openAlbumPhoto(el){document.querySelector('#albumLightboxCaption').textContent=el.dataset.caption||'A little memory';document.querySelector('#albumLightboxPhoto').className='album-lightbox-photo '+(el.classList.contains('snap-two')?'photo-two':el.classList.contains('snap-three')?'photo-three':'');albumLightbox.classList.add('show');}
document.querySelectorAll('.scrap-photo[role="button"]').forEach(el=>{el.addEventListener('click',e=>{if(e.target.closest('.scratch-foil')){e.preventDefault();e.stopPropagation();return;}openAlbumPhoto(el)});el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openAlbumPhoto(el);}});});
document.querySelector('#albumLightboxClose').addEventListener('click',()=>albumLightbox.classList.remove('show'));
albumLightbox.addEventListener('click',e=>{if(e.target===albumLightbox)albumLightbox.classList.remove('show');});
// Player controls are UI-only until the owner supplies an audio file.
const play=document.querySelector('#playBtn'),record=document.querySelector('#record');let playing=false;play.addEventListener('click',()=>{playing=!playing;record.classList.toggle('playing',playing);play.textContent=playing?'Ⅱ':'▶';});
