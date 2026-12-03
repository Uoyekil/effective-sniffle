const pages=[...document.querySelectorAll('.page')];
const nav=[...document.querySelectorAll('.nav-item')];
function showPage(name){pages.forEach(p=>p.classList.toggle('active',p.dataset.page===name));nav.forEach(n=>n.classList.toggle('selected',n.dataset.target===name));}
nav.forEach(n=>n.addEventListener('click',()=>showPage(n.dataset.target)));
const intro=document.querySelector('.intro');let touches=0;
function revealIntro(){touches++;intro.classList.add('revealed');document.querySelector('#introHint').textContent=touches>1?'雾气正慢慢散开。':'水面记得每一次轻轻触碰。';}
const water=document.querySelector('#water'),ctx=water.getContext('2d');let w=0,h=0,dpr=1,ripples=[];
function resize(){const r=water.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,1.7);w=r.width;h=r.height;water.width=Math.round(w*dpr);water.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
window.addEventListener('resize',resize);resize();
function addRipple(x,y){ripples.push({x,y,r:2,a:.55,life:0});if(ripples.length>16)ripples.shift();revealIntro();}
water.addEventListener('pointerdown',e=>{const r=water.getBoundingClientRect();addRipple(e.clientX-r.left,e.clientY-r.top)});
function drawWater(t){ctx.clearRect(0,0,w,h);const horizon=h*.47;
  // warm sunset reflected on a gently moving surface
  const glow=ctx.createRadialGradient(w*.53,horizon,4,w*.53,horizon,w*.72);glow.addColorStop(0,'rgba(255,226,177,.32)');glow.addColorStop(.45,'rgba(224,179,126,.11)');glow.addColorStop(1,'rgba(18,28,30,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  for(let i=0;i<46;i++){const y=horizon+(i/46)*(h-horizon),depth=(y-horizon)/(h-horizon),wave=Math.sin(t*.0007+i*.8)*2.5+Math.sin(t*.0012+i*.31)*1.5;const cx=w*.52+Math.sin(i*.19+t*.00015)*w*.09;const len=(8+Math.sin(i*2.7+t*.0003)*7)*(1+depth*2.4);ctx.beginPath();ctx.moveTo(cx-len+wave,y);ctx.lineTo(cx+len+wave,y+Math.sin(i+t*.001)*.6);ctx.strokeStyle=`rgba(255,222,177,${.04+depth*.1})`;ctx.lineWidth=.6+depth*.6;ctx.stroke();}
  ripples=ripples.filter(q=>q.a>.008);for(const q of ripples){q.r+=1.15;q.a*=.982;for(let ring=0;ring<3;ring++){ctx.beginPath();ctx.ellipse(q.x,q.y,q.r+ring*13,(q.r+ring*13)*.22,0,0,Math.PI*2);ctx.strokeStyle=`rgba(255,236,203,${q.a*(1-ring*.24)})`;ctx.lineWidth=1;ctx.stroke();}}
  requestAnimationFrame(drawWater);
}requestAnimationFrame(drawWater);
document.querySelector('#enterBtn').addEventListener('click',()=>showPage('letter'));
// Envelope unfolds into a nearly full reading sheet.
const letter=document.querySelector('.letter'),envelope=document.querySelector('#envelope');let opened=false;envelope.addEventListener('click',()=>{if(opened)return;opened=true;letter.classList.add('opened');document.querySelector('#openNote').style.opacity=0;});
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
