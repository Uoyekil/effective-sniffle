const pages=[...document.querySelectorAll('.page')];
const nav=[...document.querySelectorAll('.nav-item')];
function showPage(name){pages.forEach(p=>p.classList.toggle('active',p.dataset.page===name));nav.forEach(n=>n.classList.toggle('selected',n.dataset.target===name));window.mistSplashEnvironment?.({active:name==='intro'});}
nav.forEach(n=>n.addEventListener('click',()=>showPage(n.dataset.target)));
window.addEventListener('mist:enter',()=>showPage('letter'));
// Re-authored envelope interaction: hinged flap, then a sliding letter.
const letter=document.querySelector('.letter');
const envelope=document.querySelector('#envelope');
let opened=false;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function openLetterSequence(){
  envelope.classList.add('flap-opening');
  await wait(620);
  envelope.classList.add('pulling-letter');
  await wait(420);
  letter.classList.add('opened');
  await wait(850);
  const lower=document.querySelector('.paper-fold-bottom');
  lower.animate([{transform:'rotateX(0deg)',transformOrigin:'50% 0%',boxShadow:'0 -5px 14px rgba(55,40,78,.16)'},{transform:'rotateX(178deg)',transformOrigin:'50% 0%',boxShadow:'0 0 1px rgba(55,40,78,.03)'}],{duration:720,easing:'cubic-bezier(.22,.72,.2,1)',fill:'forwards'});
  await wait(740);letter.classList.add('unfolded');
}
envelope.addEventListener('click',async()=>{if(opened)return;opened=true;document.querySelector('#openNote').style.opacity=0;await openLetterSequence();});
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
