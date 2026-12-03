const pages=[...document.querySelectorAll('.page')];
const nav=[...document.querySelectorAll('.nav-item')];
function showPage(name){pages.forEach(p=>p.classList.toggle('active',p.dataset.page===name));nav.forEach(n=>n.classList.toggle('selected',n.dataset.target===name));window.mistSplashEnvironment?.({active:name==='intro'});}
nav.forEach(n=>n.addEventListener('click',()=>showPage(n.dataset.target)));
window.addEventListener('mist:enter',()=>showPage('letter'));
// Letter interaction: split tape layers + hinged envelope flap + sequential tri-fold reveal.
const letter=document.querySelector('.letter');
const envelope=document.querySelector('#envelope');
const tearStrip=document.querySelector('#tearStrip');
const tearLift=tearStrip.querySelector('.tear-lift');
let opened=false,torn=false,dragging=false,dragStart=0,tearProgress=0;

// A deterministic perforation path is shared by the envelope face and the lifted tape.
function seededEdge(){
  let seed=11;
  const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
  const pts=[];
  for(let i=0;i<240;i++){
    const x=i/239*100;
    const arc=(i%4<2?1:-1)*(.55+Math.sin(i/4*Math.PI)*.35);
    const jitter=(rand()-.5)*.32;
    pts.push([x,Math.max(0,Math.min(100,50+arc*1.35+jitter))]);
  }
  return pts;
}
const edge=seededEdge();
const edgePoints=edge.map(([x,y])=>`${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',');
const inverseEdge=edge.slice().reverse().map(([x,y])=>`${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',');
const envelopeFace=envelope.querySelector('.env-front');
envelopeFace.style.clipPath=`polygon(0 0,100% 0,${edgePoints},100% 100%,0 100%)`;
// Keep the perforation on the removable strip aligned with the exact same generated points.
tearStrip.style.setProperty('--tear-edge',inverseEdge);

function setTearProgress(p){
  tearProgress=Math.max(0,Math.min(1,p));
  tearStrip.style.setProperty('--tear-progress',tearProgress.toFixed(4));
  // The right-hand torn portion pivots around the moving tear point, rather than translating.
  tearStrip.style.setProperty('--tear-origin',`${(1-tearProgress)*100}% 50%`);
  tearStrip.style.setProperty('--tear-start',`${(1-tearProgress)*100}%`);
  tearStrip.style.setProperty('--tear-angle',`${-Math.min(158,tearProgress*190)}deg`);
}
function springBack(){
  envelope.classList.remove('tearing');
  tearStrip.classList.add('springing');
  setTearProgress(0);
  window.setTimeout(()=>tearStrip.classList.remove('springing'),520);
}
tearStrip.addEventListener('pointerdown',e=>{
  if(torn||opened)return;
  dragging=true;dragStart=e.clientX;
  tearStrip.setPointerCapture(e.pointerId);
  tearStrip.classList.remove('springing');
  envelope.classList.add('tearing');
  e.preventDefault();
});
tearStrip.addEventListener('pointermove',e=>{
  if(!dragging)return;
  const width=envelope.getBoundingClientRect().width;
  const distance=Math.max(0,dragStart-e.clientX);
  setTearProgress(distance/width);
});
function finishTear(){
  if(!dragging)return;
  dragging=false;
  if(tearProgress<1/3){springBack();return;}
  torn=true;
  envelope.classList.remove('tearing');
  envelope.classList.add('torn');
  document.querySelector('#openNote').textContent='THE SEAL IS BROKEN · TAP TO DRAW OUT';
}
tearStrip.addEventListener('pointerup',finishTear);
tearStrip.addEventListener('pointercancel',()=>{if(dragging){dragging=false;springBack();}});
tearStrip.addEventListener('lostpointercapture',()=>{if(dragging){dragging=false;springBack();}});
tearStrip.addEventListener('click',e=>e.stopPropagation());

const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function openLetterSequence(){
  // The torn tape is already removed. Now the envelope's upper flap hinges open.
  envelope.classList.add('flap-opening');
  await wait(560);
  letter.classList.add('opened');
  const folded=envelope.querySelector('.env-letter-folded');
  if(folded)folded.style.zIndex='5';
  await wait(760);
  const topFold=document.querySelector('.paper-fold-top');
  const bottomFold=document.querySelector('.paper-fold-bottom');
  // Three physical sections: top leaf, stationary middle writing panel, bottom leaf.
  topFold.animate([
    {transform:'rotateX(0deg)',boxShadow:'0 5px 12px rgba(55,40,78,.18)'},
    {transform:'rotateX(-178deg)',boxShadow:'0 0 1px rgba(55,40,78,.04)'}
  ],{duration:680,easing:'cubic-bezier(.22,.72,.2,1)',fill:'forwards'});
  await wait(310);
  bottomFold.animate([
    {transform:'rotateX(0deg)',boxShadow:'0 -5px 12px rgba(55,40,78,.18)'},
    {transform:'rotateX(178deg)',boxShadow:'0 0 1px rgba(55,40,78,.04)'}
  ],{duration:680,easing:'cubic-bezier(.22,.72,.2,1)',fill:'forwards'});
  await wait(700);
  letter.classList.add('unfolded');
}
envelope.addEventListener('click',async()=>{
  if(opened||!torn)return;
  opened=true;
  document.querySelector('#openNote').style.opacity=0;
  envelope.classList.add('pulling-letter');
  await openLetterSequence();
});
const letterPages=[
  `<p class="paper-date">A DAY TO REMEMBER</p><h2>亲爱的你：</h2><p>这里会放下那些想认真保存的话。</p><p>不必急着读完。就像旧信一样，慢慢展开，慢慢读。</p><p>愿每一次翻页，都能把那一天轻轻带回来。</p><p class="paper-sign">一直珍藏着<br><span>— 你的某个人</span></p>`,
  `<p class="paper-date">A SMALL MEMORY</p><h2>我想记得的事：</h2><p>那些看似平常的片刻，后来都变成了很珍贵的收藏。</p><p>一阵风、一段路、一句没说完的话。</p><p>它们不需要多么盛大，只要曾经真实地发生过，就值得被好好保存。</p><p class="paper-sign">写于某个安静的夜晚</p>`,
  `<p class="paper-date">UNTIL WE MEET AGAIN</p><h2>最后一页：</h2><p>如果有一天我们再次翻开这封信，希望仍能记得此刻的心情。</p><p>时间会往前走，而这里会替我们留住一点点从前。</p><p class="paper-sign">珍重<br><span>— 141</span></p>`
];let pageNo=0;function renderLetter(){document.querySelector('#paperContent').innerHTML=letterPages[pageNo];document.querySelector('#pageCount').textContent=`0${pageNo+1} / 03`;document.querySelector('#prevPage').disabled=pageNo===0;document.querySelector('#nextPage').disabled=pageNo===2;}
document.querySelector('#prevPage').addEventListener('click',()=>{pageNo=Math.max(0,pageNo-1);renderLetter()});document.querySelector('#nextPage').addEventListener('click',()=>{pageNo=Math.min(2,pageNo+1);renderLetter()});renderLetter();
// Filmstrip: horizontal swipe, tap a frame for a larger view.
const film=document.querySelector('#filmTrack'),cards=[...document.querySelectorAll('.photo-card')];cards.forEach(card=>card.addEventListener('click',()=>{document.querySelector('#lightboxCaption').textContent=card.dataset.caption;document.querySelector('#lightboxArt').className='lightbox-art '+[...card.classList].find(c=>c.startsWith('photo-'));document.querySelector('#lightbox').classList.add('show')}));document.querySelector('#closeLightbox').addEventListener('click',()=>document.querySelector('#lightbox').classList.remove('show'));document.querySelector('#lightbox').addEventListener('click',e=>{if(e.target.id==='lightbox')e.currentTarget.classList.remove('show')});
const filmWindow=document.querySelector('.film-window');filmWindow.addEventListener('scroll',()=>{const cardWidth=cards[0].getBoundingClientRect().width+23;const i=Math.min(4,Math.max(1,Math.round(filmWindow.scrollLeft/cardWidth)+1));document.querySelector('#filmIndex').textContent=`0${i} — 04`},{passive:true});
// Player controls are UI-only until the owner supplies an audio file.
const play=document.querySelector('#playBtn'),record=document.querySelector('#record');let playing=false;play.addEventListener('click',()=>{playing=!playing;record.classList.toggle('playing',playing);play.textContent=playing?'Ⅱ':'▶';});
