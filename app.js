const pages=[...document.querySelectorAll('.page')];
const nav=[...document.querySelectorAll('.nav-item')];
function showPage(name){pages.forEach(p=>p.classList.toggle('active',p.dataset.page===name));nav.forEach(n=>n.classList.toggle('selected',n.dataset.target===name));window.mistSplashEnvironment?.({active:name==='intro'});}
nav.forEach(n=>n.addEventListener('click',()=>showPage(n.dataset.target)));
window.addEventListener('mist:enter',()=>showPage('letter'));
// Hand-torn envelope: deterministic shared edge, three layers and tactile drag.
const letter=document.querySelector('.letter'),envelope=document.querySelector('#envelope'),tearStrip=document.querySelector('#tearStrip');
let opened=false,torn=false,dragging=false,dragStart=0,tearProgress=0;
function seededEdge(){let seed=11;const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;const pts=[];for(let i=0;i<240;i++){const x=i/239*100;const wave=(i%4<2?1:-1)*(.55+Math.sin(i/4*Math.PI)*.35);const jitter=(rand()-.5)*.32;pts.push([x,Math.max(0,Math.min(100,20+wave*1.5+jitter))]);}return pts;}
const edge=seededEdge();
const edgePoints=edge.map(([x,y])=>`${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',');
const frontPoly=`polygon(0 0,100% 0,${edgePoints},100% 100%,0 100%)`;
const stripPoly=`polygon(0 0,100% 0%,${edge.slice().reverse().map(([x,y])=>`${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')})`;
envelope.querySelector('.env-front').style.clipPath=frontPoly;
tearStrip.style.clipPath=stripPoly;
function setTearProgress(p){tearProgress=Math.max(0,Math.min(1,p));tearStrip.style.setProperty('--tear-progress',tearProgress);tearStrip.style.setProperty('--tear-angle',`${tearProgress*180}deg`);tearStrip.style.setProperty('--tear-x',`${-tearProgress*100}%`);}
function springBack(){envelope.classList.remove('tearing');tearStrip.style.transition='--tear-progress .42s cubic-bezier(.2,.8,.2,1),transform .42s ease';setTearProgress(0);tearStrip.style.transform='';setTimeout(()=>tearStrip.style.transition='',450);}
tearStrip.addEventListener('pointerdown',e=>{if(torn||opened)return;dragging=true;dragStart=e.clientX;tearStrip.setPointerCapture(e.pointerId);envelope.classList.add('tearing');tearStrip.style.transition='none';});
tearStrip.addEventListener('pointermove',e=>{if(!dragging)return;const w=envelope.getBoundingClientRect().width;const p=Math.max(0,Math.min(1,(dragStart-e.clientX)/w));setTearProgress(p);});
function finishTear(){if(!dragging)return;dragging=false;if(tearProgress<1/3){springBack();return;}torn=true;envelope.classList.remove('tearing');envelope.classList.add('torn');document.querySelector('#openNote').textContent='THE SEAL IS BROKEN · TAP TO DRAW OUT';}
tearStrip.addEventListener('pointerup',finishTear);tearStrip.addEventListener('click',e=>e.stopPropagation());tearStrip.addEventListener('pointercancel',()=>{dragging=false;springBack();});
envelope.addEventListener('click',async()=>{if(opened||!torn)return;opened=true;letter.classList.add('opened');document.querySelector('#openNote').style.opacity=0;const folded=envelope.querySelector('.env-letter-folded');if(folded){folded.style.zIndex='5';}await new Promise(r=>setTimeout(r,780));letter.classList.add('unfolded');});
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
