/* Off the Clock: basketball and the aim trainer, as a pop-up on the 3D board. window.LCPlay.open('hoops'|'aim') */
(function(){
'use strict';
const $=q=>document.querySelector(q);
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const col={bg:'#0c0e19',panel:'#121528',fg:'#e8e7f2',muted:'#9091ad',line:'#252943',m1:'#5b8cff',m2:'#d77bff',poly:'#ff6b6f',diff:'#3fdc9c',via:'#ffcf4d',ball:'#f08a3c'};
const SEG={a:[10,4,40,9],b:[49,10,9,38],c:[49,52,9,38],d:[10,87,40,9],e:[2,52,9,38],f:[2,10,9,38],g:[10,45.5,40,9]};
const DIG=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgedc','abc','abcdefg','abcdfg'];
const ON=[];
const css=`#play{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:16px;background:rgba(5,6,12,.78);backdrop-filter:blur(4px);
  --bg:${col.bg};--panel:${col.panel};--fg:${col.fg};--muted:${col.muted};--line:${col.line};--m1:${col.m1};--m2:${col.m2};--poly:${col.poly};--diff:${col.diff};--via:${col.via};--ball:${col.ball};color:var(--fg);font-family:Figtree,system-ui,sans-serif}
#play[hidden]{display:none}
#play .pl-box{width:min(1180px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--bg);border:1.5px solid var(--line);padding:18px}
#play .pl-head{display:flex;align-items:baseline;gap:14px;margin-bottom:6px}
#play .pl-head h2{font:800 1.3rem Unbounded,'Arial Black',sans-serif;margin:0}
#play .pl-head .sp{flex:1}
#play .pl-x{all:unset;cursor:pointer;font:500 .78rem 'JetBrains Mono',monospace;color:var(--muted);border:1px solid var(--line);padding:5px 10px}
#play .pl-x:hover{color:var(--fg);border-color:var(--fg)}
#play .play-intro{color:var(--muted);margin:0 0 14px}
#play .games{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
#play .game{border:1.5px solid var(--c);background:var(--panel);min-width:0;display:flex;flex-direction:column}
#play .game.focus{box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 40%,transparent)}
#play .game-top{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--line)}
#play .game-top h3{font:700 1.05rem Unbounded,sans-serif;margin:0}
#play .game-top .mono{font:500 .75rem 'JetBrains Mono',monospace;color:var(--c);text-transform:uppercase}
#play .stage{position:relative;aspect-ratio:16/10;background:var(--bg);overflow:hidden;touch-action:none}
#play .stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#play .ovl{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:16px;background:rgba(12,14,25,.72);backdrop-filter:blur(2px)}
#play .ovl[hidden]{display:none}
#play .ovl .res{font:500 .82rem/1.7 'JetBrains Mono',monospace;margin-bottom:14px}
#play .ovl .res b{font:800 1.6rem/1.3 Unbounded,sans-serif;display:block;color:var(--c)}
#play .game-cap{padding:12px 16px 16px;color:var(--muted);font-size:.92rem;margin:0}
#play .lvls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:min(360px,100%);margin:0 auto}
#play .lvl{all:unset;cursor:pointer;box-sizing:border-box;padding:10px 12px;border:1.5px solid var(--c);background:var(--panel);text-align:left;transition:background .15s,transform .15s}
#play .lvl:hover{background:color-mix(in srgb,var(--c) 18%,var(--panel));transform:translateY(-2px)}
#play .lvl:focus-visible{outline:2px solid var(--fg);outline-offset:2px}
#play .lvl b{display:block;font:700 .82rem Unbounded,sans-serif}
#play .lvl span{display:block;font:500 .68rem 'JetBrains Mono',monospace;color:var(--muted);letter-spacing:.04em;margin-top:3px;text-transform:uppercase}
#play .lvl:nth-child(1){--c:var(--diff)}#play .lvl:nth-child(2){--c:var(--m1)}#play .lvl:nth-child(3){--c:var(--m2)}#play .lvl:nth-child(4){--c:var(--poly)}
@media (max-width:820px){#play .games{grid-template-columns:1fr}#play .ovl .res{font-size:.72rem;margin-bottom:8px}#play .lvl{padding:7px 9px}#play .lvl span{display:none}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const root=document.createElement('div');root.id='play';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Off the Clock games');
root.innerHTML=`<div class="pl-box">
  <div class="pl-head"><h2>Off the Clock</h2><span class="sp"></span><button class="pl-x" type="button" id="playX">esc ✕</button></div>
  <p class="play-intro">Outside the lab I’m usually on a basketball court or playing Valorant. Take a shot or test your aim.</p>
  <div class="games">
    <div class="game" id="hoops" style="--c:var(--ball)">
      <div class="game-top"><h3>Basketball</h3><span class="mono" id="hoopsStat">0 / 0</span></div>
      <div class="stage"><canvas aria-label="Basketball shooting game. Drag back from the ball and release to shoot."></canvas></div>
      <p class="game-cap">Drag back from the ball and release to shoot. The scoreboard is a 7-segment display, naturally.</p>
    </div>
    <div class="game" id="aim" style="--c:var(--poly)">
      <div class="game-top"><h3>Aim Trainer</h3><span class="mono" id="aimStat">PCB · best —</span></div>
      <div class="stage"><canvas aria-label="Aim trainer. Click the solder pads as fast as you can."></canvas>
        <div class="ovl" id="aimOvl"><div><div class="res" id="aimRes">Pick a level. Hit every solder pad before it fades.</div><div class="lvls" id="aimLvls"></div></div></div>
      </div>
      <p class="game-cap">Valorant is my FPS of choice. Here the targets are solder pads.</p>
    </div>
  </div>
</div>`;
document.body.appendChild(root);
/* ---------- shared canvas helper ---------- */
function fitCanvas(cv,LW,LH){const dpr=Math.min(devicePixelRatio||1,2),r=cv.getBoundingClientRect();cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);
  const c=cv.getContext('2d');c.setTransform(cv.width/LW,0,0,cv.height/LH,0,0);return c}
function toLogical(cv,e,LW,LH){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*LW,(e.clientY-r.top)/r.height*LH]}
function seg7(c,d,x,y,s,on,off){// draw digit d at x,y with scale s (60x100 units)
  for(const k in SEG){const r=SEG[k];c.fillStyle=DIG[d].includes(k)?on:off;const X=x+(r[0]+8)*s-(r[1]*.12)*s,Y=y+r[1]*s;
    c.beginPath();c.roundRect?c.roundRect(X,Y,r[2]*s,r[3]*s,2*s):c.rect(X,Y,r[2]*s,r[3]*s);c.fill()}}

/* ---------- basketball ---------- */
(function(){
  const box=$('#hoops'),cv=box.querySelector('canvas'),stat=$('#hoopsStat'),LW=800,LH=500;
  let c=fitCanvas(cv,LW,LH);
  const R=17,G=.42,RIM={y:205,x1:572,x2:652},BB={x:664,y0:110,y1:240},FLOOR=470;
  let ball,drag=null,made=0,att=0,msg='',msgT=0,netWob=0,active=false,best=+(store.get('lc-hoops-streak')||0),streak=0;
  function reset(){ball={x:90+Math.random()*230,y:FLOOR-R-40,vx:0,vy:0,live:false,scored:false,touched:false,rest:0,rot:0}}
  reset();
  function hitPoint(px,py,pr){const dx=ball.x-px,dy=ball.y-py,d=Math.hypot(dx,dy);if(d<R+pr&&d>0){const nx=dx/d,ny=dy/d,vn=ball.vx*nx+ball.vy*ny;
    ball.x=px+nx*(R+pr);ball.y=py+ny*(R+pr);if(vn<0){ball.vx-=1.55*vn*nx;ball.vy-=1.55*vn*ny;ball.vx*=.92;ball.vy*=.92}ball.touched=true}}
  function step(){
    if(!ball.live)return;
    const py=ball.y;ball.vy+=G;ball.x+=ball.vx;ball.y+=ball.vy;ball.rot+=ball.vx*.03;
    hitPoint(RIM.x1,RIM.y,4);hitPoint(RIM.x2,RIM.y,4);
    if(ball.x+R>BB.x&&ball.x-R<BB.x+8&&ball.y>BB.y0&&ball.y<BB.y1&&ball.vx>0){ball.x=BB.x-R;ball.vx*=-.6;ball.touched=true}
    if(!ball.scored&&py<RIM.y&&ball.y>=RIM.y&&ball.vy>0&&ball.x>RIM.x1+3&&ball.x<RIM.x2-3){ball.scored=true;made++;streak++;netWob=1;
      msg=ball.touched?'Bucket!':'Swish!';msgT=70;if(streak>best){best=streak;store.set('lc-hoops-streak',best)}}
    if(ball.y+R>FLOOR){ball.y=FLOOR-R;ball.vy*=-.55;ball.vx*=.8;if(Math.abs(ball.vy)<1.2)ball.rest++}
    if(ball.x<R){ball.x=R;ball.vx*=-.6}
    if(ball.x>LW+60||ball.rest>40||ball.y>LH+80){if(!ball.scored){streak=0;if(msgT<=0){msg='Miss';msgT=40}}reset()}
    stat.textContent=`${made} / ${att} · streak ${streak} · best ${best}`;
  }
  function drawBall(x,y,rot){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=col.ball;c.beginPath();c.arc(0,0,R,0,6.283);c.fill();
    c.strokeStyle='rgba(20,10,5,.75)';c.lineWidth=1.6;c.beginPath();c.moveTo(-R,0);c.lineTo(R,0);c.moveTo(0,-R);c.lineTo(0,R);c.stroke();
    c.beginPath();c.arc(-R*1.15,0,R*.85,-.9,.9);c.stroke();c.beginPath();c.arc(R*1.15,0,R*.85,Math.PI-.9,Math.PI+.9);c.stroke();c.restore()}
  function draw(){
    c.clearRect(0,0,LW,LH);
    // court lines
    c.strokeStyle=col.line;c.lineWidth=2;c.beginPath();c.moveTo(0,FLOOR);c.lineTo(LW,FLOOR);c.stroke();
    c.setLineDash([6,8]);c.beginPath();c.arc(RIM.x1+40,FLOOR,330,Math.PI,Math.PI*1.5);c.stroke();c.setLineDash([]);
    // pole + backboard
    c.fillStyle=col.muted;c.fillRect(BB.x+8,BB.y0+40,8,FLOOR-BB.y0-40);c.fillRect(BB.x,BB.y0,8,BB.y1-BB.y0);
    // scoreboard (7-seg)
    c.fillStyle=col.panel;c.strokeStyle=col.line;c.lineWidth=2;c.fillRect(600,26,190,70);c.strokeRect(600,26,190,70);
    const on=col.poly,off='rgba(128,128,150,.13)',s=.5,m=Math.min(made,99),a=Math.min(att,99);
    seg7(c,Math.floor(m/10),608,34,s,on,off);seg7(c,m%10,638,34,s,on,off);
    c.fillStyle=col.muted;c.font='700 18px JetBrains Mono, monospace';c.fillText('/',674,70);
    seg7(c,Math.floor(a/10),692,34,s,col.diff,off);seg7(c,a%10,722,34,s,col.diff,off);
    c.font='500 10px JetBrains Mono, monospace';c.fillStyle=col.muted;c.fillText('MADE   ATT',640,108);
    // net
    netWob*=.93;c.strokeStyle=col.muted;c.lineWidth=1.3;
    for(let i=0;i<=5;i++){const x=RIM.x1+(RIM.x2-RIM.x1)*i/5,bx=RIM.x1+14+(RIM.x2-RIM.x1-28)*i/5+Math.sin(i+performance.now()/60)*netWob*5;
      c.beginPath();c.moveTo(x,RIM.y);c.lineTo(bx,RIM.y+48+netWob*10);c.stroke()}
    c.beginPath();c.moveTo(RIM.x1+7,RIM.y+22);c.lineTo(RIM.x2-7,RIM.y+22);c.moveTo(RIM.x1+13,RIM.y+44);c.lineTo(RIM.x2-13,RIM.y+44);c.stroke();
    // aim preview
    if(drag){const v=vel();let x=ball.x,y=ball.y,vx=v[0],vy=v[1];c.fillStyle=col.fg;
      for(let i=0;i<34;i++){vy+=G;x+=vx;y+=vy;if(i%3===0){c.globalAlpha=Math.max(0,1-i/34);c.beginPath();c.arc(x,y,2.4,0,6.283);c.fill()}}c.globalAlpha=1;
      c.strokeStyle=col.ball;c.lineWidth=2;c.setLineDash([4,5]);c.beginPath();c.moveTo(ball.x,ball.y);c.lineTo(drag.x,drag.y);c.stroke();c.setLineDash([])}
    drawBall(ball.x,ball.y,ball.rot);
    // rim (drawn over ball when ball is behind/inside)
    c.strokeStyle=col.poly;c.lineWidth=5;c.beginPath();c.moveTo(RIM.x1,RIM.y);c.lineTo(RIM.x2+10,RIM.y);c.stroke();
    if(!ball.live&&!drag&&att===0){c.fillStyle=col.muted;c.font='600 15px Figtree, sans-serif';c.fillText('Drag back from the ball and release',ball.x-40,ball.y-44)}
    if(msgT>0){msgT--;c.globalAlpha=Math.min(1,msgT/20);c.fillStyle=msg==='Miss'?col.muted:col.ball;c.font='800 42px Unbounded, Arial Black, sans-serif';
      c.fillText(msg,250,160);c.globalAlpha=1}
  }
  function vel(){let dx=ball.x-drag.x,dy=ball.y-drag.y;const L=Math.hypot(dx,dy),mx=190;if(L>mx){dx*=mx/L;dy*=mx/L}return[dx*.115,dy*.115]}
  cv.addEventListener('pointerdown',e=>{const[x,y]=toLogical(cv,e,LW,LH);if(ball.live)return;if(Math.hypot(x-ball.x,y-ball.y)<80){drag={x,y};cv.setPointerCapture(e.pointerId);e.preventDefault()}});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const[x,y]=toLogical(cv,e,LW,LH);drag.x=x;drag.y=y});
  cv.addEventListener('pointerup',()=>{if(!drag)return;const v=vel();drag=null;if(Math.hypot(v[0],v[1])<2)return;ball.vx=v[0];ball.vy=v[1];ball.live=true;att++});
  function loop(){if(!active)return;step();draw();requestAnimationFrame(loop)}
  ON.push(on=>{const was=active;active=on;if(active){c=fitCanvas(cv,LW,LH);if(!was)requestAnimationFrame(loop)}});
  window.addEventListener('resize',()=>{if(active){c=fitCanvas(cv,LW,LH);draw()}});
    stat.textContent=`0 / 0 · best streak ${best}`;
})();

/* ---------- aim trainer (4 levels) ---------- */
(function(){
  const box=$('#aim'),cv=box.querySelector('canvas'),ovl=$('#aimOvl'),res=$('#aimRes'),stat=$('#aimStat'),lvlBox=$('#aimLvls'),LW=800,LH=500;
  const LV=[{name:'Breadboard',tag:'easy',n:15,life:1900,r:38,move:0},
            {name:'PCB',tag:'medium',n:20,life:1300,r:30,move:0},
            {name:'Silicon',tag:'hard',n:25,life:950,r:22,move:1.2},
            {name:'Nanometer',tag:'insane',n:30,life:720,r:15,move:2.6}];
  let L=LV[1],li=1,c=fitCanvas(cv,LW,LH),tg=null,times=[],hits=0,shots=0,count=0,run=false,mx=-99,my=-99,sparks=[],active=false,combo=0,maxCombo=0;
  const bestOf=i=>+(store.get('lc-aim-best-'+i)||0);
  function showStat(){const b=bestOf(li);stat.textContent=`${L.name} · best ${b?b+' ms':'—'}`}
  lvlBox.innerHTML=LV.map((l,i)=>`<button type="button" class="lvl" data-l="${i}"><b>${l.name}</b><span>${l.tag} · ${l.n} pads</span></button>`).join('');
  showStat();
  function spawn(){if(count>=L.n){end();return}count++;const a=Math.random()*6.283;
    tg={x:70+Math.random()*(LW-140),y:70+Math.random()*(LH-140),t:performance.now(),vx:Math.cos(a)*L.move,vy:Math.sin(a)*L.move}}
  function end(){run=false;tg=null;const avg=times.length?Math.round(times.reduce((a,b)=>a+b,0)/times.length):0,acc=shots?Math.round(hits/shots*100):0;
    let rec='';const b=bestOf(li);
    if(avg&&hits>=L.n/2&&(!b||avg<b)){store.set('lc-aim-best-'+li,avg);rec=' · new best'}
    showStat();
    res.innerHTML=`<b>${avg?avg+' ms':'—'}</b>${L.name}: ${hits}/${L.n} pads · ${acc}% accuracy · best combo ${maxCombo}${rec}<br>Pick a level to play again.`;
    ovl.hidden=false;const btn=lvlBox.querySelector(`[data-l="${li}"]`);btn&&btn.focus({preventScroll:true})}
  lvlBox.addEventListener('click',e=>{const b=e.target.closest('.lvl');if(!b)return;li=+b.dataset.l;L=LV[li];showStat();
    times=[];hits=0;shots=0;count=0;combo=0;maxCombo=0;run=true;ovl.hidden=true;setTimeout(spawn,400)});
  function r(now){if(!tg)return 0;const a=(now-tg.t)/L.life;return a>=1?0:L.r*(a<.15?a/.15:1-(a-.15)*.55)}
  cv.addEventListener('pointermove',e=>{[mx,my]=toLogical(cv,e,LW,LH)});
  cv.addEventListener('pointerleave',()=>{mx=my=-99});
  cv.addEventListener('pointerdown',e=>{[mx,my]=toLogical(cv,e,LW,LH);if(!run||!tg)return;shots++;const now=performance.now(),rr=r(now);
    if(Math.hypot(mx-tg.x,my-tg.y)<=Math.max(rr,L.r*.45)+4){hits++;combo++;maxCombo=Math.max(maxCombo,combo);times.push(Math.round(now-tg.t));
      for(let i=0;i<14;i++){const a=Math.random()*6.283,s=2+Math.random()*4;sparks.push({x:tg.x,y:tg.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1})}
      tg=null;setTimeout(spawn,160+Math.random()*300)}else combo=0});
  function draw(now){
    c.clearRect(0,0,LW,LH);
    c.strokeStyle=col.line;c.lineWidth=1;for(let x=0;x<=LW;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,LH);c.stroke()}for(let y=0;y<=LH;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(LW,y);c.stroke()}
    if(tg){if(tg.vx||tg.vy){tg.x+=tg.vx;tg.y+=tg.vy;if(tg.x<50||tg.x>LW-50)tg.vx*=-1;if(tg.y<50||tg.y>LH-50)tg.vy*=-1}
      const rr=r(now);if(rr<=0&&now-tg.t>L.life){tg=null;combo=0;setTimeout(spawn,120)}else{
      c.fillStyle=col.via;c.beginPath();c.arc(tg.x,tg.y,rr,0,6.283);c.fill();
      c.fillStyle=col.bg;c.beginPath();c.arc(tg.x,tg.y,rr*.38,0,6.283);c.fill();
      c.strokeStyle=col.poly;c.lineWidth=2;c.beginPath();c.arc(tg.x,tg.y,rr+6,-Math.PI/2,-Math.PI/2+6.283*(1-(now-tg.t)/L.life));c.stroke()}}
    for(const s of sparks){s.x+=s.vx;s.y+=s.vy;s.vx*=.9;s.vy*=.9;s.l-=.04;c.globalAlpha=Math.max(0,s.l);c.fillStyle=col.via;c.fillRect(s.x-2,s.y-2,4,4)}
    c.globalAlpha=1;sparks=sparks.filter(s=>s.l>0);
    if(run){c.fillStyle=col.muted;c.font='500 14px JetBrains Mono, monospace';
      c.fillText(`${L.name.toUpperCase()}   PAD ${String(count).padStart(2,'0')}/${L.n}   HITS ${hits}`,16,26);
      if(combo>=3){c.fillStyle=col.diff;c.fillText(`COMBO x${combo}`,LW-120,26)}}
    if(mx>0){c.strokeStyle=col.diff;c.lineWidth=2;const g=5,l=9;
      c.beginPath();c.moveTo(mx-g-l,my);c.lineTo(mx-g,my);c.moveTo(mx+g,my);c.lineTo(mx+g+l,my);c.moveTo(mx,my-g-l);c.lineTo(mx,my-g);c.moveTo(mx,my+g);c.lineTo(mx,my+g+l);c.stroke();
      c.fillStyle=col.diff;c.fillRect(mx-1.5,my-1.5,3,3)}
  }
  function loop(now){if(!active)return;draw(now);requestAnimationFrame(loop)}
  ON.push(on=>{const was=active;active=on;if(active){c=fitCanvas(cv,LW,LH);if(!was)requestAnimationFrame(loop)}});
  window.addEventListener('resize',()=>{if(active)c=fitCanvas(cv,LW,LH)});
})();


let isOpen=false;
function open(which){if(isOpen)return;isOpen=true;root.hidden=false;document.querySelectorAll('#play .game').forEach(g=>g.classList.toggle('focus',g.id===which));
  requestAnimationFrame(()=>{ON.forEach(f=>f(true));if(which==='aim'){const b=$('#aimLvls .lvl');b&&b.focus({preventScroll:true})}else $('#playX').focus({preventScroll:true})})}
function close(){if(!isOpen)return;isOpen=false;root.hidden=true;ON.forEach(f=>f(false))}
$('#playX').addEventListener('click',close);
root.addEventListener('pointerdown',e=>{if(e.target===root)close()});
addEventListener('keydown',e=>{if(isOpen&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}},true);
window.LCPlay={open,close,isOpen:()=>isOpen};
})();
