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
// Enveloppe Vue-style 3D opening sequence, adapted to the existing letter pages.
const letter=document.querySelector('.letter');
const envelope=document.querySelector('#envelope');
let opened=false;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function openLetterSequence(){
  envelope.classList.add('envelope-turning');
  await wait(740);
  envelope.classList.add('seal-opening');
  await wait(520);
  envelope.classList.add('letter-rising');
  await wait(420);
  letter.classList.add('opened');
  await wait(900);
  letter.classList.add('unfolded');
}
envelope.addEventListener('click',async()=>{if(opened)return;opened=true;document.querySelector('#openNote').style.opacity=0;await openLetterSequence();});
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
// Player controls are UI-only until the owner supplies an audio file.
const play=document.querySelector('#playBtn'),record=document.querySelector('#record');let playing=false;play.addEventListener('click',()=>{playing=!playing;record.classList.toggle('playing',playing);play.textContent=playing?'Ⅱ':'▶';});
