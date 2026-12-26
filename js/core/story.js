/* The page's one living model. A fixed canvas draws buildings made of measured points. Scrolling flows one building into the next; pointing at a project calls its building; a moving pointer stirs the points.
   Times on the scroll are in screens; data/chapters.js holds the buildings of the film, their cameras, hours and openings. */
(function(){'use strict';
const sec=document.getElementById('cloud');if(!sec)return;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];
const META=window.AL_CLOUDS||{},CH=window.AL_CHAPTERS||[],D2=Math.PI/180;const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),st=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},mx=(a,b,t)=>a+(b-a)*t;
/* ---------- the time line ---------- */
let T=0;CH.forEach(c=>{c.t=T;c.S=c.show||1;c.M=c.morph||1.15;c.end=T+c.S;T=c.end+c.M});const LEN=CH[CH.length-1].end;
sec.style.height=RM?'':((LEN+1)*100)+'vh';
{const box=q('#cmk');if(box)CH.forEach((c,i)=>{const m=box.children[i];if(m)m.style.top=(c.t*100)+'vh'})}
const trk=(k,u)=>{if(!k)return 0;if(typeof k==='number')return k;if(u<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(u<k[i][0]){const a=k[i-1],b=k[i];return mx(a[1],b[1],st(a[0],b[0],u))}return k[k.length-1][1]};
const sph=(c,m)=>{const R=m.city?1:m.R1;if(c.p){const x=c.p[0]-c.q[0],y=c.p[1]-c.q[1],z=c.p[2]-c.q[2],d=Math.hypot(x,y,z);return{az:Math.atan2(x,z)/D2,el:Math.asin(y/d)/D2,d:d/R,q:c.q.map(v=>v/R),f:c.f,sx:0,sy:0}}return{az:c.az,el:c.el,d:c.d,q:c.q.map(v=>v/R),f:c.f||34,sx:c.sx===undefined?.26:c.sx,sy:c.sy||0}};
const lerpC=(a,b,t)=>{const da=((b.az-a.az+540)%360+360)%360-180;return{az:a.az+da*t,el:mx(a.el,b.el,t),d:Math.exp(mx(Math.log(a.d),Math.log(b.d),t)),q:[0,1,2].map(i=>mx(a.q[i],b.q[i],t)),f:mx(a.f,b.f,t),sx:mx(a.sx,b.sx,t),sy:mx(a.sy,b.sy,t)}};
CH.forEach(c=>{const m=META[c.s];if(!m)return;c.m=m;c.A=sph(c.a,m);c.B=sph(c.b||c.a,m);if(c.c)c.C=sph(c.c,m)});const BYS={};CH.forEach(c=>BYS[c.s]=c);const HOME=META.city?'city':CH[0].s;
/* any other project: a calm three-quarter view */
const gen=s=>{const m=META[s]||{};if(m.city)return BYS[s]&&BYS[s].B;const h=Math.min(1.4,(m.top||10)/(m.R1||60));return{az:34,el:mx(25,15,Math.min(1,h)),d:1.66+h*1.35,q:[0,h*.44,0],f:34,sx:0,sy:0}};
let E=null,ready=false;const cv=q('#cgl'),stage=q('.cst',sec),caps=qa('.cc',sec),hud=q('#cht'),hudn=q('#chn'),tip=q('#ctip'),hint=q('#chint'),skp=q('#skp');const mob=()=>innerWidth<860;const small=mob()||!!window.AL_ONEFILE||((navigator.deviceMemory||8)<=2);
const cloud={},photo={};const XT='.js';
/* a cloud arrives as a script that leaves its data in window.CLD: this works everywhere the page itself works, also where fetch() is refused */
const get=(u,tries=3)=>new Promise((ok,no)=>{const k=u.split('/').pop().replace(/\.js$/,'');const go=n=>{const e=document.createElement('script');e.async=true;e.src=u;const end=()=>{e.remove();const d=window.CLD&&window.CLD[k];if(d){delete window.CLD[k];dec(d).then(ok,no)}else if(n<tries)setTimeout(()=>go(n+1),700*n);else fetch(u).then(r=>{if(!r.ok)throw 0;return r.text()}).then(x=>dec(x.slice(x.indexOf("]='")+3,x.lastIndexOf("'")))).then(ok,()=>no(new Error('could not load '+u)))};e.onload=end;e.onerror=end;document.head.appendChild(e)};go(1)});
/* ---------- loading: first a coarse cloud, then the fine points; one building ahead of the reader ---------- */
let chain=Promise.resolve(),stamp=0;
const want=(s,now)=>{const m=META[s];if(!m)return;const h=cloud[s];if(h){h.at=++stamp;if(now&&h.go)h.go();return}const o=cloud[s]={c:null,at:++stamp};const bad=e=>{console.warn('cloud',s,e);o.bad=1;/* no points at all: show the pictures instead of an empty stage */if(!ready&&s===CH[0].s)fallback()};
 if(m.s){get('assets/cloud/'+s+'_s'+XT).then(b=>{if(!E)return;const d=m.dup;const c=E.cloud({...m,n:m.nl*d});c.full=m.nl*d;E.spread(c,b,d);o.c=c;ready=true}).catch(bad);return}
 const run=async()=>{const u=k=>'assets/cloud/'+s+'_'+k+XT;let at=0,c=null;const Z4=16*40000;
  for(const k of['a','b']){const t=await get(u(k));if(!E)return;if(!c){c=E.cloud(m);c.full=m.n;c.half=1;o.c=c}
   for(let i=0;i<t.length;i+=Z4){if(!E||cloud[s]!==o)return;const b=t.subarray(i,Math.min(t.length,i+Z4));E.fill(c,at,b);at+=b.length/16;ready=true;if(k!=='a')await new Promise(r=>requestAnimationFrame(r))}}};
 let p=null;o.go=()=>{o.go=null;p=run().catch(bad);return p};if(now)o.go();else chain=chain.then(()=>o.go?o.go():p)};
/* tools/scan/codec.py: every value is the step from the point before it, one kind of value after the other, then deflated */
const tick=()=>new Promise(r=>setTimeout(r,0));
async function dec(t){const bin=Uint8Array.fromBase64?Uint8Array.fromBase64(t):(()=>{const s=atob(t),n=s.length,o=new Uint8Array(n);for(let i=0;i<n;i++)o[i]=s.charCodeAt(i);return o})();
 const rd=new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate')).getReader(),ps=[];let len=0;for(;;){const{done,value}=await rd.read();if(done)break;ps.push(value);len+=value.length}const q=new Uint8Array(len);{let o=0;for(const p of ps){q.set(p,o);o+=p.length}}
 const W=2048,H=len/(W+1)|0,raw=new Uint8Array(W*H);for(let y=0;y<H;y++)raw.set(q.subarray(y*(W+1)+1,(y+1)*(W+1)),y*W);await tick();
 const n=raw[0]|raw[1]<<8|raw[2]<<16|raw[3]<<24,o=new Uint8Array(n*16),u=new Uint16Array(o.buffer),P=k=>raw.subarray(4+k*n,4+(k+1)*n);
 for(let a=0;a<3;a++){const lo=P(a*2),hi=P(a*2+1);let s=0;for(let i=0;i<n;i++){const z=lo[i]|hi[i]<<8;s+=(z>>>1)^-(z&1);u[i*8+a]=s<<2|2}}
 {const c=P(6),l=P(7);for(let i=0,k=6;i<n;i++,k+=16){o[k]=c[i];o[k+1]=l[i]}}await tick();
 for(let m=0;m<2;m++){const g=P(8+m*3),r=P(9+m*3),b=P(10+m*3),k0=8+m*3;let G=0,R=0,B=0;const f=x=>x<<2|x>>4;for(let i=0,k=k0;i<n;i++,k+=16){let z=g[i];G+=(z>>>1)^-(z&1);z=r[i];R+=(z>>>1)^-(z&1);z=b[i];B+=(z>>>1)^-(z&1);o[k]=f(R+G);o[k+1]=f(G);o[k+2]=f(B+G)}}
 {const a=P(14),b=P(15);let x=0,y=0;for(let i=0,k=14;i<n;i++,k+=16){let z=a[i];x+=(z>>>1)^-(z&1);z=b[i];y+=(z>>>1)^-(z&1);o[k]=(x<<4)-120;o[k+1]=(y<<4)-120}}return o}
const got=s=>{const o=cloud[s];return o&&o.c&&o.c.ok?o.c:null};
const wantPh=s=>{const c=BYS[s];if(!c||!c.ph||photo[s])return;const o=photo[s]={t:null};const big=!small&&innerWidth*Math.min(devicePixelRatio||1,2)>1700;const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{const f=()=>{if(E&&photo[s]===o)o.t=E.photo(im)};im.decode?im.decode().then(f,f):f()};im.onerror=()=>{/* opened straight from a folder the canvas may not read pictures: lay the picture over it instead */o.bad=1;const e=new Image();e.className='rimg';e.alt='';e.dataset.s=s;e.onerror=()=>{e.remove();if(R.s===s)real(s,false);delete photo[s]};e.src=im.src;stage.prepend(e);lab()};im.src=big?c.ph:c.ph.replace('_4k','_2k')};
const tidy=keep=>{for(const k in photo)if(!keep.includes(k)&&photo[k].t){E.unphoto(photo[k].t);delete photo[k]}const l=Object.keys(cloud).filter(k=>cloud[k].c&&!keep.includes(k)).sort((a,b)=>cloud[a].at-cloud[b].at);const max=small?5:12;while(l.length>max){const k=l.shift();E.drop(cloud[k].c);delete cloud[k]}};
/* ---------- pointer ---------- */
const P={x:0,y:0,tx:0,ty:0,on:0,ton:0,yaw:0,vy:0,pit:0,drag:false,px:0,py:0,mv:0,used:0,sp:0,vx:0,vv:0,lx:0,ly:0};const pulses=[];let hot=-1;
const nd=e=>[e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2];
addEventListener('pointermove',e=>{const[a,b]=nd(e);P.tx=a;P.ty=b;P.ton=e.pointerType==='touch'?(P.drag?1:0):1;if(P.drag){const dx=e.clientX-P.px,dy=e.clientY-P.py;P.px=e.clientX;P.py=e.clientY;P.mv+=Math.abs(dx)+Math.abs(dy);P.vy=dx*.22;P.yaw+=P.vy;P.pit=cl(P.pit+dy*.10,-14,26);if(P.mv>8)P.used|=1}},{passive:true});
document.addEventListener('pointerleave',()=>{P.ton=0});
stage.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button,a'))return;P.drag=true;P.mv=0;P.px=e.clientX;P.py=e.clientY;const[a,b]=nd(e);P.tx=a;P.ty=b;stage.classList.add('dr');if(e.pointerType==='mouse'){try{stage.setPointerCapture(e.pointerId)}catch(_){}}});
const up=e=>{if(!P.drag)return;P.drag=false;stage.classList.remove('dr');if(P.mv<7&&e.type==='pointerup'){const[a,b]=nd(e);if(hot>=0&&META.city){window.__lastEv=e;window.Studio&&Studio.open(META.city.plots[hot][3],e);return}if(E){const h=E.pick(a,b);if(h){pulses.push([h[0],h[1],h[2],0]);P.used|=2}}}if(e.pointerType==='touch')P.ton=0};stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);stage.addEventListener('dragstart',e=>e.preventDefault());
/* ---------- the view of the real picture, on request ---------- */
const R={s:null,t:0,dir:0,y:0,from:null};const real=(s,on)=>{if(on){wantPh(s);R.s=s;R.dir=1;R.y=scrollY;R.from=null}else R.dir=-1;lab()};
const lab=()=>{stage.classList.toggle('rl',R.dir>0);qa('.rimg',stage).forEach(e=>e.classList.toggle('on',R.dir>0&&e.dataset.s===R.s));qa('[data-real]',sec).forEach(b=>{const on=R.s===b.dataset.real&&R.dir>0;b.textContent=on?'Back to the points':'See it real';b.setAttribute('aria-pressed',on)})};
sec.addEventListener('click',e=>{const b=e.target.closest('[data-real]');if(b)real(b.dataset.real,!(R.s===b.dataset.real&&R.dir>0))});addEventListener('keydown',e=>{if(e.key==='Escape'&&R.dir>0)real(R.s,false)});
/* ---------- what the rest of the page asks for ---------- */
const H={s:null,cfg:null};/* a pointed-at or centred project */const POS={mani:{sx:.16,sy:-.04,k:.92},index:{sx:.56,sy:.04,k:1.42},gal:{sx:.05,sy:.57,k:3},drawer:{sx:-.42,sy:0,k:1.25},contact:{sx:.22,sy:.44,k:1.5}};
let rowsT=0,rowS=null;const pageTarget=()=>{if(H.s)return[H.s,POS[H.cfg]||POS.index];const mid=innerHeight*.5,box=(s)=>{const e=q(s);if(!e)return null;const r=e.getBoundingClientRect();return r.top<mid&&r.bottom>mid?r:null};
 if(box('#projects')){const now=performance.now();if(now-rowsT>180){rowsT=now;let b=null,bd=1e9;qa('#rows .row').forEach(r=>{if(!META[r.dataset.hover])return;const k=r.getBoundingClientRect(),d=Math.abs(k.top+k.height/2-mid);if(d<bd){bd=d;b=r}});rowS=b&&META[b.dataset.hover]?b.dataset.hover:rowS}return[rowS||HOME,POS.index]}
 if(box('#contact'))return[HOME,POS.contact];const g=qa('.gal').find(e=>{const r=e.getBoundingClientRect();return r.top<mid&&r.bottom>mid});if(g)return[Z.a||HOME,POS.gal];return[HOME,POS.mani]};
/* ---------- every frame ---------- */
let t0=performance.now(),tm=0,slow=0,fast=0,acc=0,na=0,pS=null,lastY=scrollY,loose=0,birth={},cam=null;const Q={d:1,sub:mob()?4:5,part:1};
const Z={a:null,b:null,m:0,run:false,sp:1};/* building on screen, the one it flows into, how far */
const fit=()=>{if(!E)return;const b=Math.min(devicePixelRatio||1,1.6);E.size(innerWidth,innerHeight,Math.max(.7,b*Q.d))};
const hour=n=>{const h=mx(16.4,20.6,n);return String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor((h%1)*60)).padStart(2,'0')};
const covered=()=>{for(const e of qa('.panel')){const r=e.getBoundingClientRect();if(r.top<=0&&r.bottom>=innerHeight)return true}return false};
const camOf=(c,p)=>lerpC(c.A,c.B,st(-.05,c.S+.05,p-c.t));
function frame(){draw(performance.now())}
function draw(now){if(!E||!ready)return;/* nothing touched for a while: half the frames are enough for wind and water, and the machine stays cool */
 const busy=P.drag||pulses.length||Z.run||R.dir||scrollY!==lastY||P.tx!==P.lx||P.ty!==P.ly||birth[Z.a]<1||loose>.02;P.lx=P.tx;P.ly=P.ty;if(busy)calm=now;else if(now-calm>1600&&now-t0<30)return;
 const raw=now-t0,dt=Math.min(window.AL_TESTC?.4:.05,raw/1000);t0=now;if(document.hidden||(window.Studio&&Studio.on)||document.getElementById('grow'))return;
 if(now-cvT>220){cvT=now;cvd=covered()}if(cvd)return;tm+=dt;
 if(raw<200&&now-calm<1600){acc+=raw;na++;if(na>=45){const a=acc/na;acc=0;na=0;if(a>25)slow++,fast=0;else if(a<13.5)fast++,slow=0;else slow=fast=0;if(slow>=1){slow=0;if(Q.sub>2)Q.sub--;else if(Q.d>.62){Q.d*=.84;fit()}else if(Q.part>.4)Q.part*=.75;Q.cap=tm}else if(fast>=4&&tm-(Q.cap||-99)>12){fast=0;if(Q.part<1)Q.part=1;else if(Q.d<.99){Q.d=Math.min(1,Q.d/.84);fit()}else if(Q.sub<(mob()?5:8))Q.sub++}}}
 /* the scroll: where we are, and how fast; a fast scroll loosens the points */
 const y=scrollY,sv=Math.abs(y-lastY)/Math.max(1,innerHeight)/Math.max(dt,.004);lastY=y;loose+=(Math.min(1,sv/3.2)-loose)*(1-Math.exp(-dt*(sv/3.2>loose?9:2.6)));
 const top=sec.getBoundingClientRect().top,pr=-top/innerHeight;pS=pS===null||Math.abs(pr-pS)>2.2?pr:pS+(pr-pS)*(1-Math.exp(-dt*20));const film=pr<LEN+.55,p=cl(pS,0,LEN);
 /* what should be on screen */
 let wa,wb=null,wm=0,pos=null,c=null,n=null;if(film){let i=0;while(i<CH.length-1&&p>=CH[i].end+CH[i].M)i++;c=CH[i];n=CH[i+1];wa=c.s;if(n){wb=n.s;wm=cl((p-c.end)/c.M,0,1)}want(wa,true);if(n&&(i>0||p>.12||tm>9))want(wb);if(wm>.6&&!got(wb))want(wb,true);}else{const t=pageTarget();wa=t[0];pos=t[1];if(!META[wa])wa=HOME;want(wa,true)}
 if(Z.a===null){const s=got(wa)?wa:null;if(!s)return;Z.a=s;birth[s]=birth[s]===undefined?0:birth[s]}
 const dom=wm>.5?wb:wa;
 if(Z.run){/* a flow that runs by itself: to a project that was pointed at, or after a jump */Z.m+=dt/(dom===Z.b?1.5:.55);if(Z.m>=1){Z.a=Z.b;Z.b=null;Z.m=0;Z.run=false}}
 if(!Z.run){if(film&&(Z.a===wa||Z.a===wb)&&got(wa)){let m=wb&&got(wb)?wm:0;/* scroll in charge */const cur=Z.a===wa?(Z.b===wb?Z.m:0):1;const d=m-cur;m=cur+d*(1-Math.exp(-dt*(Math.abs(d)>.25?9:24)));if(Math.abs(wm-m)<.002)m=wb&&got(wb)?wm:0;Z.a=wa;Z.b=wb;Z.m=m;if(m>=.999){Z.a=wb;Z.b=null;Z.m=0}}
  else if(Z.a!==dom&&got(dom)){Z.b=dom;Z.m=0;Z.run=true}else if(!film){Z.b=null;Z.m=0}}
 const A=got(Z.a),B=Z.b?got(Z.b):null;if(!A){Z.a=null;Z.run=false;return}const mix=B?(Z.run?Z.m*Z.m*(3-2*Z.m)*.35+Z.m*.65:Z.m):0;tidy([Z.a,Z.b,wa,wb,CH[0].s].filter(Boolean));
 if(birth[Z.a]===undefined)birth[Z.a]=1;if(birth[Z.a]<1)birth[Z.a]=Math.min(1,birth[Z.a]+dt/4.6);const bi=birth[Z.a];
 const cA=BYS[Z.a],cB=Z.b&&BYS[Z.b];
 /* the camera */
 let goal;if(film){const f=x=>BYS[x]?camOf(BYS[x],p):gen(x);goal=Z.b?lerpC(f(Z.a),f(Z.b),st(.06,.94,mix)):f(Z.a);goal.d*=1+.42*Math.sin(Math.PI*mix);goal.el+=5*Math.sin(Math.PI*mix)}else{const g={...gen(Z.b||Z.a)};g.sx=pos.sx;g.sy=pos.sy;g.d*=pos.k;goal=g}
 if(!cam)cam=goal;else cam=lerpC(cam,goal,1-Math.exp(-dt*(film&&!Z.run?11:2.7)));let ca=cam;
 /* the real picture */
 const T_=R.s===Z.a&&photo[Z.a]&&photo[Z.a].t;if(R.dir>0&&(Math.abs(y-R.y)>innerHeight*.07||R.s!==Z.a)){R.dir=-1;lab()}if(R.dir>0){if(T_)R.t=Math.min(1,R.t+dt/3)}else if(R.t>0){R.t=Math.max(0,R.t-dt/1.1);if(R.t===0)R.s=null}
 const rk=R.t>0&&cA&&cA.C?st(0,.42,R.t):0,PH=T_?st(.46,1,R.t):0,PC=T_?st(.22,.46,R.t):0,lock=1-rk;if(rk>0)ca=lerpC(cam,cA.C,rk);
 /* the hand */
 if(!P.drag){P.yaw+=P.vy;P.vy*=Math.exp(-dt*3.2);const k=film&&mix<=0&&!R.t?.12:1.6;P.yaw*=Math.exp(-dt*k);P.pit*=Math.exp(-dt*(k+.3))}
 const px=P.x,py=P.y;P.x+=(P.tx-P.x)*(1-Math.exp(-dt*10));P.y+=(P.ty-P.y)*(1-Math.exp(-dt*10));const vx=(P.x-px)/Math.max(dt,.004),vy=(P.y-py)/Math.max(dt,.004);P.vx+=(vx-P.vx)*(1-Math.exp(-dt*7));P.vv+=(vy-P.vv)*(1-Math.exp(-dt*7));const sp=Math.min(1,Math.hypot(P.vx*innerWidth/innerHeight,P.vv)/1.5);P.sp+=(sp-P.sp)*(1-Math.exp(-dt*(sp>P.sp?10:1.5)));
 P.on+=((P.ton&&!(P.drag&&P.mv>8)&&bi>=1?1:0)*lock-P.on)*(1-Math.exp(-dt*5));
 const M=mob(),drift=Math.sin(tm*.11)*3.2+Math.sin(tm*.047+1)*2.2,spin=film?0:tm*5;const nar=M?1.30+(1-cl(innerWidth/innerHeight,.4,1))*.75:1,d=ca.d*mx(1,nar,lock);
 const az=(ca.az+(drift+P.yaw+P.x*3.4+spin+(cA&&cA.city&&film?tm*1.1:0))*lock)*D2,el=cl(ca.el+(Math.sin(tm*.083)*.9+P.pit-P.y*1.8)*lock,-6,80)*D2;
 const eye=[ca.q[0]+Math.sin(az)*Math.cos(el)*d,ca.q[1]+Math.sin(el)*d,ca.q[2]+Math.cos(az)*Math.cos(el)*d];let fov=ca.f;const asp=innerWidth/innerHeight;if(asp>16/9&&rk>0)fov=mx(ca.f,2*Math.atan(Math.tan(ca.f*D2/2)*(16/9)/asp)/D2,rk);
 const nOf=x=>BYS[x]&&film?trk(BYS[x].night,p-BYS[x].t):x==='city'?.8+.2*Math.sin(tm*.2):.5+.5*Math.sin(tm*.25-1.2),oOf=x=>BYS[x]&&film?trk(BYS[x].open,p-BYS[x].t):0;const nA=nOf(Z.a),nB=Z.b?nOf(Z.b):nA,nt=mx(nA,nB,mix),oA=oOf(Z.a)*lock,oB=Z.b?oOf(Z.b):0;
 for(let k=pulses.length;k--;){pulses[k][3]+=dt;if(pulses[k][3]>3.4)pulses.splice(k,1)}
 /* behind long text the model steps back a little */dimv+=((film?1:M?.5:.9)-dimv)*(1-Math.exp(-dt*3));
 const lk=cA||{},b1=lk.b1||[.022,.027,.034],nB1=[.010,.014,.026];E.sub=Q.sub;E.part=Q.part;
 const sx=(M?0:ca.sx)*lock,sy=(M?(film?.20:ca.sy*.6):ca.sy)*lock;
 E.render({a:A,b:B,mix,time:tm,eye,at:ca.q,fov,shift:[sx,sy],qa:{night:nA,open:oA},qb:{night:nB,open:oB},nt,birth:bi,lens:[P.x,P.y,M?.34:.30,P.on],stir:P.sp*P.on,vel:[P.vx*.016,P.vv*.016],jit:loose*.075*lock,pulses,birds:(lk.birds===undefined?.8:lk.birds)*(1-PH),motes:.9,ap:0,max:mx(1.12,16,PC),min:mx(.68,1.3,PC),gain:mx(mx(1.5,1.16,nt),1,PC),focus:d,photo:T_,ph:PH,pc:PC,phz:1,fade:dimv,zn:Math.max(.02,d-1.15),zf:d+1.25,bloom:.11+.05*nt,edl:.55,b0:[mx(.0034,.0016,nt),mx(.0048,.0022,nt),mx(.0068,.0045,nt)],b1:b1.map((v,k)=>mx(v,nB1[k],nt)),hz:.40,hot:Z.a==='city'&&hot>=0&&mix===0?hot+1:-1,sunDir:lk.sunDir});
 city(Z.a==='city'&&mix===0&&film&&!(P.drag&&P.mv>8));ui(p,film,mix,nt,PH,A,oA,bi)}
let calm=0,cvT=0,cvd=false,dimv=1,capI=-2,hs='',ns='';
function ui(p,film,mix,nt,ph,A,ex,bi){let k=-1;for(let i=0;i<CH.length;i++){const x=CH[i],a=i?x.t-.5*CH[i-1].M:-1,b=i===CH.length-1?1e9:x.end+.5*x.M;if(p>=a&&p<b)k=i}/* the first building has two captions: the title, then its own window */const h=CH[0].hero||0;if(k>=0)k=k===0&&p<h?0:k+1;
 if(k!==capI){capI=k;caps.forEach((e,i)=>e.classList.toggle('on',i===k));if(k>=0)stage.classList.toggle('rt',caps[k].classList.contains('rt'));skp&&skp.classList.toggle('on',k>0&&k<caps.length-1);k>0&&window.AL_LOOK&&AL_LOOK(k<=CH.length&&CH[k-1]?CH[k-1].s:null)}if(!film)return;stage.style.setProperty('--ph',ph.toFixed(3));
 const nm=x=>(BYS[x]||{}).name||x,s=mix>0&&Z.b?nm(mix>.5?Z.b:Z.a)+(mix>.5?', gathering':', letting go'):ph>.5?'Rendered view of the same model':bi<1?'Scanning':Z.a==='city'?META.city.plots.length+' buildings, one city':ex>.3?'Opened, storey by storey':hour(nt);if(s!==hs){hs=s;hud.textContent=s}
 const m=(bi<1?Math.floor(bi*A.m.n):A.n).toLocaleString('en')+' points';if(m!==ns){ns=m;hudn.textContent=m}
 if(hint)hint.classList.toggle('on',P.used===0&&p<1.2&&bi>=1&&ph<.1)}
/* the city: the plot under the pointer shows its name */
function city(on){if(!on){if(hot!==-1){hot=-1;stage.classList.remove('pk')}tip.classList.remove('on');return}const m=META.city,a=innerWidth/innerHeight;let best=-1,bd=1e9;if(P.ton||mob())m.plots.forEach((g,i)=>{const s=E.project([g[0],(g[2]||0)*.5,g[1]]);if(s[2]<=0)return;const d=Math.hypot((s[0]-P.tx)*a,s[1]-P.ty),r=m.pr*E.P[5]/s[2];if(d<r*1.05&&d<bd){bd=d;best=i}});hot=best;stage.classList.toggle('pk',best>=0);if(best<0){tip.classList.remove('on');return}
 const g=m.plots[best],s=E.project([g[0],(g[2]||0)+.05,g[1]]);if(tip.dataset.s!==g[3]){tip.dataset.s=g[3];const b=(window.BY||{})[g[3]]||{};tip.innerHTML='<b></b><span></span>';tip.firstChild.textContent=b.t||g[3];tip.lastChild.textContent=(b.l||'')+(b.y?' · '+b.y:'')}tip.style.transform=`translate(${((s[0]*.5+.5)*innerWidth).toFixed(1)}px,${((.5-s[1]*.5)*innerHeight).toFixed(1)}px) translate(-50%,-100%)`;tip.classList.add('on')}
const fallback=()=>{sec.classList.add('flat');sec.style.height='';cv.style.display='none';E=null};
const API=window.AL_STORY={start(){if(RM)return fallback();try{E=window.AL_CLOUD.make(cv,{keep:!!window.AL_TESTC})}catch(e){console.warn(e);E=null}if(!E)return fallback();API.E=E;if(typeof DecompressionStream==='undefined')return fallback();fit();addEventListener('resize',fit);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});want(CH[0].s,true)},frame,Q,ready:()=>ready,LEN,CH,
 /* another part of the page points at a project (null: nothing) */
 hover(s,cfg){H.s=s&&META[s]?s:null;H.cfg=cfg;if(H.s)want(s,true)},real,set(p){pS=p},birth,P,photo,cloud,pulses,Z,R,META}})();
