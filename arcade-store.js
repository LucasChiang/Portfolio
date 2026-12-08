/* LC Arcade back room: shelves of old parts from the shop that closed. Trophies won in the arcade end up on these shelves. */
(function(){
'use strict';
const cv=document.getElementById('storeCv');if(!cv)return;
const tip=document.getElementById('storeTip'),sub=document.getElementById('storeSub');
const W=1100,H=360,S1=118,S2=228,FL=330;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const IDS=['arcade','connect4','td10','tdwin','lp_weaver','lp_ripper','lp_leak','lp_sector','lp_fiend','lp_runaway','lp_surge','lp_pixel','lp_rootkit'];
// where each trophy sits: [x, y of the surface it rests on]
const SLOT=[[236,S1],[300,S1],[596,S1],[662,S1],[996,S1],[284,S2],[350,S2],[418,S2],[560,S2],[626,S2],[870,S2],[530,FL],[604,FL]];
const ACH=()=>window.LCAch?IDS.map(id=>LCAch.LIST.find(a=>a.id===id)).filter(Boolean):[];
let g=cv.getContext('2d'),dpr=1,t=0,on=false,hover=-1,spr={};
function fit(){dpr=Math.min(devicePixelRatio||1,2);const r=cv.getBoundingClientRect();const w=Math.round((r.width||W)*dpr);if(cv.width!==w){cv.width=w;cv.height=Math.round(w*H/W)}g=cv.getContext('2d');g.setTransform(cv.width/W,0,0,cv.height/H,0,0);g.imageSmoothingEnabled=false}
function sprite(locked){const k=locked?'l':'g';if(spr[k])return spr[k];if(!window.LCAch)return null;return spr[k]=LCAch.trophy(16,locked)}
const glowC=(()=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),gr=x.createRadialGradient(48,48,0,48,48,48);gr.addColorStop(0,'rgba(255,194,62,.55)');gr.addColorStop(1,'rgba(255,194,62,0)');x.fillStyle=gr;x.fillRect(0,0,96,96);return c})();
const dust=Array.from({length:26},()=>({x:Math.random()*W,y:Math.random()*H,v:4+Math.random()*8,p:Math.random()*6}));
function R(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function txt(s,x,y,sz,c,a){g.font=`${sz}px Silkscreen, "Press Start 2P", monospace`;g.fillStyle=c;g.textAlign=a||'left';g.fillText(s,x,y);g.textAlign='left'}

function rack(){// back wall shadow + pegboard
  g.fillStyle='#0b0e0d';g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,255,255,.03)';for(let y=14;y<FL;y+=22)for(let x=14;x<W;x+=22)g.fillRect(x,y,2,2);
  // floor
  const fg=g.createLinearGradient(0,FL,0,H);fg.addColorStop(0,'#15130f');fg.addColorStop(1,'#0a0908');g.fillStyle=fg;g.fillRect(0,FL,W,H-FL);
  g.strokeStyle='rgba(255,255,255,.04)';g.lineWidth=1;for(let x=-200;x<W+200;x+=80){g.beginPath();g.moveTo(x,FL);g.lineTo(x+(x-W/2)*.5,H);g.stroke()}
  // posts and shelves
  for(const x of [40,540,1052])R(x,14,8,FL-14,'#3b3f3d');
  for(const y of [S1,S2]){R(30,y,1040,8,'#4a4f4c');R(30,y+8,1040,3,'#222624');g.fillStyle='rgba(0,0,0,.35)';g.fillRect(30,y+11,1040,14)}
  g.fillStyle='rgba(120,60,30,.35)';g.fillRect(540,40,8,30);g.fillRect(40,190,8,24);// rust
}
function box(x,y,w,h,lbl,col){R(x,y-h,w,h,col||'#6b5638');R(x,y-h,w,4,'rgba(255,255,255,.08)');R(x+w/2-3,y-h,6,h,'rgba(230,220,170,.18)');if(lbl)txt(lbl,x+w/2,y-h/2+4,9,'rgba(20,12,4,.8)','center')}
function crt(x,y){R(x,y-86,118,86,'#2a2c2a');R(x+6,y-80,106,70,'#121514');R(x+40,y-6,38,6,'#1e201f');
  const on=Math.sin(t*1.3)>-.6||Math.random()<.3;g.fillStyle=on?'#0f2a22':'#0a1210';g.fillRect(x+12,y-74,94,58);
  if(on){for(let i=0;i<40;i++){g.fillStyle=`rgba(160,255,210,${Math.random()*.25})`;g.fillRect(x+12+Math.random()*90,y-74+Math.random()*56,3,1)}
    g.fillStyle='rgba(160,255,210,.06)';g.fillRect(x+12,y-74+((t*40)%58),94,3);txt('NO SIGNAL',x+59,y-42,9,'rgba(160,255,210,.55)','center')}
  R(x+96,y-12,6,3,Math.sin(t*3)>0?'#46f08f':'#1a3a24')}
function tower(x,y){R(x,y-96,54,96,'#24262a');R(x+6,y-88,42,10,'#16181b');R(x+6,y-74,42,10,'#16181b');R(x+38,y-20,6,6,Math.sin(t*5+1)>.6?'#ff5b6b':'#3a1a1e');
  g.strokeStyle='#1a1b1e';for(let i=0;i<5;i++){g.beginPath();g.moveTo(x+8,y-56+i*7);g.lineTo(x+46,y-56+i*7);g.stroke()}}
function floppies(x,y){const C=['#3a5a8a','#8a3a3a','#2a2a2a','#5a7a3a','#7a6a2a'];for(let i=0;i<6;i++){const xx=x+(i%2?3:-2);R(xx,y-6-i*6,48,6,C[i%5]);R(xx+30,y-6-i*6,12,6,'#9aa0a6')}}
function keyboard(x,y){g.save();g.translate(x,y);g.rotate(-.05);R(0,-14,170,14,'#cfc8b4');for(let r=0;r<2;r++)for(let i=0;i<15;i++)R(5+i*11,-12+r*6,9,4,i===7&&r===1?'#cfc8b4':'#9e977f');g.restore()}
function board(x,y){g.save();g.translate(x,y);g.rotate(-.18);R(0,-92,86,92,'#1f4a2e');g.strokeStyle='rgba(215,170,90,.6)';g.lineWidth=1;
  for(let i=0;i<7;i++){g.beginPath();g.moveTo(6,-84+i*11);g.lineTo(40,-84+i*11);g.lineTo(52,-72+i*11);g.lineTo(80,-72+i*11);g.stroke()}
  R(30,-60,24,24,'#111');R(60,-30,14,8,'#c9a24a');R(10,-24,10,14,'#2a6aa0');g.restore()}
function jar(x,y){g.fillStyle='rgba(170,210,220,.18)';g.fillRect(x,y-44,34,44);R(x-2,y-50,38,8,'#6a5a3a');for(let i=0;i<22;i++)R(x+3+((i*7)%28),y-6-((i*5)%30),3,3,i%3?'#8a8f94':'#b08850')}
function router(x,y){R(x,y-18,90,18,'#1c1e22');g.strokeStyle='#2c2f34';g.lineWidth=3;g.beginPath();g.moveTo(x+12,y-18);g.lineTo(x+4,y-56);g.moveTo(x+78,y-18);g.lineTo(x+92,y-52);g.stroke();
  for(let i=0;i<5;i++)R(x+14+i*12,y-10,5,3,(Math.sin(t*(6+i)+i*2)>.2)?'#46f08f':'#17331f')}
function fan(x,y,r){g.save();g.translate(x,y);R(-r-6,-r-6,2*r+12,2*r+12,'#202326');g.fillStyle='#0d0f10';g.beginPath();g.arc(0,0,r,0,6.283);g.fill();g.rotate(reduce?0:t*.8);g.fillStyle='#3a3e42';
  for(let i=0;i<7;i++){g.rotate(6.283/7);g.beginPath();g.ellipse(r*.5,0,r*.45,r*.16,.5,0,6.283);g.fill()}g.fillStyle='#55595e';g.beginPath();g.arc(0,0,r*.22,0,6.283);g.fill();g.restore()}
function laptop(x,y){// open, cracked, still running a tiny game
  g.save();g.translate(x,y);R(-6,-8,150,8,'#3a3d42');g.save();g.transform(1,0,-.12,1,0,0);R(4,-100,130,92,'#2c2f34');R(10,-94,118,80,'#061416');
  const k=.6+.4*Math.sin(t*2);g.fillStyle=`rgba(62,232,255,${.25*k})`;g.fillRect(10,-94,118,80);
  R(18,-30,100,3,'#c9893a');R(40,-46,30,3,'#c9893a');const hx=26+((t*22)%80);R(hx,-40,6,8,'#e0e4ea');R(hx+1,-43,4,3,'#3ee8ff');
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1;g.beginPath();g.moveTo(96,-94);g.lineTo(80,-60);g.lineTo(92,-40);g.moveTo(80,-60);g.lineTo(60,-70);g.stroke();g.restore();g.restore()}
function cables(){g.lineWidth=4;g.lineCap='round';const C=[['#1b1b1b',0],['#2a3f7a',1.3],['#7a2a2a',2.1],['#c9c2a8',3.4]];
  for(const [c,o] of C){g.strokeStyle=c;g.beginPath();g.moveTo(40,FL+18);for(let x=40;x<=480;x+=40)g.quadraticCurveTo(x+20,FL+4+Math.sin(x*.05+o)*16,x+40,FL+16+Math.cos(x*.04+o)*10);g.stroke()}g.lineCap='butt'}
function hangWire(){// a loose wire under the top shelf that sparks now and then
  const x=760,y=S1+11;g.strokeStyle='#202020';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+14,y+40,x+4+Math.sin(t*1.5)*4,y+62);g.stroke();
  R(x+2+Math.sin(t*1.5)*4,y+60,5,4,'#b87333');
  if(!reduce&&(t*10|0)%47<2){g.fillStyle='#fff6c0';for(let i=0;i<5;i++)g.fillRect(x+4+Math.sin(t*1.5)*4+(Math.random()-.5)*18,y+64+Math.random()*16,2,2)}}
function crate(x,y){R(x,y-60,120,60,'#4a3a22');g.strokeStyle='#2e2414';g.lineWidth=3;g.strokeRect(x+2,y-58,116,56);g.beginPath();g.moveTo(x,y-60);g.lineTo(x+120,y);g.stroke();txt('LOST+FOUND',x+60,y-26,9,'#d8c79a','center')}
function joystick(x,y){R(x,y-22,110,22,'#1c1a26');R(x+4,y-22,102,4,'#2c2840');R(x+22,y-48,6,28,'#888');g.fillStyle='#ff4f6b';g.beginPath();g.arc(x+25,y-50,9,0,6.283);g.fill();
  for(let i=0;i<3;i++){g.fillStyle=['#3ee8ff','#ffc23e','#46f08f'][i];g.beginPath();g.arc(x+56+i*18,y-12,6,0,6.283);g.fill()}}

function trophies(){const L=ACH(),out=[];let n=0;
  L.forEach((a,i)=>{const [x,y]=SLOT[i]||SLOT[0],got=LCAch.has(a.id),sp=sprite(!got),sz=got?44:36,bx=x-sz/2,by=y-sz;out.push({x:bx,y:by,w:sz,h:sz,a,got});
    if(got){n++;g.globalAlpha=.75+.25*Math.sin(t*2+i);g.drawImage(glowC,x-48,y-sz/2-48+4,96,96);g.globalAlpha=1;if(sp)g.drawImage(sp,bx,by,sz,sz);
      const s=((t*.5+i*.37)%3);if(s<1){g.fillStyle='rgba(255,255,255,.55)';g.save();g.beginPath();g.rect(bx,by,sz,sz);g.clip();g.fillRect(bx-12+s*(sz+24),by,6,sz);g.restore()}
      R(x+sz/2-2,y-10,22,10,'#f4d77a');txt('SOLD',x+sz/2+9,y-2,6,'#3a2408','center')}
    else{g.globalAlpha=.22;if(sp)g.drawImage(sp,bx,by,sz,sz);g.globalAlpha=1;g.fillStyle='rgba(200,200,190,.12)';g.fillRect(bx-4,y-3,sz+8,3);
      R(x-14,y-12,28,10,'#7d7462');txt('???',x,y-4,6,'#1a140c','center')}
    if(hover===i){g.strokeStyle=got?'#ffc23e':'#7d8f86';g.lineWidth=1.5;g.setLineDash([3,3]);g.strokeRect(bx-5,by-5,sz+10,sz+10);g.setLineDash([])}});
  hits=out;return n}
let hits=[];
function draw(){rack();
  box(60,S1,70,46,'PSU');box(132,S1,64,34,'FANS','#5e4b30');box(70,S1-46,56,30,'?','#57452c');
  crt(410,S1);tower(728,S1);floppies(880,S1);
  keyboard(60,S2);board(700,S2);jar(968,S2);router(470,S2-0);
  hangWire();
  cables();crate(40,FL+6);laptop(690,FL+8);joystick(880,FL+6);fan(1000,FL-24,22);
  const n=trophies();
  // dust in the light
  for(const d of dust){d.y-=reduce?0:d.v/20;d.x+=Math.sin(t+d.p)*.2;if(d.y<0){d.y=H;d.x=Math.random()*W}g.fillStyle='rgba(220,240,230,.12)';g.fillRect(d.x,d.y,2,2)}
  // the room is dim at the edges
  const vg=g.createRadialGradient(W/2,H*.4,120,W/2,H*.4,W*.65);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=vg;g.fillRect(0,0,W,H);
  return n}
function updateSub(n){const L=ACH();if(!sub||!L.length)return;sub.textContent=n?`${n} of ${L.length} arcade trophies dug out of the parts bin.`:'Parts the shop never got around to fixing. Win in the arcade and something shiny turns up here.'}
let last=0,shown=-1;
function frame(now){if(!on)return;requestAnimationFrame(frame);if(now-last<50)return;last=now;t=now/1000;const n=draw();if(n!==shown){shown=n;updateSub(n)}}
function start(){if(on)return;on=true;fit();requestAnimationFrame(frame)}
function stop(){on=false}
new IntersectionObserver(es=>{es[0].isIntersecting&&cv.offsetParent!==null?start():stop()}).observe(cv);
addEventListener('resize',()=>{fit();if(!on){t=performance.now()/1000;draw()}});
if(window.LCAch&&LCAch.onUnlock)LCAch.onUnlock(()=>{if(!on){fit();draw()}});
// the home view toggles visibility; restart when it comes back
new MutationObserver(()=>{if(cv.offsetParent!==null){stop();start()}}).observe(document.getElementById('vHome'),{attributes:true,attributeFilter:['hidden']});
function pick(e){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;return hits.findIndex(h=>x>=h.x-6&&x<=h.x+h.w+6&&y>=h.y-6&&y<=h.y+h.h+6)}
cv.addEventListener('pointermove',e=>{const i=pick(e);hover=i;cv.classList.toggle('hot',i>=0);if(i<0){tip.hidden=true;return}
  const h=hits[i],r=cv.getBoundingClientRect(),sr=cv.parentElement.getBoundingClientRect();tip.hidden=false;
  tip.innerHTML=h.got?`<b></b><span></span>`:`<b>??? · not found yet</b><span></span>`;if(h.got)tip.querySelector('b').textContent=h.a.t;tip.querySelector('span').textContent=h.a.d;
  tip.style.left=(r.left-sr.left+(h.x+h.w/2)/W*r.width)+'px';tip.style.top=(r.top-sr.top+(h.y-8)/H*r.height)+'px'});
cv.addEventListener('pointerleave',()=>{hover=-1;tip.hidden=true;cv.classList.remove('hot')});
cv.addEventListener('click',e=>{if(pick(e)>=0)location.href='trophies.html'});
})();
