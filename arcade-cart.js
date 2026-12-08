/* LC Arcade: push a cartridge into an old shop TV before a game starts. window.LCInsert(fromEl, {color,title,art}, done) */
(function(){
'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const css=`#ins{position:fixed;inset:0;z-index:50;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 30%,rgba(190,255,230,.08),transparent 60%),rgba(4,5,6,.9);overflow:hidden}
#ins[hidden]{display:none}
#ins .stage{position:relative;width:min(520px,86vw);aspect-ratio:520/470;transform-origin:50% 52%}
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
function screen(mode,col,k){const w=160,h=120;
  if(mode==='off'){ctx.fillStyle='#0a0d0c';ctx.fillRect(0,0,w,h);return}
  if(mode==='line'){ctx.fillStyle='#0a0d0c';ctx.fillRect(0,0,w,h);const lh=Math.max(1,h*k);ctx.fillStyle='#eafff6';ctx.fillRect(w*(1-Math.min(1,k*4))/2,h/2-lh/2,w*Math.min(1,k*4),lh);return}
  if(mode==='static'){const im=ctx.createImageData(w,h),d=im.data;for(let i=0;i<d.length;i+=4){const v=Math.random()*255|0;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}ctx.putImageData(im,0,0);return}
  if(mode==='boot'){ctx.fillStyle=col;ctx.fillRect(0,0,w,h);ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,0,w,h);ctx.fillStyle='#fff';ctx.font='8px "Press Start 2P",monospace';ctx.textAlign='center';
    ctx.fillText('LOADING',w/2,h/2-4);ctx.fillStyle=col;ctx.fillRect(30,h/2+6,100*k,6);ctx.strokeStyle='#fff';ctx.strokeRect(30,h/2+6,100,6);ctx.textAlign='left'}}
async function run(from,o,done){build();busy=true;let skipped=false,finished=false;
  const finish=()=>{if(finished)return;finished=true;busy=false;skipFn=null;done();root.animate([{opacity:1},{opacity:0}],{duration:skipped?120:260,easing:'ease-out'}).onfinish=()=>{root.hidden=true;root.style.opacity=''}};
  skipFn=()=>{skipped=true;finish()};
  const stage=root.querySelector('.stage'),cart=root.querySelector('.cart'),led=root.querySelector('.led');
  cart.style.setProperty('--c',o.color||'#3ee8ff');cart.querySelector('b').textContent=(o.title||'GAME').toUpperCase();cart.querySelector('.art').style.backgroundImage=o.art?`url(${o.art})`:'none';
  led.classList.remove('on');screen('off');root.hidden=false;[stage,cart,root].forEach(el=>el.getAnimations().forEach(x=>x.cancel()));
  const sr=stage.getBoundingClientRect(),cr=cart.getBoundingClientRect(),fr=from.getBoundingClientRect();
  const tvTop=sr.height*(1-.12-.70);// stage-relative y of the tv's top edge
  const restY=tvTop-cr.height-18,inY=tvTop-cr.height*.18;
  const fx=fr.left+fr.width/2-(cr.left+cr.width/2),fy=fr.top+fr.height/2-(cr.top+cr.height/2);
  root.animate([{opacity:0},{opacity:1}],{duration:180});
  await cart.animate([{transform:`translate(${fx}px,${fy}px) rotate(-14deg) scale(.8)`},{transform:`translate(0,${restY-40}px) rotate(4deg)`,offset:.75},{transform:`translate(0,${restY}px) rotate(0)`}],{duration:620,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'}).finished;if(finished)return;
  await wait(120);if(finished)return;
  await cart.animate([{transform:`translate(0,${restY}px)`},{transform:`translate(0,${inY}px)`}],{duration:240,easing:'cubic-bezier(.6,0,.9,.6)',fill:'forwards'}).finished;if(finished)return;
  snd('clunk');stage.animate([{transform:'translate(0,0)'},{transform:'translate(0,5px)'},{transform:'translate(-2px,-1px)'},{transform:'translate(0,0)'}],{duration:180});
  await wait(220);if(finished)return;led.classList.add('on');
  const t0=performance.now();await new Promise(r=>{(function f(){if(finished)return r();const k=(performance.now()-t0)/260;screen('line',null,Math.min(1,k));k<1?requestAnimationFrame(f):r()})()});if(finished)return;
  snd('static');const t1=performance.now();await new Promise(r=>{(function f(){if(finished)return r();screen('static');performance.now()-t1<380?setTimeout(()=>requestAnimationFrame(f),40):r()})()});if(finished)return;
  const t2=performance.now();await new Promise(r=>{(function f(){if(finished)return r();const k=(performance.now()-t2)/420;screen('boot',o.color||'#3ee8ff',Math.min(1,k));k<1?requestAnimationFrame(f):r()})()});if(finished)return;
  // dive into the screen
  const sc=root.querySelector('.scr').getBoundingClientRect(),cx=sc.left+sc.width/2-(sr.left+sr.width/2),cy=sc.top+sc.height/2-(sr.top+sr.height/2);
  stage.animate([{transform:'none'},{transform:`translate(${-cx*4}px,${-cy*4}px) scale(5)`}],{duration:380,easing:'cubic-bezier(.5,0,.9,.4)',fill:'forwards'});
  await wait(300);finish();}
window.LCInsert=(from,o,done)=>{if(busy)return;if(reduce||!from||!Element.prototype.animate){done();return}run(from,o||{},done).catch(()=>{busy=false;skipFn=null;if(root)root.hidden=true;done()})};
})();
