/* LC Arcade back room: junk stuffed onto a sagging rack from the shop that closed. Trophies won in the arcade get tucked in among it. */
(function(){
'use strict';
const cv=document.getElementById('storeCv');if(!cv)return;
const tip=document.getElementById('storeTip'),sub=document.getElementById('storeSub');
const W=1100,H=360,S1=122,S2=232,FL=330;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const IDS=['arcade','connect4','td10','tdwin','lp_weaver','lp_ripper','lp_leak','lp_sector','lp_fiend','lp_runaway','lp_surge','lp_pixel','lp_rootkit'];
// each trophy rests on something: [center x, y of the surface under it]
const SLOT=[[173,S1],[352,S1],[426,S1-30],[598,S1-56],[728,S1-46],[878,S1-48],[110,S2-36],[346,S2],[625,S2],[728,S2-34],[1024,S2-70],[315,FL],[560,FL-62]];
const ACH=()=>window.LCAch?IDS.map(id=>LCAch.LIST.find(a=>a.id===id)).filter(Boolean):[];
let g=cv.getContext('2d'),t=0,on=false,hover=-1,spr={},bg=null,hits=[];
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;// fixed seed: the mess looks the same every visit

/* ---------- static layer: gradients, grain and soft contact shadows instead of outlines ---------- */
function shade(c,x,y,w,h,top,bot){const gr=c.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,top);gr.addColorStop(1,bot);c.fillStyle=gr;c.fillRect(x,y,w,h)}
function hl(c,x,y,w,a){c.fillStyle=`rgba(255,255,255,${a||.12})`;c.fillRect(x,y,w,1)}
function contact(c,x,y,w){c.save();c.translate(x+w/2,y);c.scale(1,.1);const gr=c.createRadialGradient(0,0,0,0,0,w*.62);gr.addColorStop(0,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(-w*.7,-w*.62,w*1.4,w*1.24);c.restore()}
function grain(c,x,y,w,h,a){const n=w*h/30|0;for(let i=0;i<n;i++){c.fillStyle=rnd()<.5?`rgba(0,0,0,${a})`:`rgba(255,255,255,${a*.6})`;c.fillRect(x+rnd()*w,y+rnd()*h,1,1)}}
function marker(c,s,x,y,sz,rot){c.save();c.translate(x,y);c.rotate(rot||0);c.font=`700 ${sz}px Figtree, sans-serif`;c.fillStyle='rgba(25,18,10,.72)';c.textAlign='center';c.fillText(s,0,0);c.restore()}
function cardboard(c,x,y,w,h,o){o=o||{};contact(c,x,y+h,w);shade(c,x,y,w,h,o.top||'#a1825a','#6f5536');grain(c,x,y,w,h,.06);
  c.fillStyle='rgba(0,0,0,.16)';c.fillRect(x+w-6,y,6,h);hl(c,x,y,w,.18);
  if(o.tape!==false){c.fillStyle='rgba(215,200,150,.32)';c.fillRect(x+w/2-5,y,10,Math.min(h,22))}
  if(o.open){c.fillStyle='#1a140c';c.fillRect(x+3,y,w-6,4);c.fillStyle='#7d623f';c.beginPath();c.moveTo(x,y);c.lineTo(x-9,y-11);c.lineTo(x+w*.38,y-9);c.lineTo(x+w*.42,y);c.fill();
    c.fillStyle='#8c6f48';c.beginPath();c.moveTo(x+w,y);c.lineTo(x+w+7,y-13);c.lineTo(x+w*.6,y-11);c.lineTo(x+w*.56,y);c.fill()}
  if(o.lbl)marker(c,o.lbl,x+w/2,y+h*.62,o.sz||11,o.rot||-.04)}
function plastic(c,x,y,w,h,col,dark){contact(c,x,y+h,w);shade(c,x,y,w,h,col,dark);hl(c,x,y,w,.14);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x,y+h-2,w,2);grain(c,x,y,w,h,.04)}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)}

function wall(c){shade(c,0,0,W,H,'#151a18','#0b0d0d');grain(c,0,0,W,FL,.05);
  for(let i=0;i<8;i++){c.fillStyle='rgba(40,30,20,.08)';c.beginPath();c.ellipse(rnd()*W,rnd()*FL*.7,30+rnd()*60,8+rnd()*30,0,0,6.283);c.fill()}
  c.fillStyle='rgba(30,22,14,.12)';c.fillRect(300,0,3,FL);c.fillRect(780,0,2,FL);
  shade(c,0,FL,W,H-FL,'#1d1a16','#0c0b09');grain(c,0,FL,W,H-FL,.07);c.fillStyle='rgba(0,0,0,.5)';c.fillRect(0,FL,W,2)}
function rack(c){const P=[24,548,1072];
  for(const x of P){shade(c,x,8,10,FL-8,'#4a4f4d','#2d312f');c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x+7,8,3,FL-8);for(let y=16;y<FL;y+=12){c.fillStyle='rgba(0,0,0,.5)';c.fillRect(x+3,y,3,4)}}
  c.fillStyle='rgba(110,55,25,.35)';c.fillRect(548,40,10,34);c.fillRect(24,200,10,22);c.fillRect(1072,140,10,40);
  for(const y of [S1,S2]){for(let k=0;k<2;k++){const x0=P[k]+10,x1=P[k+1];c.beginPath();c.moveTo(x0,y);c.quadraticCurveTo((x0+x1)/2,y+3,x1,y);c.lineTo(x1,y+9);c.quadraticCurveTo((x0+x1)/2,y+12,x0,y+9);c.closePath();
      const gr=c.createLinearGradient(0,y,0,y+10);gr.addColorStop(0,'#5d625f');gr.addColorStop(.2,'#454a47');gr.addColorStop(1,'#2a2e2c');c.fillStyle=gr;c.fill()}
    const gr=c.createLinearGradient(0,y+9,0,y+30);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(34,y+9,1038,22)}}

function crtDead(c,x,y){const w=126,h=92;plastic(c,x,y-h,w,h,'#55534c','#34332e');c.fillStyle='#0e110f';rr(c,x+8,y-h+8,w-34,h-24,10);c.fill();
  const gr=c.createLinearGradient(x+8,y-h+8,x+70,y-30);gr.addColorStop(0,'rgba(255,255,255,.09)');gr.addColorStop(.5,'rgba(255,255,255,0)');c.fillStyle=gr;c.fillRect(x+8,y-h+8,w-34,h-24);
  for(let i=0;i<4;i++)shade(c,x+w-20,y-h+14+i*14,12,8,'#2b2a26','#1b1a17');c.fillStyle='#22211d';c.fillRect(x+30,y-12,60,4)}
function keyboards(c,x,y){[[4,'#cfc8b4','#9f987f'],[-4,'#3a3a3c','#202022'],[2,'#c4bda8','#948d75']].forEach(([o,a,b],i)=>{const yy=y-10-i*10;plastic(c,x+o,yy,92,10,a,b);
  c.fillStyle=i===1?'rgba(255,255,255,.06)':'rgba(0,0,0,.12)';for(let k=0;k<10;k++)c.fillRect(x+o+6+k*8,yy+3,6,2)})}
function tower(c,x,y){const w=60,h=104;plastic(c,x,y-h,w,h,'#d6cfbb','#9e967e');shade(c,x+6,y-h+10,w-12,14,'#bfb7a0','#a39b84');shade(c,x+6,y-h+28,w-12,14,'#bfb7a0','#a39b84');
  c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x+10,y-h+16,w-20,2);c.fillStyle='rgba(0,0,0,.2)';for(let i=0;i<6;i++)c.fillRect(x+10,y-40+i*5,w-20,2);c.fillStyle='rgba(120,90,40,.22)';c.fillRect(x+4,y-h+60,30,20)}
function spill(c,x,y){c.lineCap='round';[['#1c1c1c',3],['#2f4a8a',2.5],['#8a2f2f',2.5],['#d7d0b6',2]].forEach(([col,lw],i)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(x+66+i*9,y+2);
  c.bezierCurveTo(x+70+i*10,y-22,x+96+i*5,y-16,x+104+i*3,y+4);c.stroke()});
  c.strokeStyle='#1c1c1c';c.lineWidth=3;c.beginPath();c.moveTo(x+106,y+6);c.bezierCurveTo(x+118,y+30,x+104,y+70,x+96,y+100);c.stroke();c.fillStyle='#8a8f94';c.fillRect(x+92,y+98,8,8);c.lineCap='butt'}
function router(c,x,y){plastic(c,x,y-16,80,16,'#26282c','#15161a');plastic(c,x+10,y-46,60,30,'#e8e6e0','#b4b2aa');c.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<5;i++)c.fillRect(x+18+i*10,y-34,6,2);
  c.strokeStyle='#202226';c.lineWidth=3;c.beginPath();c.moveTo(x+6,y-16);c.lineTo(x-2,y-40);c.stroke()}
function printer(c,x,y){c.save();c.translate(x+14,y-48);c.rotate(-.1);c.fillStyle='#ece9df';c.fillRect(0,-20,54,22);c.fillStyle='rgba(0,0,0,.1)';for(let i=0;i<4;i++)c.fillRect(6,-16+i*5,38,1);c.restore();
  plastic(c,x,y-48,130,48,'#cfcab9','#8f8a78');shade(c,x+10,y-48,110,7,'#e9e6dc','#c9c5b8');shade(c,x+14,y-20,102,10,'#2c2b28','#1a1917')}
function laptops(c,x,y){[['#3a3c40','#222428',0],['#b8bbc0','#8a8d92',8],['#2a2b2e','#18191b',-4],['#55575b','#36383b',6]].forEach(([a,b,o],i)=>{plastic(c,x+o,y-9-i*9,166-i*6,9,a,b);c.fillStyle='rgba(0,0,0,.4)';c.fillRect(x+o+4,y-5-i*9,158-i*6,1)})}
function binWithBoards(c,x,y){const w=110,h=54;
  [[x+10,-.06,'#1f4a2e'],[x+38,.04,'#2a3f6a'],[x+66,-.02,'#23502f']].forEach(([bx,r,col])=>{c.save();c.translate(bx+20,y-h+6);c.rotate(r);shade(c,-20,-40,40,46,col,'#10241a');c.strokeStyle='rgba(215,170,90,.45)';c.lineWidth=1;
    for(let i=0;i<4;i++){c.beginPath();c.moveTo(-16,-34+i*9);c.lineTo(4,-34+i*9);c.lineTo(10,-28+i*9);c.stroke()}c.fillStyle='#111';c.fillRect(-6,-24,12,12);c.restore()});
  contact(c,x,y,w);shade(c,x,y-h,w,h,'#2a5a78','#183548');hl(c,x,y-h,w,.2);c.fillStyle='rgba(255,255,255,.07)';c.fillRect(x+8,y-h+10,w-16,3);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+w/2-16,y-h+18,32,8)}
function speakers(c,x,y){[0,52].forEach(o=>{plastic(c,x+o,y-70,48,70,'#2b2724','#171513');[[24,22,13],[24,52,8]].forEach(([cx,cy,r])=>{const gr=c.createRadialGradient(x+o+cx-3,y-70+cy-3,1,x+o+cx,y-70+cy,r);gr.addColorStop(0,'#3a3835');gr.addColorStop(1,'#0c0b0a');c.fillStyle=gr;c.beginPath();c.arc(x+o+cx,y-70+cy,r,0,6.283);c.fill()})})}
function fanHousing(c,x,y){plastic(c,x,y-62,62,62,'#2a2d30','#17191b');c.fillStyle='#0b0c0d';c.beginPath();c.arc(x+31,y-31,26,0,6.283);c.fill()}
function jar(c,x,y){contact(c,x,y,40);c.fillStyle='rgba(170,210,220,.14)';c.fillRect(x,y-48,40,48);for(let i=0;i<40;i++){const a=rnd();c.fillStyle=a<.3?'#b08850':a<.7?'#7d8287':'#5a5e62';c.fillRect(x+3+rnd()*33,y-4-rnd()*rnd()*36,3,2)}
  shade(c,x-2,y-54,44,8,'#7a6a48','#4a3e28');c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x+4,y-46,4,40)}
function consoleBox(c,x,y){shade(c,x+8,y-50,44,18,'#8a7a4a','#5a4e2e');c.fillStyle='#d9c27a';c.fillRect(x+13,y-46,34,8);plastic(c,x,y-34,110,34,'#4a4a50','#2a2a2e');c.fillStyle='#111';c.fillRect(x+80,y-12,14,3)}
function lcdCracked(c,x,y){plastic(c,x,y-84,132,78,'#1c1d20','#111214');shade(c,x+56,y-6,20,6,'#2a2b2e','#18191b');c.fillStyle='#07090a';c.fillRect(x+6,y-78,120,64);
  c.strokeStyle='rgba(200,220,230,.22)';c.lineWidth=1;c.beginPath();[[20,-70],[120,-30],[90,-16],[30,-20],[110,-74]].forEach(([cx,cy])=>{c.moveTo(x+70,y-50);c.lineTo(x+cx,y+cy)});c.stroke()}
function floorCables(c){c.lineCap='round';const C=['#141414','#253f78','#782525','#c9c2a8','#1f1f1f','#3d6a3d'];
  for(let i=0;i<26;i++){c.strokeStyle=C[i%C.length];c.lineWidth=2+rnd()*2.5;c.beginPath();const x0=8+rnd()*30;c.moveTo(x0,FL-rnd()*4);c.bezierCurveTo(x0+20+rnd()*40,FL-14-rnd()*40,x0+40+rnd()*40,FL-rnd()*40,x0+70+rnd()*40,FL-rnd()*6);c.stroke()}c.lineCap='butt'}
function laptopFloor(c,x,y){c.save();c.translate(x+10,y-8);c.transform(1,0,-.14,1,0,0);shade(c,0,-92,124,92,'#33363b','#202226');c.fillStyle='#04090a';c.fillRect(6,-86,112,78);c.restore();plastic(c,x,y-8,140,8,'#3c3f44','#24262a')}
function joystickPanel(c,x,y){shade(c,x+20,y-52,6,30,'#aaa','#666');plastic(c,x,y-24,120,24,'#1d1b27','#0f0e15');const gr=c.createRadialGradient(x+20,y-56,2,x+23,y-53,10);gr.addColorStop(0,'#ff8a9b');gr.addColorStop(1,'#a11d34');c.fillStyle=gr;c.beginPath();c.arc(x+23,y-53,10,0,6.283);c.fill();
  ['#3ee8ff','#ffc23e','#46f08f','#ff4f6b'].forEach((col,i)=>{const gx=c.createRadialGradient(x+54+i*17,y-14,1,x+56+i*17,y-12,7);gx.addColorStop(0,'#fff');gx.addColorStop(.3,col);gx.addColorStop(1,'#111');c.fillStyle=gx;c.beginPath();c.arc(x+56+i*17,y-12,6,0,6.283);c.fill()})}
function crtBig(c,x,y){const w=150,h=96;plastic(c,x,y-h,w,h,'#5e5a50','#38352f');c.fillStyle='#0b0e0d';rr(c,x+10,y-h+9,w-44,h-22,12);c.fill();for(let i=0;i<5;i++)shade(c,x+w-26,y-h+14+i*14,16,8,'#2e2c27','#1c1b18')}
function psus(c,x,y){[[0,'#8c9095','#5d6166'],[-6,'#7d8186','#505459'],[5,'#93979c','#61656a']].forEach(([o,a,b],i)=>{plastic(c,x+o,y-24-i*24,112,24,a,b);c.fillStyle='rgba(0,0,0,.35)';for(let k=0;k<8;k++)c.fillRect(x+o+8+k*6,y-18-i*24,3,12);c.fillStyle='#d8d2bc';c.fillRect(x+o+70,y-18-i*24,30,10)})}

function clutter(c){// things that never made it onto a shelf
  c.lineCap='round';c.strokeStyle='#161616';c.lineWidth=3;c.beginPath();c.moveTo(44,S2+4);c.bezierCurveTo(30,S2+40,58,S2+70,40,FL-20);c.stroke();// cord dropped off the middle shelf into the pile
  c.strokeStyle='#2b4a86';c.lineWidth=2.5;c.beginPath();c.moveTo(1050,S2+2);c.bezierCurveTo(1062,S2+30,1040,S2+50,1058,FL-82);c.stroke();c.lineCap='butt';
  [[300,FL+10,-.2],[452,FL+16,.3],[640,FL+14,-.1],[880,FL+12,.25],[960,FL+18,-.35]].forEach(([px,py,r])=>{c.save();c.translate(px,py);c.rotate(r);c.fillStyle='rgba(225,220,205,.55)';c.fillRect(-14,-9,28,18);c.fillStyle='rgba(0,0,0,.15)';for(let i=0;i<3;i++)c.fillRect(-10,-5+i*4,18,1);c.restore()});
  [[488,FL+8,.5,'#2a2a2a'],[612,FL+20,-.8,'#3a5a8a'],[792,FL+22,.2,'#8a3a3a']].forEach(([px,py,r,col])=>{c.save();c.translate(px,py);c.rotate(r);c.fillStyle=col;c.fillRect(-9,-9,18,18);c.fillStyle='#9aa0a6';c.fillRect(-3,-9,8,6);c.restore()});
  for(let i=0;i<30;i++){c.fillStyle=rnd()<.5?'#7d8287':'#b08850';c.fillRect(150+rnd()*800,FL+6+rnd()*24,2,1.5)}}
function buildBg(){seed=7;const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');x.setTransform(cv.width/W,0,0,cv.height/H,0,0);
  wall(x);rack(x);
  cardboard(x,34,S1-62,116,62,{lbl:'PSU / MISC',rot:-.05});cardboard(x,42,S1-102,90,40,{lbl:'?',top:'#93754e',tape:false});
  crtDead(x,200,S1);keyboards(x,378,S1);tower(x,478,S1);
  cardboard(x,568,S1-56,118,56,{open:true,lbl:'CABLES',sz:10});spill(x,568,S1-56);
  router(x,688,S1);printer(x,772,S1);cardboard(x,908,S1-96,160,96,{lbl:'DO NOT SELL',sz:13,rot:.03});cardboard(x,930,S1-118,96,22,{top:'#8c6e47',tape:false});
  laptops(x,34,S2);binWithBoards(x,210,S2);speakers(x,372,S2);fanHousing(x,476,S2);
  jar(x,560,S2);consoleBox(x,650,S2);lcdCracked(x,764,S2);cardboard(x,906,S2-70,162,70,{lbl:'RETURNS',rot:-.03});
  floorCables(x);laptopFloor(x,150,FL);joystickPanel(x,340,FL);cardboard(x,500,FL-62,120,62,{lbl:'LOST + FOUND',rot:.02,top:'#8f7048'});
  crtBig(x,630,FL);psus(x,800,FL);cardboard(x,930,FL-80,150,80,{open:true,lbl:'FREE',sz:16,rot:-.08});
  clutter(x);
  const L=x.createRadialGradient(W*.5,-40,20,W*.5,-40,W*.75);L.addColorStop(0,'rgba(255,230,180,.10)');L.addColorStop(.5,'rgba(0,0,0,.05)');L.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=L;x.fillRect(0,0,W,H);
  return c}

/* ---------- live bits ---------- */
function sprite(locked){const k=locked?'l':'g';if(spr[k])return spr[k];if(!window.LCAch)return null;return spr[k]=LCAch.trophy(16,locked)}
const glowC=(()=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),gr=x.createRadialGradient(48,48,0,48,48,48);gr.addColorStop(0,'rgba(255,194,62,.5)');gr.addColorStop(1,'rgba(255,194,62,0)');x.fillStyle=gr;x.fillRect(0,0,96,96);return c})();
const dust=Array.from({length:22},()=>({x:Math.random()*W,y:Math.random()*H,v:4+Math.random()*8,p:Math.random()*6}));
function live(){const sx=640,sy=FL-87,sw=106,sh=74,lit=Math.sin(t*1.3)>-.6||Math.random()<.3;g.fillStyle=lit?'rgba(20,60,48,.9)':'rgba(8,14,12,.9)';g.fillRect(sx+2,sy+2,sw-4,sh-4);
  if(lit){for(let i=0;i<130;i++){g.fillStyle=`rgba(190,255,225,${Math.random()*.3})`;g.fillRect(sx+2+Math.random()*(sw-6),sy+2+Math.random()*(sh-6),2,1)}
    g.fillStyle='rgba(190,255,225,.07)';g.fillRect(sx+2,sy+2+((t*40)%(sh-6)),sw-4,3);g.font='9px Silkscreen, monospace';g.fillStyle='rgba(190,255,225,.6)';g.textAlign='center';g.fillText('NO SIGNAL',sx+sw/2,sy+sh/2+3);g.textAlign='left'}
  g.fillStyle=Math.sin(t*3)>0?'#46f08f':'#123a20';g.fillRect(758,FL-16,4,3);
  g.save();g.translate(160,FL-8);g.transform(1,0,-.14,1,0,0);const k=.6+.4*Math.sin(t*2);g.fillStyle=`rgba(62,232,255,${.2*k})`;g.fillRect(6,-86,112,78);g.fillStyle='#c9893a';g.fillRect(14,-24,96,3);g.fillRect(40,-42,28,3);
  const hx=20+((t*20)%84);g.fillStyle='#e0e4ea';g.fillRect(hx,-34,6,8);g.fillStyle='#3ee8ff';g.fillRect(hx+1,-37,4,3);g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=1;g.beginPath();g.moveTo(94,-86);g.lineTo(80,-56);g.lineTo(92,-34);g.moveTo(80,-56);g.lineTo(58,-66);g.stroke();g.restore();
  for(let i=0;i<5;i++){g.fillStyle=Math.sin(t*(6+i)+i*2)>.2?'#46f08f':'#123a20';g.fillRect(700+i*12,S1-7,5,2)}
  g.save();g.translate(507,S2-31);g.rotate(reduce?0:t*.9);g.fillStyle='#3a3e42';for(let i=0;i<7;i++){g.rotate(6.283/7);g.beginPath();g.ellipse(12,0,11,4,.5,0,6.283);g.fill()}g.fillStyle='#55595e';g.beginPath();g.arc(0,0,6,0,6.283);g.fill();g.restore();
  if(!reduce&&(t*10|0)%53<2){g.fillStyle='#fff6c0';for(let i=0;i<6;i++)g.fillRect(664+(Math.random()-.5)*16,S1+48+Math.random()*16,2,2)}}
function trophies(){const L=ACH(),out=[];let n=0;
  L.forEach((a,i)=>{const [x,y]=SLOT[i],got=LCAch.has(a.id),sp=sprite(!got),sz=got?42:34,bx=x-sz/2,by=y-sz;out.push({x:bx,y:by,w:sz,h:sz,a,got});
    g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.ellipse(x,y-1,sz*.4,3,0,0,6.283);g.fill();
    if(got){n++;g.globalAlpha=.7+.3*Math.sin(t*2+i);g.drawImage(glowC,x-44,by-24,88,88);g.globalAlpha=1;if(sp)g.drawImage(sp,bx,by,sz,sz);
      const s=((t*.5+i*.37)%3);if(s<1){g.save();g.beginPath();g.rect(bx,by,sz,sz);g.clip();g.fillStyle='rgba(255,255,255,.45)';g.fillRect(bx-12+s*(sz+24),by,5,sz);g.restore()}}
    else{g.globalAlpha=.28;if(sp)g.drawImage(sp,bx,by,sz,sz);g.globalAlpha=1;g.fillStyle='rgba(200,200,190,.10)';g.fillRect(bx+4,by+2,sz-8,2)}
    if(hover===i){g.strokeStyle=got?'rgba(255,194,62,.8)':'rgba(160,180,170,.6)';g.lineWidth=1.2;g.setLineDash([3,3]);g.strokeRect(bx-4,by-4,sz+8,sz+8);g.setLineDash([])}});
  hits=out;return n}
function draw(){if(!bg)bg=buildBg();g.setTransform(1,0,0,1,0,0);g.drawImage(bg,0,0);g.setTransform(cv.width/W,0,0,cv.height/H,0,0);g.imageSmoothingEnabled=false;
  live();const n=trophies();
  for(const d of dust){d.y-=reduce?0:d.v/20;d.x+=Math.sin(t+d.p)*.2;if(d.y<0){d.y=H;d.x=Math.random()*W}g.fillStyle='rgba(230,240,220,.10)';g.fillRect(d.x,d.y,2,2)}
  return n}
function fit(){const d=Math.min(devicePixelRatio||1,2),r=cv.getBoundingClientRect(),w=Math.round((r.width||W)*d);if(cv.width!==w){cv.width=w;cv.height=Math.round(w*H/W);bg=null}g=cv.getContext('2d')}
function updateSub(n){const L=ACH();if(!sub||!L.length)return;sub.textContent=n?`${n} of ${L.length} arcade trophies dug out of the junk.`:'Junk the shop never got around to fixing. Win in the arcade and something shiny turns up in here.'}
let last=0,shown=-1;
function frame(now){if(!on)return;requestAnimationFrame(frame);if(now-last<50)return;last=now;t=now/1000;const n=draw();if(n!==shown){shown=n;updateSub(n)}}
function start(){if(on)return;on=true;fit();requestAnimationFrame(frame)}
function stop(){on=false}
new IntersectionObserver(es=>{es[0].isIntersecting&&cv.offsetParent!==null?start():stop()}).observe(cv);
addEventListener('resize',()=>{fit();if(!on){t=performance.now()/1000;draw()}});
if(window.LCAch&&LCAch.onUnlock)LCAch.onUnlock(()=>{if(!on){fit();draw()}});
new MutationObserver(()=>{if(cv.offsetParent!==null){stop();start()}}).observe(document.getElementById('vHome'),{attributes:true,attributeFilter:['hidden']});
function pick(e){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;return hits.findIndex(h=>x>=h.x-6&&x<=h.x+h.w+6&&y>=h.y-6&&y<=h.y+h.h+6)}
cv.addEventListener('pointermove',e=>{const i=pick(e);hover=i;cv.classList.toggle('hot',i>=0);if(i<0){tip.hidden=true;return}
  const h=hits[i],r=cv.getBoundingClientRect(),sr=cv.parentElement.getBoundingClientRect();tip.hidden=false;
  tip.innerHTML=h.got?'<b></b><span></span>':'<b>??? · not found yet</b><span></span>';if(h.got)tip.querySelector('b').textContent=h.a.t;tip.querySelector('span').textContent=h.a.d;
  tip.style.left=(r.left-sr.left+(h.x+h.w/2)/W*r.width)+'px';tip.style.top=(r.top-sr.top+(h.y-8)/H*r.height)+'px'});
cv.addEventListener('pointerleave',()=>{hover=-1;tip.hidden=true;cv.classList.remove('hot')});
cv.addEventListener('click',e=>{if(pick(e)>=0)location.href='trophies.html'});
})();
