const pages=[...document.querySelectorAll('.page')];
const nav=[...document.querySelectorAll('.nav-item')];
function showPage(name){pages.forEach(p=>p.classList.toggle('active',p.dataset.page===name));nav.forEach(n=>n.classList.toggle('selected',n.dataset.target===name));window.mistSplashEnvironment?.({active:name==='intro'});}
nav.forEach(n=>n.addEventListener('click',()=>showPage(n.dataset.target)));
window.addEventListener('mist:enter',()=>showPage('letter'));
// Reference-matched 3D envelope timeline (ported from enveloppe-vue's App.vue).
// Keep the two envelope faces as separate backface-hidden planes: the parent turns
// 180deg around Y, then the rear flap hinges around its top edge around X.
const letter=document.querySelector('.letter');
const envelope=document.querySelector('#envelope');
const openNote=document.querySelector('#openNote');
let opened=false, opening=false;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function openLetterSequence(){
  opening=true;
  envelope.setAttribute('aria-label','信封正在打开');
  envelope.classList.add('envelope-turning');
  await wait(620);
  envelope.classList.add('seal-opening');
  await wait(620);
  envelope.classList.add('letter-rising');
  await wait(620);
  letter.classList.add('opened');
  await wait(900);
  letter.classList.add('unfolded');
  envelope.setAttribute('aria-label','信件已打开');
  opening=false;
}
envelope.addEventListener('click',async()=>{
  if(opened||opening)return;
  opened=true;
  if(openNote)openNote.style.opacity='0';
  await openLetterSequence();
});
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
const albumLightbox=document.querySelector('#albumLightbox');
function openAlbumPhoto(el){document.querySelector('#albumLightboxCaption').textContent=el.dataset.caption||'A little memory';document.querySelector('#albumLightboxPhoto').className='album-lightbox-photo '+(el.classList.contains('snap-two')?'photo-two':el.classList.contains('snap-three')?'photo-three':'');albumLightbox.classList.add('show');}
document.querySelectorAll('.scrap-photo[role="button"]').forEach(el=>{el.addEventListener('click',()=>openAlbumPhoto(el));el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openAlbumPhoto(el);}});});
document.querySelector('#albumLightboxClose').addEventListener('click',()=>albumLightbox.classList.remove('show'));
albumLightbox.addEventListener('click',e=>{if(e.target===albumLightbox)albumLightbox.classList.remove('show');});

// Soft sakura petals, confined to the memories page so the album remains usable.
(()=>{
  const canvas=document.querySelector('#petalCanvas');
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  const host=canvas.closest('.memories');
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width=0,height=0,raf=0,last=0,active=false,petals=[];
  const count=()=>Math.min(30,Math.max(14,Math.round(width/22)));
  const makePetal=(fromTop=false)=>({
    x:Math.random()*width,
    y:fromTop?Math.random()*height:-18-Math.random()*height*.25,
    size:3+Math.random()*5,
    fall:.35+Math.random()*.65,
    drift:.25+Math.random()*.65,
    phase:Math.random()*Math.PI*2,
    spin:(Math.random()-.5)*.035,
    angle:Math.random()*Math.PI*2,
    alpha:.28+Math.random()*.42,
    hue:Math.random()<.5?0:1
  });
  function resize(){
    const r=host.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
    width=r.width;height=r.height;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    canvas.style.width=width+'px';canvas.style.height=height+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    petals=Array.from({length:count()},()=>makePetal(true));
  }
  function drawPetal(p){
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
    ctx.globalAlpha=p.alpha;
    ctx.fillStyle=p.hue?'#f4dce8':'#f6cbdc';
    ctx.beginPath();
    ctx.moveTo(0,-p.size);
    ctx.bezierCurveTo(p.size*.9,-p.size*.75,p.size*1.05,p.size*.45,0,p.size);
    ctx.bezierCurveTo(-p.size*1.05,p.size*.45,-p.size*.9,-p.size*.75,0,-p.size);
    ctx.fill();
    ctx.restore();
  }
  function frame(now){
    if(!active)return;
    const dt=Math.min(32,now-last||16);last=now;
    ctx.clearRect(0,0,width,height);
    for(const p of petals){
      p.phase+=.012*dt;p.y+=p.fall*dt*.045;
      p.x+=Math.sin(p.phase)*p.drift*dt*.035;
      p.angle+=p.spin*dt;
      drawPetal(p);
      if(p.y>height+20||p.x<-30||p.x>width+30){
        Object.assign(p,makePetal(false));
        p.x=Math.random()*width;
      }
    }
    raf=requestAnimationFrame(frame);
  }
  function start(){
    if(reduceMotion||active)return;
    active=true;last=0;resize();raf=requestAnimationFrame(frame);
  }
  function stop(){active=false;cancelAnimationFrame(raf);ctx.clearRect(0,0,width,height);}
  const observer=new ResizeObserver(()=>{if(active)resize();});
  observer.observe(host);
  const pageObserver=new MutationObserver(()=>host.classList.contains('active')?start():stop());
  pageObserver.observe(host,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',()=>document.hidden?stop():host.classList.contains('active')&&start());
  if(host.classList.contains('active'))start();
})();

// Player controls are UI-only until the owner supplies an audio file.
const play=document.querySelector('#playBtn'),record=document.querySelector('#record');let playing=false;play.addEventListener('click',()=>{playing=!playing;record.classList.toggle('playing',playing);play.textContent=playing?'Ⅱ':'▶';});
