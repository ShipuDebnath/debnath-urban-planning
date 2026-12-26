/* Procedural design-visualisation sheets: renders and drawings for every project, as SVG. Deterministic per project. */
(function(){
let VZ=0;
const mb=a=>function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hs=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const n=v=>Math.round(v*10)/10;
const L='#8fd2ff',DIM='rgba(143,210,255,.32)',FA='rgba(143,210,255,.12)',AC='#ff6a3d',GR='#6fd0a0',YE='#ffd166',WH='#ecebe5';
const pth=(pts,close)=>'M'+pts.map(p=>n(p[0])+' '+n(p[1])).join('L')+(close?'Z':'');
const T=(x,y,t,o={})=>`<text x="${n(x)}" y="${n(y)}" fill="${o.f||DIM}" font-size="${o.s||10}" font-family="IBM Plex Mono,monospace" letter-spacing=".08em"${o.a?` text-anchor="${o.a}"`:''}>${t}</text>`;
const north=(x,y)=>`<g transform="translate(${x} ${y})"><circle r="16" fill="none" stroke="${DIM}"/><path d="M0 -13 L6 8 L0 4 L-6 8Z" fill="${L}"/>${T(0,-20,'N',{a:'middle',f:L})}</g>`;
const scalebar=(x,y)=>`<g>${[0,1,2,3].map(i=>`<rect x="${x+i*22}" y="${y}" width="22" height="5" fill="${i%2?'none':L}" stroke="${L}" stroke-width=".8"/>`).join('')}${T(x,y+16,'0')}${T(x+88,y+16,'50 m',{a:'end'})}</g>`;
function blob(cx,cy,r,R,amp,k=48){const a1=R()*6,a2=R()*6,pts=[];for(let i=0;i<k;i++){const a=i/k*Math.PI*2;const rr=r*(1+Math.sin(a*3+a1)*amp+Math.sin(a*5+a2)*amp*.5);pts.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.72])}return pth(pts,1)}
function person(x,y,h,f){const w=h*.28;return `<g fill="${f}"><circle cx="${n(x)}" cy="${n(y-h*.9)}" r="${n(h*.1)}"/><rect x="${n(x-w/2)}" y="${n(y-h*.8)}" width="${n(w)}" height="${n(h*.8)}" rx="${n(w*.4)}"/></g>`}
function tree(x,y,s,c1,c2){return `<rect x="${n(x-2*s)}" y="${n(y-30*s)}" width="${n(4*s)}" height="${n(30*s)}" fill="#2a2018"/><circle cx="${n(x)}" cy="${n(y-44*s)}" r="${n(22*s)}" fill="${c1}"/><circle cx="${n(x-12*s)}" cy="${n(y-34*s)}" r="${n(15*s)}" fill="${c2}"/><circle cx="${n(x+13*s)}" cy="${n(y-36*s)}" r="${n(16*s)}" fill="${c1}"/>`}
const PAL=[['#1b2646','#6f5f95','#f5ae7d'],['#8fc3e8','#cfe3ee','#f1efe4'],['#0b1530','#35558a','#f0a98c'],['#5fa7b0','#f1cf9c','#f7b87e'],['#cfd8dc','#e8ece9','#f6f4ee'],['#080d1c','#1a2a50','#3a5a8c']];
function sky(id,p){return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset=".6" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/></linearGradient>`}
function win(x,y,w,h,cols,rows,R,lit,dark){let o='';const cw=w/cols,rh=h/rows;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const on=R()<lit;o+=`<rect x="${n(x+c*cw+cw*.15)}" y="${n(y+r*rh+rh*.18)}" width="${n(cw*.7)}" height="${n(rh*.6)}" fill="${on?(dark?'#ffd38a':'#fff3d6'):(dark?'#1c2a44':'#4d6478')}" opacity="${on?.95:.8}"/>`}return o}

/* ---------- renders ---------- */
function renderA(p,R,alt){const u=++VZ,pi=(p.h+(alt?3:0))%PAL.length,pal=PAL[pi],dark=pi===0||pi===2||pi===5;
 const tall=p.sh===2,bw=tall?150:300+R()*200,bh=tall?320:110+R()*90,x0=400-bw/2+(R()-.5)*80,gy=400;
 let s=`<defs>${sky('vzs'+u,pal)}<linearGradient id="w${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark?'#2a3a5c':'#5d7f8f'}"/><stop offset="1" stop-color="${dark?'#0c1222':'#2d434d'}"/></linearGradient></defs>
 <rect width="800" height="${gy}" fill="url(#vzs${u})"/><circle cx="${n(150+R()*500)}" cy="${n(120+R()*120)}" r="${dark?18:40}" fill="${dark?'#f3efe0':'#fff6dc'}" opacity="${dark?.8:.55}"/>`;
 for(let i=0;i<24;i++){const w=20+R()*50,h=30+R()*110;s+=`<rect x="${n(i*34-10)}" y="${n(gy-h)}" width="${n(w)}" height="${n(h)}" fill="${pal[0]}" opacity="${n(.25+R()*.3)}"/>`}
 s+=`<rect y="${gy}" width="800" height="160" fill="url(#w${u})"/>`;
 const bld=(flip)=>{let b='';const sd=tall?40:60;b+=`<polygon points="${n(x0+bw)},${n(gy-bh)} ${n(x0+bw+sd)},${n(gy-bh-sd*.35)} ${n(x0+bw+sd)},${n(gy-sd*.35)} ${n(x0+bw)},${gy}" fill="${dark?'#1a2236':'#7d8890'}"/>`;
  b+=`<rect x="${n(x0)}" y="${n(gy-bh)}" width="${n(bw)}" height="${n(bh)}" fill="${dark?'#273249':'#a9b3b8'}"/>`;
  b+=win(x0+8,gy-bh+10,bw-16,bh-20,tall?6:Math.round(bw/28),tall?18:Math.max(2,Math.round(bh/36)),R,dark?.45:.15,dark);
  if(p.sh===1||p.sh===3){b+=`<rect x="${n(x0+bw*.15)}" y="${n(gy-bh-46)}" width="${n(bw*.6)}" height="46" fill="${p.sh===1?'#8a5d3b':'#b9b6ae'}"/>`+win(x0+bw*.15+6,gy-bh-40,bw*.6-12,30,8,1,R,dark?.6:.3,dark)}
  if(p.sh===5)for(let i=0;i<Math.round(bw/40);i++)b+=`<polygon points="${n(x0+i*40)},${n(gy-bh)} ${n(x0+i*40)},${n(gy-bh-24)} ${n(x0+i*40+40)},${n(gy-bh)}" fill="${dark?'#3a4660':'#6d7882'}"/>`;
  if(p.sh===6){let d=`M${n(x0-20)} ${n(gy-bh)}`;for(let x=0;x<=bw+40;x+=20)d+=`L${n(x0-20+x)} ${n(gy-bh-14-Math.sin(x/40)*12)}`;b+=`<path d="${d}L${n(x0+bw+20)} ${n(gy-bh)}Z" fill="#b07a4a"/>`}
  if(p.sh===4)b+=`<rect x="${n(x0+bw*.48)}" y="${n(gy-bh+8)}" width="8" height="${n(bh-8)}" fill="#ffd27a"/>`;
  b+=`<rect x="${n(x0-14)}" y="${n(gy-bh-6)}" width="${n(bw+28)}" height="7" fill="${dark?'#0d1220':'#3f3e3b'}"/>`;return b};
 const B=bld();s+=`<g>${B}</g><g transform="translate(0 ${2*gy}) scale(1 -1)" opacity=".18">${B}</g>`;
 for(let i=0;i<14;i++)s+=`<rect x="${n(R()*800)}" y="${n(gy+6+R()*150)}" width="${n(30+R()*120)}" height="1.4" fill="#fff" opacity="${n(.05+R()*.12)}"/>`;
 [[60,gy+4,1.3],[740,gy+6,1.2],[x0-50,gy+2,.9]].forEach(t=>s+=tree(t[0],t[1],t[2],dark?'#132b22':'#4f7a45','#3d6538'));
 for(let i=0;i<7;i++)s+=person(x0+R()*bw,gy+2,16+R()*4,dark?'#05070d':'#1d1d1f');
 return s}
function renderU(p,R,alt){const u=++VZ,pi=(p.h+(alt?2:0))%PAL.length,pal=PAL[pi],dark=pi===0||pi===2||pi===5;
 if(alt){/* aerial */let s=`<defs>${sky('vzs'+u,pal)}</defs><rect width="800" height="560" fill="${dark?'#0c1424':'#cfd6d2'}"/>`;const P=(x,z)=>[400+(x-z)*.9,140+(x+z)*.45];
  s+=`<polygon points="${[P(-300,-300),P(300,-300),P(300,300),P(-300,300)].map(q=>q.map(n).join(',')).join(' ')}" fill="${dark?'#16223a':'#b9c2b8'}"/>`;
  s+=`<path d="${pth([P(-300,180),P(300,120),P(300,190),P(-300,250)],1)}" fill="${dark?'#173a5c':'#7fb1c4'}"/>`;
  const bl=[];for(let ix=-5;ix<=4;ix++)for(let iz=-5;iz<=2;iz++){if(R()<.12)continue;bl.push([ix*58,iz*58,40+R()*12,10+R()*(R()<.12?140:46),R()])}
  bl.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1]));
  bl.forEach(([x,z,w,h,r])=>{if(r<.1){s+=`<polygon points="${[P(x,z),P(x+w,z),P(x+w,z+w),P(x,z+w)].map(q=>q.map(n).join(',')).join(' ')}" fill="${GR}" opacity=".55"/>`;return}
   const q=(a,b,c)=>{const t=P(a,c);return[t[0],t[1]-b]};const top=[q(x,h,z),q(x+w,h,z),q(x+w,h,z+w),q(x,h,z+w)],lf=[q(x,0,z+w),q(x+w,0,z+w),q(x+w,h,z+w),q(x,h,z+w)],rt=[q(x+w,0,z),q(x+w,0,z+w),q(x+w,h,z+w),q(x+w,h,z)];
   const c=r>.85?AC:(dark?'#3a4a6a':'#e8e4dc');s+=`<path d="${pth(rt,1)}" fill="${dark?'#1c2740':'#a8afb0'}"/><path d="${pth(lf,1)}" fill="${dark?'#26324e':'#c9cdca'}"/><path d="${pth(top,1)}" fill="${c}"/>`;
   if(dark&&h>30)for(let k=0;k<h/12;k++)if(R()<.5)s+=`<rect x="${n(lf[0][0]+6+R()*30)}" y="${n(lf[0][1]-8-k*12+R()*2)}" width="3" height="3" fill="#ffd38a"/>`});
  return s}
 let s=`<defs>${sky('vzs'+u,pal)}</defs><rect width="800" height="560" fill="url(#vzs${u})"/>`;const VP=[400+(R()-.5)*80,290];
 const side=(x0,dir)=>{let t=0,o='';while(t<.86){const t1=t+.08+R()*.12,top=80+R()*120,lerp=(a,b,k)=>a+(b-a)*k;const tp=(k)=>[lerp(x0,VP[0],k),lerp(top,VP[1],k)],bt=(k)=>[lerp(x0,VP[0],k),lerp(560,VP[1],k)];
  const q=[tp(t),tp(t1),bt(t1),bt(t)];const shade=dark?['#1a2440','#232f50','#2c3a5e'][(R()*3)|0]:['#c8b8a0','#b7c2bb','#d6cfc2'][(R()*3)|0];o+=`<path d="${pth(q,1)}" fill="${shade}" stroke="${dark?'#0b1020':'#9a948a'}" stroke-width=".6"/>`;
  for(let f=1;f<7;f++){const k=f/7;const a=[lerp(q[0][0],q[3][0],k),lerp(q[0][1],q[3][1],k)],b=[lerp(q[1][0],q[2][0],k),lerp(q[1][1],q[2][1],k)];o+=`<path d="M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}" stroke="${dark?'#ffd38a':'#6d7880'}" stroke-opacity="${dark?.35:.4}" stroke-width="${n(2*(1-t))}" stroke-dasharray="${n(8*(1-t))} ${n(6*(1-t))}"/>`}
  t=t1}return o};
 s+=side(-60,1)+side(860,-1);
 s+=`<path d="${pth([[120,560],[680,560],VP],1)}" fill="${dark?'#141a26':'#8b8a84'}"/><path d="${pth([[300,560],[500,560],VP],1)}" fill="${dark?'#1b2433':'#a7a49b'}"/><path d="M400 560 L${n(VP[0])} ${n(VP[1])}" stroke="${AC}" stroke-width="2" stroke-dasharray="14 10"/>`;
 for(let i=0;i<7;i++){const k=i/8,x=120+(VP[0]-120)*k,y=560+(VP[1]-560)*k;s+=tree(x-20*(1-k),y,1.4*(1-k)+.15,dark?'#132b22':'#557b48','#456a3c');const x2=680+(VP[0]-680)*k;s+=tree(x2+20*(1-k),y,1.4*(1-k)+.15,dark?'#132b22':'#557b48','#456a3c')}
 for(let i=0;i<16;i++){const k=R()*.8,x=300+(VP[0]-300)*k+R()*200*(1-k),y=560+(VP[1]-560)*k;s+=person(x,y,46*(1-k)+4,dark?'#05070d':'#2a2a2c')}
 return s}
function renderL(p,R,alt){const u=++VZ,pi=(p.h+(alt?1:0))%PAL.length,pal=alt?['#6b8fb0','#e8c79a','#f2a36b']:PAL[pi],dark=!alt&&(pi===0||pi===2||pi===5);
 let s=`<defs>${sky('vzs'+u,pal)}<linearGradient id="wt${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark?'#2d4a6a':'#8fb7c2'}"/><stop offset="1" stop-color="${dark?'#0e1a2a':'#3f6a78'}"/></linearGradient></defs><rect width="800" height="560" fill="url(#vzs${u})"/>`;
 const hills=[[dark?'#1c2a44':'#a9bcae',260],[dark?'#16243a':'#7f9c84',310],[dark?'#10202c':'#5b7d5c',360]];
 hills.forEach(([c,y],i)=>{let d=`M0 ${y}`;for(let x=0;x<=800;x+=40)d+=`L${x} ${n(y-30-Math.sin(x/120+i*2+R())*28-R()*10)}`;s+=`<path d="${d}L800 560L0 560Z" fill="${c}"/>`});
 s+=`<rect y="400" width="800" height="160" fill="url(#wt${u})"/>`;
 for(let i=0;i<18;i++)s+=`<rect x="${n(R()*800)}" y="${n(405+R()*150)}" width="${n(30+R()*140)}" height="1.4" fill="#fff" opacity="${n(.06+R()*.14)}"/>`;
 const fc=alt?['#c8642e','#e3a23b','#9b4a2a','#d9822b']:(dark?['#173426','#1f4231']:['#4f7a45','#6d9a52','#3d6538','#86a85c']);
 for(let i=0;i<26;i++){const x=R()*800,y=380+R()*30;s+=tree(x,y,.5+R()*.7,fc[i%fc.length],fc[(i+1)%fc.length])}
 s+=`<path d="M-10 520 C 200 470, 320 540, 520 470 S 760 430, 820 450" stroke="${dark?'#c9b98f':'#e9dcc0'}" stroke-width="10" fill="none" opacity=".8"/>`;
 for(let i=0;i<9;i++){const x=80+R()*640;s+=person(x,470+Math.sin(x/90)*14+30,14,dark?'#05070d':'#1d1d1f')}
 [[40,560,2],[770,560,1.8]].forEach(t=>s+=tree(t[0],t[1],t[2],fc[0],fc[1%fc.length]));
 return s}

/* ---------- drawings ---------- */
function gridLines(){let o='';for(let x=0;x<=800;x+=40)o+=`<path d="M${x} 0V560" stroke="${L}" stroke-opacity=".05"/>`;for(let y=0;y<=560;y+=40)o+=`<path d="M0 ${y}H800" stroke="${L}" stroke-opacity=".05"/>`;return o}
function contours(R,cx,cy,k,r0,step){let o='';for(let i=0;i<k;i++)o+=`<path d="${blob(cx,cy,r0+i*step,R,.09)}" fill="none" stroke="${L}" stroke-opacity="${n(.12+(i%5===0?.18:0))}"/>`;return o}
const G={};
G.site=(p,R)=>{let s=contours(R,380+R()*60,280,12,40,26);const bx=300+R()*80,by=200+R()*40,w=p.sh===2?90:180+R()*90,h=p.sh===2?90:90+R()*60,ang=(R()-.5)*24;
 s+=`<path d="${pth([[bx-70,by-60],[bx+w+60,by-80],[bx+w+90,by+h+50],[bx+w*.3,by+h+90],[bx-90,by+h+30]],1)}" fill="none" stroke="${AC}" stroke-dasharray="8 5"/>`;
 s+=`<g transform="rotate(${n(ang)} ${n(bx+w/2)} ${n(by+h/2)})"><rect x="${n(bx)}" y="${n(by)}" width="${n(w)}" height="${n(h)}" fill="${FA}" stroke="${WH}" stroke-width="1.6"/><rect x="${n(bx+w*.2)}" y="${n(by+h*.2)}" width="${n(w*.45)}" height="${n(h*.6)}" fill="rgba(143,210,255,.22)" stroke="${L}"/>${T(bx+w/2,by+h/2+4,'BUILDING',{a:'middle',f:WH})}</g>`;
 s+=`<path d="M0 ${n(420+R()*40)} C 200 ${n(380)}, ${n(bx-40)} ${n(by+h+120)}, ${n(bx+w/2)} ${n(by+h+10)}" fill="none" stroke="${L}" stroke-width="10" stroke-opacity=".25"/>`;
 for(let i=0;i<46;i++){const x=40+R()*560,y=60+R()*400;if(x>bx-30&&x<bx+w+30&&y>by-30&&y<by+h+30)continue;const r=4+R()*8;s+=`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="rgba(111,208,160,.18)" stroke="${GR}" stroke-opacity=".7"/>`}
 s+=T(bx-60,by-70,'PLOT BOUNDARY',{f:AC})+T(40,470,'ACCESS')+north(720,70)+scalebar(40,500);return s};
G.plan=(p,R)=>{const x=110,y=90,w=520,h=320;let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${FA}" stroke="${WH}" stroke-width="4"/>`;
 const vx=[x],hy=[y];let cx=x;while(cx<x+w-90){cx+=90+R()*90;if(cx<x+w-60)vx.push(cx)}vx.push(x+w);let cy=y;while(cy<y+h-90){cy+=100+R()*80;if(cy<y+h-70)hy.push(cy)}hy.push(y+h);
 vx.slice(1,-1).forEach(v=>{s+=`<path d="M${n(v)} ${y}V${y+h}" stroke="${WH}" stroke-width="1.6"/>`;hy.slice(0,-1).forEach((hh,i)=>{const dy=hh+20+R()*30;s+=`<rect x="${n(v-2)}" y="${n(dy)}" width="4" height="24" fill="#07101a"/><path d="M${n(v)} ${n(dy)} A24 24 0 0 1 ${n(v+24)} ${n(dy+24)}" fill="none" stroke="${DIM}"/>`})});
 hy.slice(1,-1).forEach(hh=>s+=`<path d="M${x} ${n(hh)}H${x+w}" stroke="${WH}" stroke-width="1.6"/>`);
 for(let i=x+40;i<x+w;i+=80)for(let j=y+40;j<y+h;j+=80)s+=`<rect x="${i-3}" y="${j-3}" width="6" height="6" fill="${L}"/>`;
 const ty=p.ty.toLowerCase();const names=/house|housing|apartment|residential/.test(ty)?['ENTRANCE','LIVING','KITCHEN','DINING','BEDROOM','STUDY','BATH','TERRACE','STORE']:/library/.test(ty)?['ENTRANCE','READING ROOM','STACKS','CAFÉ','STUDY','CHILDREN','EVENTS','OFFICE','STORE']:/school|lab|education/.test(ty)?['ENTRANCE','CLASSROOM','HALL','LIBRARY','STAFF','DINING','LAB','WORKSHOP','STORE']:/hotel|hospitality|restaurant/.test(ty)?['LOBBY','RESTAURANT','BAR','KITCHEN','LOUNGE','ROOMS','SPA','OFFICE','STORE']:/clinic|health/.test(ty)?['RECEPTION','CAFÉ','TREATMENT','CONSULT','COURT','STAFF','WAITING','STORE','WC']:['ENTRANCE','HALL','STUDIO','WORKSHOP','CAFÉ','MEETING','OFFICE','STORE','WC'];let ni=(R()*6)|0;
 for(let i=0;i<vx.length-1;i++)for(let j=0;j<hy.length-1;j++){const cx2=(vx[i]+vx[i+1])/2,cy2=(hy[j]+hy[j+1])/2;s+=T(cx2,cy2,names[ni++%names.length],{a:'middle',f:L})+T(cx2,cy2+13,n((vx[i+1]-vx[i])*(hy[j+1]-hy[j])/180)+' m²',{a:'middle',s:9})}
 s+=`<path d="M${x} ${y+h+30}H${x+w}M${x} ${y+h+24}v12M${x+w} ${y+h+24}v12" stroke="${DIM}"/>`+T(x+w/2,y+h+48,n(w/10)+'.0 m',{a:'middle'});
 s+=`<path d="M${x+w/2-30} ${y+h}l30 34l30 -34" fill="none" stroke="${AC}"/>`+T(x+w/2,y+h+70,'MAIN ENTRANCE',{a:'middle',f:AC})+north(720,70);return s};
G.section=(p,R)=>{const gy=430;let s=`<path d="M40 ${gy}H760" stroke="${WH}" stroke-width="2"/>`;for(let i=40;i<760;i+=14)s+=`<path d="M${i} ${gy}l-10 14" stroke="${DIM}"/>`;
 const tall=p.sh===2,fl=tall?14:(p.sh===4?1:2+((R()*2)|0)),fh=tall?24:(p.sh===4?220:60),w=tall?160:520,x=400-w/2;
 for(let f=0;f<=fl;f++){const y=gy-f*fh;s+=`<rect x="${x-6}" y="${y-5}" width="${w+12}" height="5" fill="${WH}"/>`;if(f<fl){for(let c=0;c<=4;c++)s+=`<path d="M${n(x+c*w/4)} ${y-5}V${y-fh}" stroke="${L}" stroke-width="2"/>`;if(!tall&&R()<.8)for(let k=0;k<3;k++)s+=person(x+30+R()*(w-60),y-5,26,DIM)}}
 const top=gy-fl*fh-5;
 if(p.sh===1)s+=`<path d="M${x-30} ${top+6}L${x+w+30} ${top-30}l0 -8L${x-30} ${top-2}Z" fill="${WH}"/>`;
 else if(p.sh===5)for(let i=0;i<8;i++)s+=`<path d="M${n(x+i*w/8)} ${top}V${top-36}L${n(x+(i+1)*w/8)} ${top}" fill="none" stroke="${WH}" stroke-width="2"/>`;
 else if(p.sh===6){let d=`M${x-20} ${top}`;for(let k=0;k<=w+40;k+=10)d+=`L${x-20+k} ${n(top-40-Math.sin(k/60)*26)}`;s+=`<path d="${d}" fill="none" stroke="${WH}" stroke-width="3"/>`}
 else if(p.sh===4)s+=`<path d="M${x} ${gy}V${top-20}L${x+w} ${top-90}V${gy}" fill="none" stroke="${WH}" stroke-width="3"/><rect x="${x+w/2-6}" y="${top-60}" width="12" height="${gy-top+40}" fill="rgba(255,210,122,.3)"/>`;
 else if(p.sh===3)s+=`<rect x="${x+w*.3}" y="${top-70}" width="${w*.8}" height="70" fill="none" stroke="${WH}" stroke-width="2"/>`;
 s+=`<path d="M${x+w/2-80} ${top-90}l40 50M${x+w/2-40} ${top-100}l40 50" stroke="${YE}" stroke-dasharray="4 4"/>`+T(x+w/2-110,top-100,'DAYLIGHT',{f:YE});
 s+=`<path d="M${x+w+40} ${gy}V${top}" stroke="${DIM}"/>`+T(x+w+48,(gy+top)/2,'+'+n((gy-top)/20)+' m');
 s+=T(x+w+48,gy+4,'±0.00')+T(60,gy+30,'NATURAL VENTILATION →',{f:L})+`<path d="M60 ${gy-40}C 200 ${gy-90}, 500 ${gy-90}, 740 ${gy-40}" fill="none" stroke="${L}" stroke-opacity=".5" stroke-dasharray="3 6"/>`;return s};
G.elev=(p,R)=>{const gy=440,tall=p.sh===2,w=tall?180:600,h=tall?360:160+R()*80,x=400-w/2;let s=`<path d="M30 ${gy}H770" stroke="${WH}" stroke-width="2"/>`;
 s+=`<rect x="${x}" y="${gy-h}" width="${w}" height="${h}" fill="${FA}" stroke="${WH}" stroke-width="1.6"/>`;
 const cols=tall?6:Math.round(w/40),rows=tall?16:Math.round(h/44);for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const cw=w/cols,rh=h/rows;s+=`<rect x="${n(x+c*cw+cw*.18)}" y="${n(gy-h+r*rh+rh*.2)}" width="${n(cw*.64)}" height="${n(rh*.55)}" fill="${R()<.2?'rgba(255,211,138,.4)':'none'}" stroke="${L}" stroke-width=".8"/>`}
 for(let c=0;c<=cols;c+=tall?2:3)s+=`<path d="M${n(x+c*w/cols)} ${gy-h}V${gy}" stroke="${L}" stroke-width="2"/>`;
 s+=`<rect x="${x-12}" y="${gy-h-8}" width="${w+24}" height="8" fill="${WH}"/>`;
 [0,h/2,h].forEach(v=>s+=`<path d="M${x+w+16} ${n(gy-v)}h40" stroke="${DIM}"/>`+T(x+w+60,gy-v+4,(v?'+':'±')+n(v/16)+'.'+(v?'40':'00')));
 for(let i=0;i<5;i++)s+=person(x+40+R()*(w-80),gy,30,DIM);s+=tree(x-40,gy,1.1,'none','none').replace(/fill="none"/g,`fill="none" stroke="${GR}"`);
 s+=T(x,gy+26,'MATERIALS · '+(p.sh===5?'RECLAIMED BRICK / STEEL':p.sh===1?'LARCH / GLASS / CONCRETE':'TIMBER / GLASS / CONCRETE'));return s};
G.axo=(p,R)=>{const ox=400,oy=p.sh===2?400:300,sc=p.sh===2?6:6.6;const P=(a,b,c)=>[ox+(a-c)*.866*sc,oy+(a+c)*.5*sc-b*sc];let bx=[];
 if(p.sh===2){let y=0;[[14,26,14],[11,12,11],[8,8,8]].forEach(([w,h,d],i)=>{bx.push([-w/2+i,y,-d/2,w,h,d,i===2]);y+=h})}
 else{bx.push([-24,0,-14,48,2,28,0]);const k=2+((R()*3)|0);for(let i=0;i<k;i++){const w=10+R()*16,d=8+R()*12;bx.push([-22+R()*(44-w),2,-12+R()*(24-d),w,4+R()*10*(p.sh===4?2.4:1),d,i===0])}}
 bx.sort((a,b)=>(a[0]+a[2]+a[1]*.01)-(b[0]+b[2]+b[1]*.01));let s='';
 const face=(pts,f)=>`<path d="${pth(pts,1)}" fill="${f}" stroke="${L}" stroke-width="1"/>`;
 bx.forEach(([x,y,z,w,h,d,hl])=>{s+=face([P(x+w,y,z),P(x+w,y,z+d),P(x+w,y+h,z+d),P(x+w,y+h,z)],hl?'rgba(255,106,61,.35)':'rgba(143,210,255,.2)')+face([P(x,y,z+d),P(x+w,y,z+d),P(x+w,y+h,z+d),P(x,y+h,z+d)],hl?'rgba(255,106,61,.22)':'rgba(143,210,255,.1)')+face([P(x,y+h,z),P(x+w,y+h,z),P(x+w,y+h,z+d),P(x,y+h,z+d)],hl?'rgba(255,106,61,.5)':'rgba(143,210,255,.32)')});
 for(let i=0;i<14;i++){const a=-30+R()*60,c=-20+R()*40;const q=P(a,0,c);if(Math.abs(a)<24&&Math.abs(c)<14)continue;s+=`<ellipse cx="${n(q[0])}" cy="${n(q[1]-6)}" rx="7" ry="9" fill="rgba(111,208,160,.25)" stroke="${GR}"/>`}
 s+=T(60,470,'1  STRUCTURE',{f:L})+T(60,488,'2  ENVELOPE',{f:L})+T(60,506,'3  HIGHLIGHTED VOLUME',{f:AC});return s};
G.concept=(p,R)=>{const w=['SITE','LIGHT','STRUCTURE','WATER','COMMUNITY','MATERIAL','MOVEMENT','CLIMATE'];const i1=p.h%8;let i2=(p.h>>>3)%8;if(i2===i1)i2=(i1+1)%8;let i3=(p.h>>>6)%8;while(i3===i1||i3===i2)i3=(i3+1)%8;const a=w[i1],b=w[i2],c=w[i3];
 let s=`<circle cx="300" cy="230" r="130" fill="rgba(143,210,255,.08)" stroke="${L}"/><circle cx="470" cy="230" r="130" fill="rgba(255,106,61,.08)" stroke="${AC}"/><circle cx="385" cy="360" r="130" fill="rgba(111,208,160,.08)" stroke="${GR}"/>`;
 s+=T(250,190,a,{f:L,s:13})+T(470,190,b,{f:AC,s:13})+T(385,430,c,{f:GR,s:13,a:'middle'})+T(385,280,'THE IDEA',{a:'middle',f:WH,s:12});
 s+=`<path d="M120 480 C 240 430, 520 520, 680 440" fill="none" stroke="${WH}" stroke-dasharray="5 5"/><path d="M672 436l10 4l-8 8" fill="none" stroke="${WH}"/>`+T(120,510,(p.sum.length>70?p.sum.slice(0,68)+'…':p.sum).toUpperCase(),{s:9});return s};
G.master=(p,R,lu)=>{let s='';const x0=60,y0=70,cw=78,rh=72,cols=8,rows=5;s+=`<path d="M40 ${n(380+R()*40)} C 260 ${n(330+R()*40)}, 520 ${n(470)}, 760 ${n(400+R()*30)}" stroke="${lu?'#2c6c8a':'rgba(53,197,192,.45)'}" stroke-width="34" fill="none"/>`;
 const uses=[['#e8b24a','RESIDENTIAL'],['#ff6a3d','MIXED USE'],['#8fd2ff','CIVIC'],['#6fd0a0','GREEN SPACE'],['#b59cff','WORKSPACE']];
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const x=x0+i*cw,y=y0+j*rh,g=R(),w=cw-16,h=rh-16;
  if(g<.13){s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="rgba(111,208,160,${lu?.6:.25})" stroke="${GR}"/>`;continue}
  if(lu){const u=uses[(R()*uses.length)|0];s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${u[0]}" fill-opacity=".55" stroke="${u[0]}"/>`}
  else{const ht=R();s+=`<path d="M${x} ${y}h${w}v${h}h-${w}z M${x+12} ${y+12}h${w-24}v${h-24}h-${w-24}z" fill="rgba(236,235,229,${n(.15+ht*.45)})" fill-rule="evenodd" stroke="${WH}" stroke-width=".8"/>`;if(ht>.85)s+=`<rect x="${x+w-18}" y="${y+4}" width="14" height="14" fill="${AC}"/>`}}
 if(!lu)s+=`<path d="M40 ${y0+rh*2-8}H760" stroke="${AC}" stroke-width="3" stroke-dasharray="12 6"/>`+T(44,y0+rh*2-14,'TRANSIT LINE',{f:AC});
 if(lu)uses.forEach((u,i)=>s+=`<rect x="${60+i*140}" y="460" width="14" height="14" fill="${u[0]}"/>`+T(80+i*140,471,u[1]));else s+=north(730,40)+scalebar(60,480);return s};
G.landuse=(p,R)=>G.master(p,R,1);
G.streetsec=(p,R)=>{const gy=420;let s=`<path d="M20 ${gy}H780" stroke="${WH}" stroke-width="2"/>`;
 s+=`<rect x="20" y="${gy-260}" width="90" height="260" fill="${FA}" stroke="${WH}"/><rect x="690" y="${gy-220}" width="90" height="220" fill="${FA}" stroke="${WH}"/>`;
 for(let i=1;i<6;i++){s+=`<path d="M20 ${gy-i*44}h90M690 ${gy-i*38}h90" stroke="${DIM}"/>`}
 const seg=[[110,90,'FOOTWAY',WH],[200,60,'CYCLE',AC],[260,80,'TREES',GR],[340,120,'TRAM',YE],[460,80,'TREES',GR],[540,60,'CYCLE',AC],[600,90,'FOOTWAY',WH]];
 seg.forEach(([x,w,l,c])=>{s+=`<rect x="${x}" y="${gy-6}" width="${w}" height="6" fill="${c}" fill-opacity=".5"/>`+T(x+w/2,gy+22,l,{a:'middle',f:c,s:9})+T(x+w/2,gy+38,n(w/20)+' m',{a:'middle',s:9})});
 [300,500].forEach(x=>s+=tree(x,gy-6,2.2,'rgba(111,208,160,.3)','rgba(111,208,160,.2)'));
 s+=`<rect x="352" y="${gy-80}" width="96" height="70" rx="10" fill="none" stroke="${YE}" stroke-width="1.6"/><path d="M400 ${gy-80}V${gy-150}M380 ${gy-150}h40" stroke="${YE}"/>`;
 for(let i=0;i<6;i++)s+=person([140,170,620,650,230,560][i],gy-6,i>3?0:34,DIM);
 s+=`<path d="M110 ${gy+56}H690" stroke="${DIM}"/>`+T(400,gy+74,'TOTAL '+n(580/20)+' m BETWEEN FAÇADES',{a:'middle',f:L});return s};
G.movement=(p,R)=>{let s='';const nodes=[];for(let i=0;i<14;i++)nodes.push([100+R()*600,80+R()*380]);const c=[400,270];
 [130,240].forEach((r,i)=>s+=`<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="${i?'none':'rgba(255,106,61,.06)'}" stroke="${AC}" stroke-dasharray="6 6"/>`+T(c[0]+r*.72,c[1]-r*.72,i?'10 MIN WALK':'5 MIN WALK',{f:AC}));
 nodes.forEach((a,i)=>nodes.slice(i+1).forEach(b=>{if(Math.hypot(a[0]-b[0],a[1]-b[1])<190)s+=`<path d="M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}" stroke="${L}" stroke-opacity=".35"/>`}));
 s+=`<path d="M40 ${n(140+R()*60)} C 260 ${n(220)}, 520 ${n(320)}, 760 ${n(380+R()*40)}" fill="none" stroke="${YE}" stroke-width="4"/>`+T(44,128,'RAPID TRANSIT',{f:YE});
 s+=`<path d="M60 470 C 300 400, 420 520, 760 300" fill="none" stroke="${GR}" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/>`+T(60,494,'GREEN CYCLE ROUTE',{f:GR});
 nodes.forEach(a=>s+=`<circle cx="${n(a[0])}" cy="${n(a[1])}" r="5" fill="#07101a" stroke="${L}"/>`);s+=`<circle cx="${c[0]}" cy="${c[1]}" r="10" fill="${AC}"/>`+T(c[0]+16,c[1]+4,'HUB',{f:WH});return s};
G.phasing=(p,R)=>{let s='';const ph=['#ff6a3d','#ffd166','#6fd0a0','#8fd2ff'];for(let i=0;i<9;i++)for(let j=0;j<5;j++){const x=60+i*76,y=60+j*76,k=Math.min(3,Math.floor((i+R()*2)/2.6));s+=`<rect x="${x}" y="${y}" width="62" height="62" fill="${ph[k]}" fill-opacity="${n(.2+R()*.3)}" stroke="${ph[k]}"/>`}
 ph.forEach((c,i)=>s+=`<rect x="${60+i*170}" y="470" width="14" height="14" fill="${c}"/>`+T(82+i*170,481,'PHASE '+(i+1)+' · '+(p.y-2+i*2)));return s};
G.public=(p,R)=>{let s=`<rect x="160" y="100" width="480" height="320" fill="rgba(236,235,229,.05)" stroke="${WH}"/>`;for(let x=160;x<=640;x+=24)s+=`<path d="M${x} 100V420" stroke="${DIM}" stroke-opacity=".4"/>`;
 s+=`<circle cx="400" cy="260" r="56" fill="rgba(53,197,192,.25)" stroke="${L}"/><circle cx="400" cy="260" r="34" fill="none" stroke="${L}" stroke-dasharray="3 4"/>`;
 for(let x=190;x<=610;x+=60){s+=`<circle cx="${x}" cy="128" r="12" fill="rgba(111,208,160,.25)" stroke="${GR}"/><circle cx="${x}" cy="392" r="12" fill="rgba(111,208,160,.25)" stroke="${GR}"/>`}
 for(let i=0;i<10;i++)s+=`<rect x="${n(200+R()*400)}" y="${n(170+R()*180)}" width="22" height="6" fill="${YE}" fill-opacity=".6"/>`;
 for(let i=0;i<40;i++)s+=`<circle cx="${n(170+R()*460)}" cy="${n(110+R()*300)}" r="2.4" fill="${WH}"/>`;
 [[40,100,110,320],[650,100,110,320],[160,20,480,70],[160,440,480,70]].forEach(([x,y,w,h])=>{s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${WH}"/>`;for(let k=0;k<w+h;k+=12)s+=`<path d="M${x+Math.min(k,w)} ${y+Math.max(0,k-w)}L${x+Math.max(0,k-h)} ${y+Math.min(k,h)}" stroke="${DIM}" stroke-opacity=".4"/>`});
 s+=T(400,264,'WATER',{a:'middle',f:L})+T(170,94,'TREE AVENUE',{f:GR});return s};
const SP={Denmark:['Betula pendula','Quercus robur','Alnus glutinosa','Salix alba','Pinus sylvestris'],Sweden:['Betula pendula','Pinus sylvestris','Sorbus aucuparia','Tilia cordata','Acer platanoides'],Netherlands:['Salix alba','Alnus glutinosa','Fraxinus excelsior','Quercus robur','Carpinus betulus'],Portugal:['Quercus suber','Olea europaea','Pinus pinea','Arbutus unedo','Cistus albidus']};
const SPC=['#6fd0a0','#ffd166','#8fd2ff','#ff6a3d','#b59cff'];
G.planting=(p,R)=>{let s=`<path d="M40 380 C 220 300, 420 460, 760 260" fill="none" stroke="${WH}" stroke-width="18" stroke-opacity=".12"/>`;
 for(let i=0;i<190;i++){const k=(R()*5)|0,x=40+R()*720,y=50+R()*380,r=[16,9,6,12,4][k]*(.7+R()*.6);s+=`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${SPC[k]}" fill-opacity=".16" stroke="${SPC[k]}" stroke-opacity=".8" stroke-width=".8"/>`}
 (SP[p.c]||SP.Denmark).forEach((sp,i)=>s+=`<circle cx="${50+i*148}" cy="478" r="6" fill="${SPC[i]}" fill-opacity=".4" stroke="${SPC[i]}"/>`+T(62+i*148,482,sp.toUpperCase(),{s:9}));
 s+=north(730,40);return s};
G.topo=(p,R)=>{let s=contours(R,280,230,10,22,20)+contours(R,560,300,8,20,22);for(let i=0;i<9;i++){const x=80+R()*640,y=70+R()*360;s+=`<path d="M${n(x-4)} ${n(y)}h8M${n(x)} ${n(y-4)}v8" stroke="${AC}"/>`+T(x+6,y-4,'+'+n(2+R()*24),{f:WH,s:9})}
 s+=`<path d="M70 420 L730 110" stroke="${YE}" stroke-dasharray="10 6"/>`+T(56,436,'A',{f:YE,s:13})+T(736,104,'A′',{f:YE,s:13})+north(730,470);return s};
G.hydro=(p,R)=>{let s=`<path d="${blob(400,270,250,R,.12)}" fill="rgba(143,210,255,.04)" stroke="${L}" stroke-dasharray="8 6"/>`+T(170,90,'CATCHMENT BOUNDARY',{f:L});
 let d='M120 120';for(let i=1;i<=8;i++)d+=` Q ${n(120+i*70-35)} ${n(120+i*38+(i%2?60:-60))}, ${n(120+i*70)} ${n(120+i*38)}`;s+=`<path d="${d}" fill="none" stroke="#35c5c0" stroke-width="7" stroke-linecap="round"/>`;
 for(let i=0;i<3;i++)s+=`<ellipse cx="${n(230+i*190+R()*40)}" cy="${n(330+R()*80)}" rx="${n(40+R()*30)}" ry="${n(20+R()*14)}" fill="rgba(53,197,192,.3)" stroke="#35c5c0"/>`;
 for(let i=0;i<22;i++){const x=120+R()*560,y=100+R()*340,a=R()*.8+.2;s+=`<path d="M${n(x)} ${n(y)}l${n(18*a)} ${n(12)}M${n(x+18*a)} ${n(y+12)}l-7 -1M${n(x+18*a)} ${n(y+12)}l-3 -6" stroke="${L}" stroke-opacity=".6"/>`}
 [['#35c5c0','CHANNEL'],['rgba(53,197,192,.5)','RETENTION POND'],[L,'SURFACE FLOW']].forEach(([c,l],i)=>s+=`<rect x="${60+i*200}" y="480" width="14" height="14" fill="${c}"/>`+T(82+i*200,491,l));return s};
G.lsec=(p,R)=>{const pts=[];for(let x=30;x<=770;x+=20)pts.push([x,330+Math.sin(x/90+R())*40+Math.sin(x/37)*10]);
 let s=`<path d="${pth(pts.concat([[770,470],[30,470]]),1)}" fill="rgba(111,208,160,.08)" stroke="${WH}" stroke-width="2"/>`;
 for(let x=40;x<770;x+=16){const y=pts[Math.min(pts.length-1,Math.round((x-30)/20))][1];s+=`<path d="M${x} ${n(y+6)}l-8 12" stroke="${DIM}" stroke-opacity=".5"/>`}
 s+=`<rect x="300" y="370" width="200" height="12" fill="rgba(53,197,192,.4)"/>`+T(400,398,'WATER LEVEL +0.00',{a:'middle',f:L});
 for(let i=0;i<9;i++){const k=(R()*pts.length)|0;const [x,y]=pts[k];if(x>290&&x<510)continue;s+=tree(x,y,.9+R()*.8,'rgba(111,208,160,.28)','rgba(111,208,160,.18)')}
 for(let i=0;i<5;i++)s+=`<path d="M${520+i*18} ${n(360-i*8)}h18v8" fill="none" stroke="${WH}"/>`;s+=T(520,320,'STEPS 1:20',{f:YE});
 for(let i=0;i<4;i++)s+=person(100+i*160+R()*40,pts[Math.round((100+i*160-30)/20)][1],26,DIM);return s};
G.seasons=(p,R)=>{const S=[['SPRING',['#c8e6a0','#f7d6e0','#ffffff','#9fd38a','#f3e28a']],['SUMMER',['#4f9a52','#6fd0a0','#ffd166','#8fd2ff','#e86a8a']],['AUTUMN',['#c8642e','#e3a23b','#9b4a2a','#d9822b','#6e3d22']],['WINTER',['#8a9aa6','#cfd8dc','#4a5a52','#b9a488','#eef0f0']]];
 let s='';S.forEach(([l,cs],i)=>{const x=70+i*170;s+=T(x,80,l,{f:WH,s:12});cs.forEach((c,j)=>s+=`<circle cx="${x+40}" cy="${130+j*62}" r="${n(22+R()*8)}" fill="${c}" fill-opacity=".85"/>`+T(x+76,134+j*62,(SP[p.c]||SP.Denmark)[j].split(' ')[0].toUpperCase(),{s:8}))});return s};
G.paths=(p,R)=>{let s='';const ps=['M60 420 C 220 260, 420 420, 740 120','M80 120 C 240 200, 360 120, 620 460','M40 260 C 300 300, 500 200, 760 300'];
 ps.forEach((d,i)=>s+=`<path d="${d}" fill="none" stroke="${[WH,L,GR][i]}" stroke-width="${[10,6,4][i]}" stroke-opacity="${[.25,.5,.7][i]}" stroke-linecap="round"/>`);
 for(let i=0;i<8;i++){const x=90+R()*620,y=90+R()*340;s+=`<circle cx="${n(x)}" cy="${n(y)}" r="7" fill="#07101a" stroke="${AC}" stroke-width="2"/>`+T(x+12,y+4,['1:20','STEP-FREE','1:25','REST','1:21','VIEW','LIFT','1:30'][i],{s:9,f:WH})}
 [['MAIN ROUTE',WH],['SECONDARY',L],['NATURE TRAIL',GR]].forEach(([l,c],i)=>s+=`<rect x="${60+i*200}" y="480" width="24" height="4" fill="${c}"/>`+T(92+i*200,486,l));s+=north(730,470);return s};

const SHEETS={
 A:[['render','Perspective render','Visualisation','A-001'],['site','Site plan','1:500','A-101'],['plan','Ground floor plan','1:100','A-201'],['section','Section A–A','1:100','A-301'],['elev','South elevation','1:100','A-401'],['axo','Exploded axonometric','NTS','A-501'],['render2','Evening view','Visualisation','A-002'],['concept','Concept diagram','NTS','A-010']],
 U:[['render','Street-level render','Visualisation','U-001'],['master','Masterplan','1:2000','U-101'],['landuse','Land-use diagram','1:5000','U-102'],['streetsec','Typical street section','1:200','U-201'],['movement','Movement and 10-minute walk','1:5000','U-301'],['phasing','Phasing plan','1:5000','U-401'],['render2','Aerial view','Visualisation','U-002'],['public','Public space plan','1:500','U-501']],
 L:[['render','Landscape render','Visualisation','L-001'],['planting','Planting plan','1:200','L-101'],['topo','Topography and levels','1:500','L-102'],['hydro','Water strategy','1:1000','L-201'],['lsec','Landscape section A–A′','1:100','L-301'],['seasons','Seasonal palette','NTS','L-401'],['render2','Autumn view','Visualisation','L-002'],['paths','Path and access network','1:500','L-501']]};
function frame(p,title,scale,no,inner,isRender){
 const tb=`<g><rect x="548" y="506" width="236" height="44" fill="rgba(7,16,26,.85)" stroke="${DIM}"/><path d="M688 506v44" stroke="${DIM}"/>${T(556,522,p.t.toUpperCase().slice(0,22),{f:WH,s:9})}${T(556,540,title.toUpperCase().slice(0,24),{s:8})}${T(696,522,no,{f:AC,s:10})}${T(696,540,scale.toUpperCase(),{s:8})}</g>`;
 return `<svg viewBox="0 0 800 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${p.t}: ${title}" preserveAspectRatio="xMidYMid slice">${isRender?'':`<rect width="800" height="560" fill="#07101a"/>${gridLines()}<rect x="14" y="14" width="772" height="532" fill="none" stroke="${DIM}"/>`}${inner}${tb}</svg>`}
function sheetList(p){const o=DRAWN.get(p.s)||{};return SHEETS[p.d].map(([k,t,sc,no])=>({k,t:o[k]||t,sc,no}))}
/* projects whose sheets are drawn from the real 3D model (drawings/<slug>-<sheet>.jpg); add a slug here when its sheets are generated */
const DRAWN=new Map([['falesia-headland',{plan:'Plan at villa floor 5 · seven round drums on the headland, three in front and four behind in the gaps; in each a fixed core and a ring of eight columns; one villa to a floor cut by three radial walls: living, dining and kitchen open on the sea, two bedrooms on the land side, a deck all round with planted troughs',section:'Section south–north · the headland\'s cliff 30 m high, the promenade, a front drum and a back drum of eleven storeys stepping in floor by floor, the cores and columns, the roof gardens; the road and the car parks behind'}],['falesia-resort',{plan:'Plan at villa floor 5 · seven towers, three in front following the cliff and four behind in the gaps, each slab turned on the one below round its fixed core and ring of eight columns; one villa to a floor: living and kitchen west, two bedrooms east, a library on the sea, a deck all round with a plunge pool',section:'Section south–north · the beach and the cove, the cliff 30 m high, the promenade, a front tower and a back tower of eleven storeys on their podiums, the cores and columns, the roof gardens; the road and the car parks behind'}],['saline-hotel',{plan:'Plan at a floor of rooms, tier 3 · six cubes balanced round the white core, the two long arms east and west with a suite at each end; two rooms to a cube off a corridor along the side it joins; two fire stairs and three lifts in the core',section:'Section through the core · the island at +3 in its ring of water, the glass cubes on their steel columns, 24 floors in X-braced cubes balanced round the core, the sky bar at +79, the damper on the roof; the pile raft; the pans to either side'}],['cordas-bridge',{plan:'Plan at the deck, +15 · the tram on grass, the bus lanes, a lane each way, the cycle tracks, the two promenades of calçada and the two belvederes over the piers; the lodge station and the Ribeira pavilion at the ends',section:'Long section from downstream · the three stones, 110, 86 and 66 m, the V struts and the deck; the piers and their ripples at the water; the Ribeira pavilion under the deck on the left, the wine-lodge station on the right'}],['hav-arena',{plan:'Ground plan · the pitch in the bowl, the lower tier and its vomitories, the dune with the terrace steps to the plaza, the storm dyke along the basin and the sea',section:'Section west to east · over the west dyke into the bowl: the lower tier, the club ring, the upper tier under the blades, the ring on its masts, the dune steps to the plaza'}],['quarry-theatre',{plan:'Floor plan at −24 · the round orchestra and the stage open on three sides, fourteen brick tiers in a fan of 200°, the undercroft round its ring corridor, the scene wall, backstage, the café on the pond, the brick drum',section:'Section south to north through the stage · the pond, the scene wall, the stage under the iron frame, the tiers on their vaults, the arcade with the ring walk and the crown walk, the light court, the bridge to the north bench'}],['signal-station',{plan:'Ground floor plan · the ticket hall, the station steps and their shops, the two island platforms under the folded roof, the lift and stair cores, the bus terminal and the bicycle hall',section:'Section through the bridge, looking west · the steps, the bridge hall at +11 over the three tracks, the cores to each platform, the folds beyond, the garden steps north'}],['orchard-house',{plan:'Ground floor plan · the barn with the hearth, the long table and the kitchen; the two turf-roofed wings round the court of ten apple trees; the colonnade and the long pool',section:'Section along the canopy, looking west · the barn and its loft, the truss bridge over the court and the colonnade, the V legs in the lanes, the prow over the fields, the sauna'}],['harbour-clinic',{plan:'Ground floor plan · the garden court and its cloister, the base of the lighthouse with the café, the glass link, the lime walk, the car park in its grove, the meadow and the boardwalk',section:'Section through the lighthouse, looking west · the café in its base, six floors stepping in, the spiral garden, the lantern; the court beyond'}],['kiln-studios',{plan:'Ground floor plan · the factory’s common house and bike hall, the vaulted street with its market, the three old kilns, the six new kilns, the clay stack and its café on the quay',section:'Section through the quarter, looking north · the clay stack round its light well, the kilns with their spiral stairs and bridges, the tile vault, the factory under its sawtooth'}],['old-mill-hotel',{plan:'Ground floor plan · the mill with its library and spa, the weaving shed with the lobby and the looms, the winter garden and its pool under the weave',section:'Section north to south, looking west · the woven roof over the mill, the cabins on the deck, a nest suite, the garden, the race'}],['canal-school',{plan:'First floor plan at +3.8 · the hill round the amphitheatre, the six canal houses and the learning street, the three bridges',section:'Long section north to south, looking west · the hill on the road, the amphitheatre over the sports hall, the ribbon over the canal, the gate house and the courtyard'}],['timber-ten',{plan:'Ground floor plan · the ship with its restaurant, the raft with the boat club and bike hall, the plaza and the harbour bath',section:'Long section west to east, looking north · the ship on its frames and core, the raft and its tubes'}],['hearth-housing',{plan:'Ground floor plan · the brick ring, the court, the three tower lobbies, the hearth hall and the kindergarten',section:'Long section west to east, looking north · the three towers, their cores and diagrids, the hall and the block'}],['pier-pavilion',{plan:'Deck plan at +4.6 · the glass dining room, bar, kitchen, terrace and balcony bar, the stalls below',section:'Cross section north to south through a tree · the quay, the deck above the flood, the swell'}],['greenhouse-lab',{plan:'Ground floor plan · four climates, four lab houses, the court and the seed tower',section:'Long section west to east · the Mediterranean arm, the seed tower, the tropical arm'}],['lys-station',{plan:'Plan of Lys Square · the ten pavilions, the four bridges and the open cut',section:'Cross section through the middle great tree, the platform and both tracks'}],['sundial-pavilion',{plan:'Plan of the decks · the ring, the café, the gates and the three walks',section:'Section along the meridian walk, from the ring to the gates'}],['northlight-school',{plan:'Ground floor plan · the ring, the six houses, the hall and the yard round the oak',section:'Section north–south through the gate, the oak and the bridge'}],['saltwater-baths',{plan:'Plan of the deck · changing, pool hall, warm pool, saunas, the sea pool',section:'Long section along the pier, from the promenade to the open sound'}],['kestrel-tower',{plan:'Typical floor plan · level 6'}],['terrace-market',{plan:'Plan of terrace 2 · butchers, cheese and bread, the stair and the oculi',section:'Section through the west wing, 20 m from the stair — from the top street to the Tagus'}],['atrium-works',{plan:'Ground floor plan · tracks, food hall, turntable square',section:'Section north–south through the roundhouse, square and 1912 hall'}],['lumen-chapel',{plan:'Plan of the nave · pews, font, organ and altar',section:'Long section along the keel, looking south-west'}],['fold-house',{plan:'Bedroom wing plan · level 1, roof meadow below',section:'Long section through the flying wing, looking west'}]]);
function drawSheet(p,k){const s=SHEETS[p.d].find(x=>x[0]===k);const R=mb(hs(p.s+k));let inner;
 if(DRAWN.has(p.s)){const tt=DRAWN.get(p.s)[k]||s[1],ov=(k==='site'||k==='plan')?north(740,62)+scalebar(40,500):'';return frame(p,tt,s[2],s[3],`<image href="${(window.ip||(x=>x))(`drawings/${p.s}-${k}.jpg`)}" x="0" y="0" width="800" height="560" preserveAspectRatio="xMidYMid slice"/>${k.startsWith('render')?'':`<rect x="14" y="14" width="772" height="532" fill="none" stroke="${DIM}"/>`}${ov}`,k.startsWith('render'))}
 if(k==='render'||k==='render2'){inner=(p.d==='A'?renderA:p.d==='U'?renderU:renderL)(p,R,k==='render2')}else inner=G[k](p,R);
 return frame(p,s[1],s[2],s[3],inner,k.startsWith('render'))}
window.VIZ={sheetList,drawSheet};
})();
