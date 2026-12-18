'use strict';
const localise = (zh,en) => document.documentElement.lang==='en' ? en : zh;

'use strict';
const $=id=>document.getElementById(id);
const end=500,limit=700,finish=980;
const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
function resolvePress(at,windowMs){
  if(at===null || at<0 || at>limit) return null;
  if(at>=end) return at;
  return at>=end-windowMs ? end : null;
}

function poly(c,color,xy,outline){
 c.fillStyle=color;c.beginPath();c.moveTo(xy[0],xy[1]);
 for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
 c.closePath();c.fill();
 if(outline){c.lineWidth=1.4;c.strokeStyle=outline;c.stroke()}
}
function stroke(c,color,w,...pts){
 c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.moveTo(pts[0],pts[1]);
 for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()
}
function ring(c,x,y,r,color,width=1,a=0,b=Math.PI*2){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,a,b);c.stroke()
}
function shade(c,x,rx,alpha){
 c.fillStyle='rgba(0,8,20,'+alpha+')';c.beginPath();c.ellipse(x,170,rx,6,0,0,Math.PI*2);c.fill()
}
const dark='#0b1727', shell='#e5f4fa',edge='#849eb5',hot='#ff673d',cool='#5ef4d3';
function hangar(c,W){
 const grad=c.createLinearGradient(0,0,0,199);
 for(const [y,col] of [[0,'#0a1626'],[.36,'#243f5d'],[.72,'#748ea2'],[.73,'#263c53'],[1,'#101f33']]) grad.addColorStop(y,col);
 c.fillStyle=grad;c.fillRect(-W,-240,2*W+800,700);
 const light=c.createRadialGradient(415,115,7,415,115,300);
 light.addColorStop(0,'#c1edfe59');light.addColorStop(1,'#77c8ff00');c.fillStyle=light;c.fillRect(95,0,625,150);
 for(let i=0;i<68;i++){
   let x=(i*293)%1130-155,y=(i*19)%113;
   stroke(c,'#e1faff71',1,x,y,x+(i%4===1?2:1),y);
 }
 ring(c,387,148,139,'#91d3ee42',.7);
 ring(c,387,148,133,'#0c1d3380',6);
 ring(c,387,148,129,'#a9cbd579',1);
 for(let k=0;k<9;k++) ring(c,387,148,133,'#90cce472',2,k*.35+Math.PI,k*.35+3.29);
 for(let j=0;j<3;j++)for(let i=-6;i<39;i++){
  let x=i*26+j*8,h=15+((i+14)*43+j*17)%42-j*5;
  c.fillStyle=['#455f77','#2f4963','#1c344c'][j];c.fillRect(x,145-h,28,h+4);
  if(i%4===0)stroke(c,'#314962',1,x+4,145-h,x+4,115-h);
  c.fillStyle=j===0?'#ffbc7c':'#77adc499';c.fillRect(x+2,149-h,5+(i+8)%4,1.5)
 }
 for(let m=0;m<2;m++){
  c.save();if(m){c.translate(800,0);c.scale(-1,1)}
  poly(c,'#13283d',[-400,0,94,0,176,149,-400,149]);
  poly(c,'#1b3249',[42,0,60,0,144,148,124,148]);
  stroke(c,'#91dcea80',2,97,4,177,146);
  stroke(c,'#82a5bd90',1,124,0,205,146);
  stroke(c,'#0f2137',6,175,26,175,143);
  stroke(c,'#ff9366',2,174,60,174,107);
  stroke(c,'#162b40',5,220,136,220,84,234,75,234,10);
  for(let i=0;i<3;i++)stroke(c,'#87a6b96e',1,176+i*10,90,209+i*10,90);
  c.restore()
 }
 c.fillStyle='#14283e';c.fillRect(-W,139,W*2+800,10);
 for(let x=-W;x<W+800;x+=58)stroke(c,'#87abc3',1.5,x,144,x+30,144);
 for(let j=0;j<4;j++)stroke(c,'#80bad540',.85,-W,149+5*j*j,W+800,149+5*j*j);
 for(let x=-720;x<=1500;x+=55)stroke(c,'#80bad528',1,x,149,400+2.1*(x-400),224);
 stroke(c,'#bbd1dc9c',1,-W,171,800+W,171);
 for(let i=0;i<14;i++){
  let x=12+i*57;stroke(c,'#acc9d881',1,x,173,x-4,178)
 }
 c.fillStyle='#09152652';c.fillRect(-W,190,W*2+800,200);
 for(let i=0;i<4;i++)stroke(c,'#fda37699',3,47+i*10,186,54+i*10,180);
 for(let i=0;i<4;i++)stroke(c,'#fda37699',3,716+i*10,186,723+i*10,180);
}
function dummy(c,t){
 const hit=clamp(1-Math.abs(t-270)/175),w=hit*hit;
 c.save();c.translate(513+w*13,168);c.rotate(w*.14);
 poly(c,dark,[-23,1,-15,-8,-8,-10,-7,-53,7,-53,9,-10,19,-6,24,1]);
 stroke(c,edge,4,1,-24,1,-9);
 poly(c,'#384e67',[-27,-58,-14,-82,13,-82,27,-58,13,-31,-14,-31],dark);
 poly(c,'#d2e5e9',[-27,-58,-13,-81,13,-81,22,-64,10,-71,-10,-71,-19,-55,-9,-37,-16,-37],dark);
 ring(c,0,-57,13,'#0b1727',8);ring(c,0,-57,11,'#ff874b',2);
 c.fillStyle=w>.32?'#fff9c9':'#ff8147';c.fillRect(-5,-62,10,10);
 stroke(c,'#1f3142',2,34,-65,34,-49);stroke(c,'#f3926b',1,30,-57,38,-57);c.restore()
}
function armor(c,a,b,size,fill){
 const [x,y]=a,dx=b[0]-x,dy=b[1]-y,l=Math.hypot(dx,dy);
 c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
 stroke(c,dark,size+3,0,0,l,0);
 poly(c,fill,[0,-size*.55,l*.68,-size*.6,l,-size*.25,l*.82,size*.38,l*.28,size*.62,0,size*.32],dark);
 stroke(c,'#f3ffff87',1.2,3,-size*.37,l*.63,-size*.41);
 c.restore()
}
function fighter(c,x,t,d,ghost=1){
 const dash=d>=0?Math.sin(clamp(d/265)*Math.PI):0;
 const swing=smooth((t-110)/185),back=smooth((t-312)/188),cut=swing-back;
 const crouch=4*Math.sin(clamp(t/500)*Math.PI)+8*cut+15*dash;
 c.save();c.globalAlpha=ghost;c.translate(x,168);
 const hip=[-6*dash,-45+crouch],shoulder=[hip[0]+8+16*cut+15*dash,hip[1]-29+8*dash+5*cut];
 const [hx,hy]=hip,[sx,sy]=shoulder;
 const knee=[hx+25+6*cut,hy+11],rear=[hx-21+9*dash,-21+8*dash];
 const shoe=[hx+31+10*cut,-4],toe=[hx-39-12*cut+10*dash,-5-9*dash];
 armor(c,hip,rear,13,'#506b84');armor(c,rear,toe,10,'#849db0');
 poly(c,dark,[toe[0]-4,toe[1]-4,toe[0]+12,toe[1]+2,toe[0]+12,toe[1]+5,toe[0]-6,toe[1]+4]);
 armor(c,hip,knee,14,'#d5e7ef');armor(c,knee,shoe,11,'#9bb2c4');
 poly(c,dark,[shoe[0]-6,-8,shoe[0]+4,-7,shoe[0]+15,-2,shoe[0]+15,1,shoe[0]-6,1]);
 stroke(c,hot,2,shoe[0]-4,-1,shoe[0]+9,-1);
 const head=[sx+4,sy-15],cx=head[0],cy=head[1];
 // A segmented red streamer follows the head through each pose.
 const tail=18*cut+25*dash;
 poly(c,'#af372d',[cx-5,cy,cx-20,cy-13,cx-40-tail,cy-5,cx-64-tail,cy-11,cx-42-tail,cy+7,cx-30,cy+6,cx-12,cy+3]);
 poly(c,hot,[cx-5,cy+1,cx-23,cy-8,cx-52-tail,cy+5,cx-69-tail,cy+2,cx-56-tail,cy+12,cx-30,cy+7]);
 stroke(c,'#ffb579',1.55,cx-13,cy-3,cx-23,cy-6,cx-46-tail,cy+4);
 armor(c,[sx-5,sy],[sx-24-12*dash,sy+16],10,'#6c8fa9');
 armor(c,[sx-24-12*dash,sy+16],[hx-15,hy+4],8,'#566f88');
 poly(c,dark,[hx-12,hy+4,sx-14,sy-4,sx+9,sy-9,sx+15,sy+6,hx+9,hy+8]);
 poly(c,shell,[sx-15,sy+4,sx+4,sy-8,sx+15,sy,sx+9,sy+12,hx-1,hy-6]);
 poly(c,edge,[hx-11,hy-4,hx+10,hy-2,hx+13,hy+7,hx-2,hy+12,hx-17,hy+7],dark);
 stroke(c,hot,3,hx-11,hy+2,hx,hy+4);
 poly(c,'#eef9ff',[cx-11,cy-5,cx,cy-13,cx+10,cy-8,cx+12,cy+4,cx+6,cy+11,cx-6,cy+8,cx-11,cy+2],dark);
 poly(c,dark,[cx-6,cy,cx+13,cy-5,cx+11,cy+3,cx+3,cy+6]);
 stroke(c,cool,2,cx+4,cy+1,cx+11,cy-1);
 const grip=[sx+23+21*cut-12*dash,sy+21-13*cut+3*dash-38*clamp(1-t/120)];
 const elbow=[sx+6+17*cut,sy+19-13*cut];
 armor(c,[sx,sy+2],elbow,11,'#7894a8');armor(c,elbow,grip,10,shell);
 poly(c,shell,[sx-13,sy-4,sx+1,sy-6,sx+11,sy+2,sx,sy+10,sx-15,sy+7],dark);
 stroke(c,hot,2.6,sx-12,sy+4,sx-3,sy+5);
 c.translate(...grip);
 const angle=-1.81+2.11*swing-.69*back-.19*dash;
 c.rotate(angle);
 stroke(c,dark,6,-18,0,85,0);stroke(c,hot,3,-15,0,-7,0);
 poly(c,'#e3f8ff',[5,-4,80,-3,101,-6,88,2,16,4,6,2],dark);
 stroke(c,cool,2,9,3,85,1,101,-5);
 stroke(c,dark,4,5,-9,5,8);stroke(c,'#ffab57',2,6,-9,6,7);
 c.restore()
}
function draw(c,t,evade){
 const d=evade===null?-1:t-evade, distance=179*smooth(d/225);
 const x=310+56*smooth((t-75)/175)-distance;
 const flash=clamp(1-Math.abs(t-250)/130);
 shade(c,513,44,.48);dummy(c,t);shade(c,x,67,.51);
 if(d>0){
  for(const offset of [102,60,30]){
   if(d<offset||d>offset+205)continue;
   fighter(c,366-179*smooth((d-offset)/225),t,d-offset,.14+(102-offset)/550)
  }
  if(d<250)for(let k=0;k<14;k++){
   const u=(d/227+k*.071)%1,xx=x+6+180*u;
   stroke(c,k%3===0?'#b5ffef':'#6afce377',1.3,xx,118+(k*43)%42,xx+30+(k*9)%50,118+(k*43)%42)
  }
 }
 fighter(c,x,t,d);
 if(flash>0){
  c.save();c.globalAlpha=flash;
  for(let i=0;i<8;i++) ring(c,382,122,119-i*4,'#94fff3',i?1:6,-1.72+i*.04,-1.71+2.19*smooth((t-110)/197)+i*.04);
  if(t>220)for(let i=0;i<16;i++){
   const a=i*2.4,len=(7+(t-220)*.38)*(1+(i%3)/2);
   stroke(c,i%2?'#ffab4e':'#fff6bb',1.4,499+len*.55*Math.cos(a),115+len*.55*Math.sin(a),499+len*Math.cos(a),115+len*Math.sin(a))
  }c.restore()
 }
}
function arena(id){
 const el=$(id),c=el.getContext('2d'),bg=document.createElement('canvas');
 let scale=1;
 function resize(){
  const ratio=Math.min(devicePixelRatio||1,2);
  el.width=bg.width=Math.round(el.clientWidth*ratio);el.height=bg.height=Math.round(el.clientHeight*ratio);
  scale=Math.min(el.width/712,el.height/207);
  const b=bg.getContext('2d');b.setTransform(scale,0,0,scale,el.width/2-400*scale,el.height/2-100*scale);
  hangar(b,el.width/scale);
 }
 resize();
 return {resize,render(t,evade){
  c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);
  c.setTransform(scale,0,0,scale,el.width/2-400*scale,el.height/2-100*scale);
  draw(c,t,evade)
 }}
}

const screens=[arena('a'),arena('b')],reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let buffer=100,at=450,speed=.5,active=false,manual=false,startTime=0,t=finish,raf=0;
const status=(a,n)=>{if(a.textContent!==n)a.textContent=n};
function outcome(el,time,result){
 let s='',cls='';
 if(at===null || time<at)s=time>limit?localise('未输入', "No input"):localise('等待输入', "Ready");
 else if(result===null){s=localise('输入过早 · 未闪避', "Too early");cls='miss'}
 else if(time<result){s=localise('等待收招', "Queued");cls='ok'}
 else {s=result+localise(' ms · 已闪避', " ms · Dodged");cls='ok'}
 status(el,s);el.className=cls;
}
function paint(){
 const a=resolvePress(at,0),b=resolvePress(at,buffer);
 screens[0].render(t,a);screens[1].render(t,b);
 outcome($('outA'),t,a);outcome($('outB'),t,b);
 $('cursor').style.left=(clamp(t/limit)*100)+'%';
 $('cursor').hidden=t>limit;
 status($('clock'),Math.min(limit,Math.floor(t))+' ms');
 $('dodge').classList.toggle('ready',active&&manual&&at===null&&t<=limit);
}
function sync(){
 document.querySelectorAll('[data-ms]').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.ms===buffer?'true':'false'));
 $('keyTime').value=at===null?0:at;
 $('keyRead').textContent=at===null?'—':at+' ms';
 $('bLabel').textContent=buffer?localise('缓存 ', "Buffer ")+buffer+' ms':localise('关闭缓存', "No buffer");
 $('range').style.width=100*buffer/limit+'%';
 $('marker').hidden=at===null;
 $('marker').style.left=100*(at||0)/limit+'%';
 $('window').textContent=buffer?localise('B 从第 ', "B accepts inputs from ")+(end-buffer)+localise(' ms 起保留输入，500 ms 收招。', " ms. Recovery ends at 500 ms."):localise('两边都在第 500 ms 收招，均不保留提前输入。', "Both recover at 500 ms. Neither stores early input.");
 $('speed').textContent=speed+'×';
 let words;
 if(at===null)words=manual&&active?localise('按 K 或点「闪避」，试着在出刀结束前接上闪避。', "Press K or tap Dodge before the attack ends."):localise('这轮没有收到闪避输入。按 J 或点「攻击」重试。', "No dodge input. Press J or tap Attack to retry.");
 else if(at>=end)words=localise('第 ', "At ")+at+localise(' ms 按下时已收招。两边都立即闪避，缓存没有改变执行时刻。', " ms, both characters can dodge immediately. The buffer has no effect.");
 else if(resolvePress(at,buffer)===null)words=localise('提前了 ', "Early by ")+(end-at)+localise(' ms，两边都没有闪避。', " ms. Neither character dodged.")+(at<300?localise('试着把按键移到 450 ms。', "Try 450 ms."):localise('把 B 的窗口调到至少 ', "Set B’s buffer to at least ")+(end-at)+localise(' ms 再试。', " ms and try again."));
 else words=localise('提前了 ', "Early by ")+(end-at)+localise(' ms。A 丢弃了按键，B 保留到收招，在第 500 ms 闪避一次。', " ms. A dropped the input. B stored it and dodged at 500 ms.");
 status($('why'),words);
}
function halt(){cancelAnimationFrame(raf);active=false;manual=false}
function preview(){halt();t=finish;sync();paint()}
function drawFrame(){
 t=clamp((performance.now()-startTime)*speed,0,finish);
 if(t>=finish){halt();sync()}else raf=requestAnimationFrame(drawFrame);
 paint()
}
function play(live){
 halt();manual=live;active=true;t=0;
 if(live)at=null;else if(at===null)at=450;
 startTime=performance.now();sync();drawFrame()
}
function dodge(){
 if(!active || !manual){status($('why'),localise('先按 J 或点「攻击」开始一轮，然后按 K 或点「闪避」。', "Press J or tap Attack, then press K or tap Dodge."));return}
 if(at!==null)return;
 const elapsed=(performance.now()-startTime)*speed;
 if(elapsed>limit){status($('why'),localise('错过了 700 ms 的输入时段。按 J 或点「攻击」重试。', "The 700 ms window has closed. Press J or tap Attack to retry."));return}
 at=Math.floor(elapsed);sync();paint()
}
$('choices').addEventListener('click',e=>{const btn=e.target.closest('[data-ms]');if(!btn)return;buffer=+btn.dataset.ms;if(at===null)at=450;preview()});
$('keyTime').oninput=e=>{at=+e.target.value;preview()};
$('replay').onclick=()=>play(false);
$('reset').onclick=()=>{buffer=100;at=450;speed=.5;play(false)};
$('speed').onclick=()=>{speed=speed===1 ? .5 : 1;preview()};
$('attack').onclick=()=>play(true);$('dodge').onclick=dodge;
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 if(e.code==='KeyJ'){e.preventDefault();play(true)}
 if(e.code==='KeyK'){e.preventDefault();dodge()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)preview()});
new ResizeObserver(()=>{screens.forEach(x=>x.resize());paint()}).observe($('a').parentNode);
if(reduce)preview();else play(false);
