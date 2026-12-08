/* LC Arcade: push a cartridge into an old shop TV, zoom into the game, and pull it back out after.
   LCInsert(fromEl,{color,title,art,target,screenEl},done) · LCEject(screenEl,{color,title,art,img},done) */
(function(){
'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const css=`#ins{position:fixed;inset:0;z-index:50;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 30%,rgba(190,255,230,.08),transparent 60%),rgba(4,5,6,.9);overflow:hidden}
#ins[hidden]{display:none}
#ins .stage{position:relative;width:min(520px,86vw);aspect-ratio:520/470;transform-origin:50% 52%;will-change:transform}
#ins .tv{position:absolute;left:0;right:0;bottom:12%;height:70%;z-index:2;border-radius:22px 22px 16px 16px;
  background:linear-gradient(180deg,#5a5246,#3f3a32 60%,#2c2924);box-shadow:inset 0 0 0 3px #2a2620,inset 0 8px 0 rgba(255,255,255,.08),0 30px 60px rgba(0,0,0,.7)}
#ins .tv::before{content:"";position:absolute;left:38%;right:38%;top:-10px;height:12px;border-radius:4px 4px 0 0;background:#2a2620;box-shadow:inset 0 3px 0 #111}
#ins .slot{position:absolute;left:34%;right:34%;top:-4px;height:6px;background:#050505;border-radius:2px;z-index:3}
#ins .scr{position:absolute;left:6%;top:9%;width:66%;height:78%;border-radius:18px/24px;background:#0a0d0c;overflow:hidden;box-shadow:inset 0 0 30px #000,0 0 0 6px #1d1b17}
#ins .scr canvas{width:100%;height:100%;display:block;image-rendering:pixelated}
#ins .scr::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.25) 0 1px,transparent 1px 3px),radial-gradient(ellipse,transparent 55%,rgba(0,0,0,.6));pointer-events:none}
#ins .side{position:absolute;right:5%;top:12%;width:18%;bottom:10%;display:flex;flex-direction:column;align-items:center;gap:10%}
#ins .knob{width:56%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#8a8172,#2e2a24 70%);box-shadow:0 3px 0 #1a1814}
#ins .knob::after{content:"";display:block;width:8%;height:40%;margin:6% auto 0;background:#1a1814;border-radius:2px}
#ins .knob.b{transform:rotate(130deg)}
#ins .grill{width:80%;flex:1;background:repeating-linear-gradient(0deg,#1d1b17 0 3px,transparent 3px 7px)}
#ins .led{width:8px;height:8px;border-radius:50%;background:#3a1414;box-shadow:none}
#ins .led.on{background:#46f08f;box-shadow:0 0 8px #46f08f}
#ins .brand{position:absolute;left:6%;bottom:3%;font:400 10px Silkscreen,"Press Start 2P",monospace;letter-spacing:.18em;color:#b8ad96;opacity:.7}
#ins .sticker{position:absolute;left:58%;bottom:2.5%;padding:2px 6px;font:400 8px Silkscreen,monospace;background:#f4d77a;color:#3a2408;transform:rotate(-6deg)}
#ins .ears{position:absolute;left:50%;bottom:82%;width:2px;height:24%;background:#888;transform-origin:bottom;z-index:1}
#ins .ears.l{transform:rotate(-32deg)}#ins .ears.r{transform:rotate(26deg)}
#ins .counter{position:absolute;left:-8%;right:-8%;bottom:0;height:13%;background:linear-gradient(180deg,#3b2c1d,#22190f);border-top:3px solid #5a4430;z-index:2}
#ins .cart{position:absolute;left:50%;top:0;width:34%;aspect-ratio:150/170;margin-left:-17%;z-index:1;border-radius:6px 6px 3px 3px;background:linear-gradient(180deg,#8d8a82,#6e6b64);box-shadow:inset 0 0 0 2px #55524c,0 10px 24px rgba(0,0,0,.5)}
#ins .cart::before{content:"";position:absolute;left:8%;right:8%;top:5%;height:8%;background:repeating-linear-gradient(90deg,#5d5a54 0 4px,transparent 4px 8px)}
#ins .cart .lbl{position:absolute;left:10%;right:10%;top:18%;bottom:24%;border-radius:3px;background:var(--c,#3ee8ff);padding:6%;display:flex;flex-direction:column;gap:6%}
#ins .cart .art{flex:1;background:#000 center/cover no-repeat;border-radius:2px}
#ins .cart b{display:block;font:400 clamp(6px,1.4vw,9px)/1.3 "Press Start 2P",monospace;color:#0a0812;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ins .cart .grip{position:absolute;left:14%;right:14%;bottom:6%;height:10%;background:repeating-linear-gradient(90deg,#55524c 0 3px,transparent 3px 6px)}
#ins .skip{position:absolute;bottom:18px;left:0;right:0;text-align:center;font:500 .7rem "JetBrains Mono",monospace;color:#5f6f68}`;
let root,cvs,ctx,busy=false,skipFn=null;
function build(){if(root)return;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
  root=document.createElement('div');root.id='ins';root.hidden=true;root.setAttribute('aria-hidden','true');
  root.innerHTML=`<div class="stage"><i class="ears l"></i><i class="ears r"></i><div class="cart"><div class="lbl"><div class="art"></div><b></b></div><span class="grip"></span></div>
    <div class="tv"><span class="slot"></span><div class="scr"><canvas width="160" height="120"></canvas></div><div class="side"><span class="knob"></span><span class="knob b"></span><span class="grill"></span><span class="led"></span></div>
    <span class="brand">LC·VISION</span><span class="sticker">AS IS · $5</span></div><div class="counter"></div></div><div class="skip">click or press any key to skip</div>`;
  document.body.appendChild(root);cvs=root.querySelector('canvas');ctx=cvs.getContext('2d');
  root.addEventListener('pointerdown',()=>skipFn&&skipFn());addEventListener('keydown',e=>{if(busy&&skipFn){e.preventDefault();e.stopImmediatePropagation();skipFn()}},true)}
let AC=null;function snd(kind){try{if(localStorage.getItem('lc-mute')==='1')return;AC=AC||new (window.AudioContext||window.webkitAudioContext)();const n=AC.currentTime;
  if(kind==='clunk'){const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.setValueAtTime(140,n);o.frequency.exponentialRampToValueAtTime(50,n+.12);g.gain.setValueAtTime(.08,n);g.gain.exponentialRampToValueAtTime(.0001,n+.16);o.connect(g);g.connect(AC.destination);o.start(n);o.stop(n+.2)}
  else{const len=AC.sampleRate*.5,b=AC.createBuffer(1,len,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=.035;s.connect(g);g.connect(AC.destination);s.start(n)}}catch(e){}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const tween=(ms,f)=>new Promise(r=>{const t0=performance.now();(function k(){if(!busy)return r();const p=Math.min(1,(performance.now()-t0)/ms);f(p);p<1?requestAnimationFrame(k):r()})()});
function screen(mode,col,k,img){const w=160,h=120;
  if(mode==='off'){ctx.fillStyle='#0a0d0c';ctx.fillRect(0,0,w,h);return}
  if(mode==='line'){ctx.fillStyle='#0a0d0c';ctx.fillRect(0,0,w,h);const lh=Math.max(1,h*k);ctx.fillStyle='#eafff6';ctx.fillRect(w*(1-Math.min(1,k*4))/2,h/2-lh/2,w*Math.min(1,k*4),lh);return}
  if(mode==='static'){const im=ctx.createImageData(w,h),d=im.data;for(let i=0;i<d.length;i+=4){const v=Math.random()*255|0;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}ctx.putImageData(im,0,0);return}
  if(mode==='img'){ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);if(img)try{ctx.drawImage(img,0,0,w,h)}catch(e){}return}
  if(mode==='boot'){ctx.fillStyle=col;ctx.fillRect(0,0,w,h);ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,0,w,h);ctx.fillStyle='#fff';ctx.font='8px "Press Start 2P",monospace';ctx.textAlign='center';
    ctx.fillText('LOADING',w/2,h/2-4);ctx.fillStyle=col;ctx.fillRect(30,h/2+6,100*k,6);ctx.strokeStyle='#fff';ctx.strokeRect(30,h/2+6,100,6);ctx.textAlign='left'}}
let P=null;// layout measured with the stage at rest
function prep(o){const stage=root.querySelector('.stage'),cart=root.querySelector('.cart'),led=root.querySelector('.led');
  cart.style.setProperty('--c',o.color||'#3ee8ff');cart.querySelector('b').textContent=(o.title||'GAME').toUpperCase();cart.querySelector('.art').style.backgroundImage=o.art?`url(${o.art})`:'none';
  [stage,cart,root].forEach(el=>el.getAnimations().forEach(x=>x.cancel()));root.style.opacity='';root.hidden=false;
  const sr=stage.getBoundingClientRect(),cr=cart.getBoundingClientRect(),sc=root.querySelector('.scr').getBoundingClientRect(),tvTop=sr.height*(1-.12-.70);
  P={stage,cart,led,sr,cr,sc,restY:tvTop-cr.height-18,inY:tvTop-cr.height*.18};return P}
// transform that lays the tv screen exactly over a page rect
function match(r){const s=r.width/P.sc.width,sy=r.height/P.sc.height,ox=P.sr.left+P.sr.width/2,oy=P.sr.top+P.sr.height*.52;
  const tx=r.left-ox-s*(P.sc.left-ox),ty=r.top-oy-sy*(P.sc.top-oy);return `translate(${tx}px,${ty}px) scale(${s},${sy})`}
async function run(from,o,done){build();busy=true;let finished=false;
  const finish=fade=>{if(finished)return;finished=true;busy=false;skipFn=null;root.animate([{opacity:1},{opacity:0}],{duration:fade,easing:'ease-out',fill:'forwards'}).onfinish=()=>{root.hidden=true}};
  skipFn=()=>{done();finish(120)};
  const {stage,cart,led}=prep(o),fr=from.getBoundingClientRect();led.classList.remove('on');screen('off');
  const fx=fr.left+fr.width/2-(P.cr.left+P.cr.width/2),fy=fr.top+fr.height/2-(P.cr.top+P.cr.height/2);
  root.animate([{opacity:0},{opacity:1}],{duration:180});
  await cart.animate([{transform:`translate(${fx}px,${fy}px) rotate(-14deg) scale(.8)`},{transform:`translate(0,${P.restY-40}px) rotate(4deg)`,offset:.75},{transform:`translate(0,${P.restY}px) rotate(0)`}],{duration:620,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'}).finished;if(finished)return;
  await wait(120);if(finished)return;
  await cart.animate([{transform:`translate(0,${P.restY}px)`},{transform:`translate(0,${P.inY}px)`}],{duration:240,easing:'cubic-bezier(.6,0,.9,.6)',fill:'forwards'}).finished;if(finished)return;
  snd('clunk');stage.animate([{transform:'translate(0,0)'},{transform:'translate(0,5px)'},{transform:'translate(-2px,-1px)'},{transform:'translate(0,0)'}],{duration:180});
  await wait(220);if(finished)return;led.classList.add('on');
  await tween(260,k=>screen('line',null,k));if(finished)return;
  snd('static');await tween(380,()=>screen('static'));if(finished)return;
  await tween(420,k=>screen('boot',o.color||'#3ee8ff',k));if(finished)return;
  if(!o.target){// leaving the page: just dive in
    stage.animate([{transform:'none'},{transform:`${match({left:P.sc.left-P.sc.width*2,top:P.sc.top-P.sc.height*2,width:P.sc.width*5,height:P.sc.height*5})}`}],{duration:380,easing:'cubic-bezier(.5,0,.9,.4)',fill:'forwards'});
    await wait(300);done();return}
  // start the game underneath, then zoom until the tv screen is exactly the game screen
  done();await wait(30);const tg=o.target();const r=tg&&tg.getBoundingClientRect();if(!r||!r.width){finish(200);return}
  let img=null;try{img=o.screenEl&&o.screenEl()}catch(e){}screen('img',null,1,img);
  await stage.animate([{transform:'none'},{transform:match(r)}],{duration:560,easing:'cubic-bezier(.6,0,.25,1)',fill:'forwards'}).finished;
  root.style.background='transparent';finish(220);setTimeout(()=>{root.style.background=''},260)}
async function eject(target,o,done){build();if(busy)return;busy=true;let finished=false;
  const finish=()=>{if(finished)return;finished=true;busy=false;skipFn=null;done();root.animate([{opacity:1},{opacity:0}],{duration:220,easing:'ease-out',fill:'forwards'}).onfinish=()=>{root.hidden=true}};
  skipFn=finish;
  const {stage,cart,led}=prep(o),r=target.getBoundingClientRect();led.classList.add('on');screen('img',null,1,o.img);
  cart.style.transform=`translate(0,${P.inY}px)`;cart.animate([{transform:`translate(0,${P.inY}px)`}],{duration:1,fill:'forwards'});
  stage.animate([{transform:match(r)}],{duration:1,fill:'forwards'});root.animate([{opacity:0},{opacity:1}],{duration:160,fill:'forwards'});
  await wait(160);if(finished)return;
  // pull back out of the game to the tv on the counter
  await stage.animate([{transform:match(r)},{transform:'none'}],{duration:620,easing:'cubic-bezier(.6,0,.25,1)',fill:'forwards'}).finished;if(finished)return;
  snd('clunk');await tween(220,k=>screen('line',null,1-k));screen('off');led.classList.remove('on');if(finished)return;
  await wait(160);if(finished)return;
  // pop the cartridge and lift it out
  await cart.animate([{transform:`translate(0,${P.inY}px)`},{transform:`translate(0,${P.restY}px) rotate(-2deg)`}],{duration:260,easing:'cubic-bezier(.2,.9,.3,1.2)',fill:'forwards'}).finished;if(finished)return;
  await wait(140);if(finished)return;
  await cart.animate([{transform:`translate(0,${P.restY}px) rotate(-2deg)`},{transform:`translate(${-innerWidth*.6}px,${P.restY-innerHeight*.5}px) rotate(-30deg) scale(.7)`}],{duration:460,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'}).finished;
  finish()}
window.LCInsert=(from,o,done)=>{if(busy)return;if(reduce||!from||!Element.prototype.animate){done();return}let called=false;const d=()=>{if(!called){called=true;done()}};run(from,o||{},d).catch(()=>{busy=false;skipFn=null;if(root)root.hidden=true;d()})};
window.LCEject=(target,o,done)=>{if(busy)return;if(reduce||!target||!Element.prototype.animate){done();return}let called=false;const d=()=>{if(!called){called=true;done()}};eject(target,o||{},d).catch(()=>{busy=false;skipFn=null;if(root)root.hidden=true;d()})};
})();
