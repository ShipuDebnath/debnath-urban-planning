/* 3D project studio: one project at a time, real geometry, draggable orbit, footprints, section, exploded floors. */
(function(){
'use strict';
if(!window.THREE||!THREE.OrbitControls){window.Studio={on:false,open(){},close(){}};return}
const T=THREE,GFX=window.GFX,PI=Math.PI;
const mb=a=>function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const fmt=n=>Math.round(n).toLocaleString('en-US');
const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];
const LIST=()=>Object.keys(DISC).flatMap(d=>P.filter(p=>p.d===d));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- palettes ---------- */
const REAL={facade:0xe9e2d4,fbrick:0xa65a3f,ftimber:0x8a6a4a,awning:0x8a3a2a,ground:0x4a5943,site:0xb7b1a4,road:0x4e5256,lawn:0x6e8957,concrete:0xd3cec4,glass:0x86b2ca,frame:0x2d3137,slab:0xe9e5dc,roof:0x585b60,timber:0xb37b4a,shell:0xb98251,brick:0xa65a3f,core:0x3a3f47,water:0x2c6a85,path:0xd8cdb0,context:0x8c8f94,win:0x1e2934,trunk:0x4d3b2c,canopy:0xffffff,pine:0x2d5537,stall:0xffffff,rock:0x9a9283,cliff:0xffffff,steel:0x8b95a0,reed:0xc5b169,fabric:0xf2eee5,rail:0x6a6d71,mass:0xd5ccbe,plinth:0x1a1f25,slit:0xffd27a,terrain:0xffffff,cable:0xdfe6ee,body:0xffffff,head:0xc99a78,car:0xffffff,carglass:0x1c232b,pv:0x1d2b44,balu:0x9fc2d6,louvre:0xb37b4a,birch:0xe6e1d8,lamp:0xfff1d0,stucco:0xe9dcc6,tile:0xb4583a,roofdark:0x3b3f45,hull:0xf0ece4,bike:0x30343a,post:0x6b4a30,pool:0x3fb7c9,kerb:0xb9b4aa,partition:0xf2f0ea,stone:0xffffff,lioz:0xffffff,sand:0xffffff,heather:0xffffff,hedge:0x3b5934,play:0xb5523a,field:0x8a9a5c,paint:0xffffff,container:0xffffff,tar:0xffffff,zinc:0xffffff,ybrick:0xffffff};
const MODEL={};Object.keys(REAL).forEach(k=>MODEL[k]=0xf1efe9);
Object.assign(MODEL,{awning:0xe7e3da,plinth:0xcdcac3,glass:0xd6e2e9,water:0xc2d3db,ground:0xe1dfd9,site:0xebe9e3,road:0xd8d6d0,lawn:0xdfe3d5,context:0xd2d0ca,win:0xc4cdd4,frame:0xb7bbc0,core:0xcfcdc7,pine:0xd2dbcf,trunk:0xbdb7ad,plinth:0xcdcac3,rail:0xb0b0b0,terrain:0xe6e4de,reed:0xe1dbc5,slit:0xffd27a,canopy:0xffffff,stall:0xffffff});
const USE_REAL={res:0xdccfba,mixed:0xcdbfad,retail:0xcdbfad,civic:0xc4cfd6,work:0xbcc1c6,health:0xd4d8d8,culture:0xc9c0cc,industry:0xb5aea4,transport:0xbcc1c6,green:0x6e8957};
const LU={res:0xe8b24a,mixed:0xff8a3d,retail:0xe0453a,work:0xa98cf0,civic:0x5aa9f0,health:0x3fbfb8,culture:0xd46fc8,industry:0x9a8676,transport:0x8696a6,green:0x6fd0a0};
const LU_N={res:'Residential',mixed:'Mixed use',retail:'Retail & commercial',work:'Office & workspace',civic:'Public & education',health:'Health & care',culture:'Culture & leisure',industry:'Industry & logistics',transport:'Transport & mobility',green:'Green space'};
const CLIP=new Set(['concrete','lawn','partition','kerb','bike','hull','canopy','stone','lioz','tar','zinc','ybrick','post','paint','container','louvre','balu','pv','stucco','tile','roofdark','glass','frame','slab','roof','timber','shell','brick','core','win','mass','slit','steel','fabric','stall','rock']);
const SHADOWLESS=new Set(['pool','paint','kerb','balu','lamp','glass','water','win','frame','terrain','ground','site','road','lawn','path']);

/* ---------- shared geometry ---------- */
const G={box:new T.BoxGeometry(1,1,1),canopy:new T.IcosahedronGeometry(1,1),pine:new T.ConeGeometry(1,1,7),trunk:new T.CylinderGeometry(.5,.5,1,6),reed:new T.ConeGeometry(.5,1,4),cyl:new T.CylinderGeometry(1,1,1,28)};
const SHARED=new Set(Object.values(G));
const EDGE_BOX=new T.EdgesGeometry(G.box);SHARED.add(EDGE_BOX);
const INSTGEO={canopy:G.canopy,pine:G.pine,trunk:G.trunk,birch:G.trunk,reed:G.reed,body:G.trunk,head:G.canopy,lamp:G.canopy};


/* ---------- procedural textures (world-scale, triplanar) ---------- */
const rr=Math.random;
function ctex(size,draw,srgb){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');draw(g,size);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.encoding=srgb?T.sRGBEncoding:T.LinearEncoding;return t}
function speck(g,s,n,lo,hi,a){for(let i=0;i<n;i++){const v=(lo+rr()*(hi-lo))|0;g.fillStyle=`rgba(${v},${v},${v},${a})`;const r=1+rr()*2.5;g.fillRect(rr()*s,rr()*s,r,r)}}
const TEXDEF={
 timber:{s:1/2.4,srgb:1,d(g,s){const n=16,w=s/n;for(let i=0;i<n;i++){const h=24+rr()*10,l=40+rr()*14;g.fillStyle=`hsl(${h},48%,${l}%)`;g.fillRect(i*w,0,w,s);for(let k=0;k<26;k++){g.strokeStyle=`rgba(60,35,15,${.05+rr()*.12})`;g.lineWidth=.6+rr();const x=i*w+rr()*w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rr()*4-2,s*.3,x+rr()*4-2,s*.6,x+rr()*3-1.5,s);g.stroke()}g.fillStyle='rgba(30,18,8,.55)';g.fillRect(i*w,0,2,s)}}},
 louvre:{s:1/2.4,srgb:1,d(g,s){TEXDEF.timber.d(g,s)}},
 brick:{s:1/1.29,srgb:1,d(g,s){g.fillStyle='#cfc6b8';g.fillRect(0,0,s,s);const rows=15,cols=6,bh=s/rows,bw=s/cols;for(let r=0;r<rows;r++)for(let c=-1;c<cols+1;c++){const x=c*bw+(r%2?bw/2:0),l=34+rr()*12,h=12+rr()*8;g.fillStyle=`hsl(${h},48%,${l}%)`;g.fillRect(x+2,r*bh+2,bw-4,bh-4)}speck(g,s,2500,40,90,.12)}},
 concrete:{s:1/2.4,srgb:1,d(g,s){g.fillStyle='#cdc8be';g.fillRect(0,0,s,s);speck(g,s,9000,120,230,.1);for(let i=0;i<8;i++){g.fillStyle=`rgba(0,0,0,${.03+rr()*.04})`;g.fillRect(0,i*s/8,s,s/8-2);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,i*s/8-1,s,1.5)}for(let i=0;i<4;i++)for(let k=0;k<4;k++){g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(s/8+i*s/4,s/16+k*s/4,2.2,0,7);g.fill()}}},
 roof:{s:1/3,srgb:1,d(g,s){g.fillStyle='#585b60';g.fillRect(0,0,s,s);for(let i=0;i<12;i++){g.fillStyle='rgba(255,255,255,.12)';g.fillRect(i*s/12,0,2,s);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(i*s/12+3,0,2,s)}speck(g,s,2000,40,120,.08)}},
 site:{s:1/3.6,srgb:1,d(g,s){g.fillStyle='#9d968a';g.fillRect(0,0,s,s);const n=6,w=s/n;for(let i=0;i<n;i++)for(let k=0;k<n;k++){const l=66+rr()*8;g.fillStyle=`hsl(36,9%,${l}%)`;g.fillRect(i*w+2,k*w+2,w-4,w-4)}speck(g,s,4000,90,200,.1)}},
 ground:{s:1/9,srgb:1,d(g,s){g.fillStyle='#56604a';g.fillRect(0,0,s,s);for(let i=0;i<14000;i++){const h=75+rr()*30,l=22+rr()*16;g.fillStyle=`hsla(${h},32%,${l}%,.35)`;g.fillRect(rr()*s,rr()*s,2,2+rr()*3)}}},
 lawn:{s:1/6,srgb:1,d(g,s){g.fillStyle='#5f7f4c';g.fillRect(0,0,s,s);for(let i=0;i<12000;i++){const h=80+rr()*25,l=28+rr()*16;g.fillStyle=`hsla(${h},38%,${l}%,.35)`;g.fillRect(rr()*s,rr()*s,2,2+rr()*3)}}},
 road:{s:1/6,srgb:1,d(g,s){g.fillStyle='#45494d';g.fillRect(0,0,s,s);speck(g,s,16000,20,140,.12)}},
 context:{s:1/13.2,d(g,s){g.fillStyle='#e4e2de';g.fillRect(0,0,s,s);speck(g,s,3000,120,220,.08);const f=4,wc=3;for(let k=0;k<f;k++)for(let i=0;i<wc;i++){const lit=rr()<.12;g.fillStyle=lit?'#e9d6a6':`hsl(210,8%,${22+rr()*10}%)`;g.fillRect(i*s/wc+s/wc*.14,k*s/f+s/f*.25,s/wc*.72,s/f*.5)}}},
 water:{s:1/14,d(g,s){g.fillStyle='#e8e8e8';g.fillRect(0,0,s,s);for(let i=0;i<900;i++){const v=200+rr()*55|0;g.strokeStyle=`rgba(${v},${v},${v},.5)`;g.lineWidth=1+rr()*2;const x=rr()*s,y=rr()*s;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+10,y-3,x+22+rr()*20,y);g.stroke()}}},
 terrain:{s:1/7,d(g,s){g.fillStyle='#ffffff';g.fillRect(0,0,s,s);for(let i=0;i<14000;i++){const v=170+rr()*85|0;g.fillStyle=`rgba(${v},${v},${v},.45)`;g.fillRect(rr()*s,rr()*s,2,2+rr()*3)}}},
 path:{s:1/3,d(g,s){g.fillStyle='#f2f2f2';g.fillRect(0,0,s,s);speck(g,s,9000,150,255,.4)}},
 rock:{s:1/5,d(g,s){g.fillStyle='#eeeeee';g.fillRect(0,0,s,s);for(let i=0;i<30;i++){g.fillStyle=`rgba(0,0,0,${.03+rr()*.06})`;g.fillRect(0,rr()*s,s,2+rr()*10)}speck(g,s,8000,120,255,.2)}},
 mass:{s:1/3.2,d(g,s){g.fillStyle='#f4f4f4';g.fillRect(0,0,s,s);speck(g,s,4000,170,255,.15);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,0,s,3)}},
 facade:{s:1/3,d(g,s){g.fillStyle='#f4f4f4';g.fillRect(0,0,s,s);speck(g,s,7000,175,255,.2);for(let i=0;i<5;i++){g.fillStyle='rgba(0,0,0,.05)';g.fillRect(0,i*s/5,s,2)}}},
 fbrick:{s:1/1.29,d(g,s){g.fillStyle='#b9b4ac';g.fillRect(0,0,s,s);const rows=15,cols=6,bh=s/rows,bw=s/cols;for(let r=0;r<rows;r++)for(let c=-1;c<cols+1;c++){const x=c*bw+(r%2?bw/2:0),l=82+rr()*16;g.fillStyle=`hsl(30,6%,${l}%)`;g.fillRect(x+2,r*bh+2,bw-4,bh-4)}speck(g,s,2500,150,235,.12)}},
 ftimber:{s:1/2.4,d(g,s){const n=18,w=s/n;for(let i=0;i<n;i++){const l=78+rr()*20;g.fillStyle=`hsl(30,8%,${l}%)`;g.fillRect(i*w,0,w,s);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(i*w,0,1.5,s)}}},
 stucco:{s:1/3,d(g,s){g.fillStyle='#f6f6f6';g.fillRect(0,0,s,s);speck(g,s,8000,170,255,.22)}},
 tile:{s:1/1.2,srgb:1,d(g,s){g.fillStyle='#8c3f28';g.fillRect(0,0,s,s);const r=10;for(let k=0;k<r;k++)for(let i=0;i<8;i++){const l=36+rr()*12;g.fillStyle=`hsl(${14+rr()*8},55%,${l}%)`;g.beginPath();g.ellipse(i*s/8+(k%2?s/16:0),k*s/r+s/r/2,s/18,s/r/2,0,0,7);g.fill()}}},
 shell:{s:1/2.5,srgb:1,d(g,s){g.fillStyle='#93633a';g.fillRect(0,0,s,s);g.strokeStyle='rgba(60,35,15,.6)';g.lineWidth=5;for(let i=-s;i<2*s;i+=s/4){g.beginPath();g.moveTo(i,0);g.lineTo(i+s,s);g.stroke();g.beginPath();g.moveTo(i+s,0);g.lineTo(i,s);g.stroke()}}},
 kerb:{s:1/1.2,srgb:1,d(g,s){g.fillStyle='#b5b0a6';g.fillRect(0,0,s,s);speck(g,s,8000,90,230,.2);for(let i=0;i<4;i++){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(i*s/4,0,2,s)}}},
 tar:{s:1/2.4,srgb:1,d(g,s){const n=18,w=s/n;for(let i=0;i<n;i++){const l=13+rr()*7,h=18+rr()*8;g.fillStyle=`hsl(${h},${18+rr()*8}%,${l}%)`;g.fillRect(i*w,0,w,s);for(let k=0;k<10;k++){g.strokeStyle=`rgba(0,0,0,${.12+rr()*.15})`;g.lineWidth=.6;const x=i*w+rr()*w;g.beginPath();g.moveTo(x,0);g.lineTo(x+(rr()-.5)*3,s);g.stroke()}g.fillStyle='rgba(0,0,0,.55)';g.fillRect(i*w,0,1.6,s);g.fillStyle='rgba(255,235,210,.05)';g.fillRect(i*w+2,0,1.2,s)}}},
 ybrick:{s:1/1.29,srgb:1,d(g,s){g.fillStyle='#bdb3a0';g.fillRect(0,0,s,s);const rows=15,cols=6,bh=s/rows,bw=s/cols;for(let r=0;r<rows;r++)for(let c=-1;c<cols+1;c++){const x=c*bw+(r%2?bw/2:0),l=56+rr()*14,h=36+rr()*8;g.fillStyle=`hsl(${h},${38+rr()*14}%,${l}%)`;g.fillRect(x+2,r*bh+2,bw-4,bh-4)}speck(g,s,3000,60,200,.08)}},
 zinc:{s:1/3,srgb:1,d(g,s){g.fillStyle='#7f888d';g.fillRect(0,0,s,s);const n=8;for(let i=0;i<n;i++){const l=52+rr()*5;g.fillStyle=`hsl(200,5%,${l}%)`;g.fillRect(i*s/n+3,0,s/n-6,s);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(i*s/n,0,2,s);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(i*s/n+2,0,2,s)}speck(g,s,3000,60,200,.06)}},
 lioz:{s:1/2.6,srgb:1,d(g,s){g.fillStyle='#d6ccb8';g.fillRect(0,0,s,s);const r=4;for(let k=0;k<r;k++){let x=-(k%2)*s/5;while(x<s){const w=s/3+rr()*s/5,l=83+rr()*7;g.fillStyle=`hsl(${36+rr()*10},${20+rr()*12}%,${l}%)`;g.fillRect(x+2,k*s/r+2,w-4,s/r-4);x+=w}}speck(g,s,5000,175,250,.1)}},
 stone:{s:1/2.2,srgb:1,d(g,s){g.fillStyle='#7d786f';g.fillRect(0,0,s,s);const r=6;for(let k=0;k<r;k++){let x=-(k%2)*s/6;while(x<s){const w=s/5+rr()*s/6,l=52+rr()*14;g.fillStyle=`hsl(${30+rr()*15},6%,${l}%)`;g.fillRect(x+3,k*s/r+3,w-6,s/r-6);x+=w}}speck(g,s,6000,60,200,.15)}},
 sand:{s:1/8,srgb:1,d(g,s){g.fillStyle='#d8c79c';g.fillRect(0,0,s,s);for(let i=0;i<16000;i++){const l=68+rr()*18;g.fillStyle=`hsla(42,40%,${l}%,.4)`;g.fillRect(rr()*s,rr()*s,2,2)}}},
 heather:{s:1/6,srgb:1,d(g,s){g.fillStyle='#5d5a3f';g.fillRect(0,0,s,s);for(let i=0;i<16000;i++){const p=rr()<.55;g.fillStyle=p?`hsla(${300+rr()*20},18%,${36+rr()*14}%,.45)`:`hsla(${70+rr()*20},28%,${26+rr()*12}%,.5)`;g.fillRect(rr()*s,rr()*s,2,3)}}},
 field:{s:1/10,d(g,s){g.fillStyle='#eeeeee';g.fillRect(0,0,s,s);for(let i=0;i<30;i++){g.fillStyle=`rgba(0,0,0,${.04+rr()*.05})`;g.fillRect(i*s/30,0,s/60,s)}speck(g,s,8000,150,255,.2)}},
 hedge:{s:1/3,d(g,s){g.fillStyle='#ffffff';g.fillRect(0,0,s,s);speck(g,s,9000,90,255,.5)}},
 pv:{s:1/1.1,srgb:1,d(g,s){g.fillStyle='#1b2a44';g.fillRect(0,0,s,s);g.strokeStyle='rgba(180,200,230,.35)';g.lineWidth=2;for(let i=0;i<=6;i++){g.beginPath();g.moveTo(i*s/6,0);g.lineTo(i*s/6,s);g.stroke()}for(let i=0;i<=10;i++){g.beginPath();g.moveTo(0,i*s/10);g.lineTo(s,i*s/10);g.stroke()}}}
};
const TEXC={};function tex(role){if(!TEXC[role]){const d=TEXDEF[role];TEXC[role]=ctex(512,d.d,d.srgb)}return TEXC[role]}
function triplanar(m,scale){m.onBeforeCompile=sh=>{GFX.share(sh);sh.uniforms.uTS={value:scale};
 sh.fragmentShader='uniform float uTS;\n'+sh.fragmentShader.replace(/#else\s+#include <map_fragment>/,`#else
 vec3 bw=pow(abs(vWN),vec3(6.0));bw/=(bw.x+bw.y+bw.z+1e-5);
 diffuseColor*=texture2D(map,vWP.zy*uTS)*bw.x+texture2D(map,vWP.xz*uTS)*bw.y+texture2D(map,vWP.xy*uTS)*bw.z;`)};m.customProgramCacheKey=()=>'tri'+scale.toFixed(4)}

/* ---------- state ---------- */
const S={on:false,inited:false,p:null,view:'real',mode:'persp',ex:0,hour:17.2,section:false,secV:.15,
 layers:{context:true,land:true,building:true,lines:true,labels:true},mats:{},all:[],lines:[],labs:[],raf:0};
S.plane=new T.Plane(new T.Vector3(-1,0,0),0);

function mat(role,use){
 if(role&&role.startsWith('A:')){const n=role.slice(2);return GFX.plants&&GFX.plants.has(n)&&AGEO[n]?GFX.plants.mats(n,S.view==='real',AGEO[n]):assetMat()}
 if(role&&role.startsWith('P:'))return pplMat();
 const lu=S.mode==='landuse'&&use,lvl=S.mode==='levels'&&role==='terrain';const key=S.view+'|'+(lu?'lu':'')+(lvl?'lv':'')+role+'|'+(use||'');
 if(S.mats[key])return S.mats[key];
 if((role==='water'||role==='pool')&&S.view==='real'&&S.wU){const m=waterMat(role);S.mats[key]=m;return m}
 const pal=S.view==='real'?REAL:MODEL;let col=pal[role]??0xcccccc;
 if(use&&role==='mass')col=lu?LU[use]:(S.view==='real'?USE_REAL[use]:0xf1efe9);
 const uu=use&&typeof use==='string'&&use.indexOf(':')>0?use.split(':'):null;if(uu){if(lu)col=LU[uu[0]]||col;else if(S.view==='real')col=+uu[1]}
 if(use&&role==='lawn'&&lu)col=LU.green;
 if((role==='stucco'||role==='field'||role==='paint'||role==='container')&&use&&S.view==='real')col=+use;
 if(role==='lawn'&&uu&&S.view==='real'&&!lu)col=new T.Color(col).lerp(new T.Color(0x66763c),.55).getHex();
 if(role==='concrete'&&use&&/^\d+$/.test(String(use))&&S.view==='real')col=+use;
 const real=S.view==='real',pb=real&&!(lu&&uu)&&GFX.PBR[role],td=real&&!pb&&!(lu&&uu)&&TEXDEF[role];if(pb&&!uu&&!(use&&(role==='mass'||role==='lawn'||(/^(stucco|field|paint|container|concrete)$/.test(role)&&/^\d+$/.test(String(use))))))col=pb[2];
 const MATTE=/^(ybrick|tar|facade|fbrick|ftimber|concrete|brick|timber|stucco|mass|context|roof|roofdark|tile|slab|plinth|stone|lioz|kerb|site|path|core)$/.test(role);const o={color:col,roughness:MATTE?.97:.82,metalness:0};
 if(role==='glass')Object.assign(o,{transparent:true,opacity:S.view==='real'?.42:.55,roughness:.08,metalness:.25,depthWrite:false,emissive:0xffd9a0,emissiveIntensity:0});
 if(role==='water')Object.assign(o,{transparent:true,opacity:S.view==='real'?.9:.8,roughness:.12,metalness:.35});
 if(role==='win')Object.assign(o,{color:S.view==='real'?0x2a3640:col,roughness:.32,metalness:.12,emissive:0xffc27a,emissiveIntensity:0});
 if(role==='slit')Object.assign(o,{emissive:0xffc560,emissiveIntensity:1.3});
 if(role==='steel')Object.assign(o,{metalness:.55,roughness:.35});
 if(role==='cliff'){if(S.view==='real')o.vertexColors=true;else o.color=0xe9e5dc}
 if(role==='terrain'){if(S.view==='real'||lvl){o.vertexColors=true;o.color=0xffffff}else o.color=MODEL.terrain}
 if(role==='canopy'&&S.view!=='real')Object.assign(o,{emissive:0x8a8a8a});
 if(role==='shell'||role==='fabric')o.side=T.DoubleSide;
 if(role==='balu')Object.assign(o,{transparent:true,opacity:.35,roughness:.05,metalness:.3,depthWrite:false});
 if(role==='lamp')Object.assign(o,{emissive:0xffd9a0,emissiveIntensity:0});
 if(role==='pv')Object.assign(o,{roughness:.25,metalness:.5});
 if(role==='zinc')Object.assign(o,{roughness:.5,metalness:.35});
 if(role==='car')Object.assign(o,{roughness:.3,metalness:.5});
 if(real){const Q=RQ[role];if(Q)Object.assign(o,Q)}
 if(td){o.map=tex(role);if(td.srgb)o.color=(role==='concrete'&&use&&/^\d+$/.test(String(use)))?+use:0xffffff}
 o.envMapIntensity=MATTE?.035:role==='win'?.55:role==='glass'||role==='balu'?1.1:role==='water'?1:role==='steel'||role==='car'||role==='pv'?.8:role==='zinc'?.45:.12;
 delete o.envMapIntensity;const m=new T.MeshStandardMaterial(o);if(real){if(role==='glass'||role==='balu'||role==='carglass')Object.assign(m,{defines:Object.assign(m.defines,{AL_GLASS:1}),blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,transparent:true,depthWrite:false});else if(role==='win')m.defines.AL_WIN=1}if(!real&&role!=='terrain')m.defines.AL_PLAIN=1;if(pb)GFX.pbr(m,role);m.color.convertSRGBToLinear();if(m.emissive)m.emissive.convertSRGBToLinear();m.userData.role=role;m.userData.glow=role==='win'?0:role==='glass'?0:role==='lamp'?9:0;if(td)triplanar(m,td.s);
 m.clippingPlanes=S.section&&CLIP.has(role)?[S.plane]:null;
 S.mats[key]=m;S.all.push(m);return m}
/* finish of the roles that have no scanned texture */
const RQ={glass:{color:0x9fb9bd,opacity:.10,roughness:.03,metalness:0},balu:{color:0xb4cccc,opacity:.07,roughness:.03,metalness:0},carglass:{color:0x10151a,opacity:.8,roughness:.05,metalness:0},win:{color:0x1a2228,roughness:.05,metalness:0},steel:{color:0x9aa0a4,metalness:.9,roughness:.36},frame:{color:0x26292d,metalness:.6,roughness:.42},car:{roughness:.22,metalness:.35},rail:{metalness:.8,roughness:.35},pv:{roughness:.12,metalness:.2},paint:{roughness:.62},lamp:{roughness:.4},bike:{roughness:.4,metalness:.4},hull:{roughness:.3},container:{roughness:.7},kerb:{},context:{roughness:.9},cable:{metalness:.8,roughness:.4}};
const LINE={real:new T.LineBasicMaterial({color:0x15181c,transparent:true,opacity:.28}),model:new T.LineBasicMaterial({color:0x5f646b,transparent:true,opacity:.5})};
const ACC=new T.LineBasicMaterial({color:0xff6a3d,depthTest:false,transparent:true});
const ACCF=new T.MeshBasicMaterial({color:0xff6a3d,transparent:true,opacity:.14,depthTest:false,side:T.DoubleSide});
const CABLE=new T.LineBasicMaterial({color:0xdfe6ee,transparent:true,opacity:.8});

/* ---------- model helpers ---------- */
let M=null,INST=null;
function box(parent,role,x,y,z,w,h,d,o={}){if(M&&(role==='road'||role==='water'||role==='rail')&&!o.ry&&w*d>20)reg(x,z,w,d,role==='road'?1:0);const m=new T.Mesh(G.box,mat(role,o.use));m.position.set(x,y,z);m.scale.set(w,h,d);
 if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz;if(o.rx)m.rotation.x=o.rx;
 m.userData={role,use:o.use,edge:o.edge!==false&&!SHADOWLESS.has(role)};m.castShadow=o.shadow!==false&&!SHADOWLESS.has(role);m.receiveShadow=true;parent.add(m);
 if(M&&!o.plain&&!o.ry&&parent===M.L.ground){if(role==='road')roadKit(x,y+h/2,z,w,d,o);else if(role==='site'&&w*d>120)kerbs(x,y+h/2,z,w,d,.3,.1,true)}return m}
function mesh(parent,geo,role,o={}){const m=new T.Mesh(geo,mat(role,o.use));m.userData={role,use:o.use,edge:!!o.edge};m.castShadow=o.shadow!==false&&!SHADOWLESS.has(role);m.receiveShadow=true;parent.add(m);return m}
const _q=new T.Quaternion(),_e=new T.Euler(),_v=new T.Vector3(),_s=new T.Vector3();
function inst(parent,kind,x,y,z,sx,sy,sz,ry,col,rx,ord){if(kind==='canopy'&&AGEO.leafball&&Math.min(sx,sy,sz)>.17){kind='A:leafball'}const k=parent.uuid+'|'+kind;let e=INST.get(k);if(!e){e={parent,kind,m:[],c:[]};INST.set(k,e)}
 _e.set(rx||0,ry||0,0,ord||'XYZ');_q.setFromEuler(_e);const m=new T.Matrix4().compose(_v.set(x,y,z),_q,_s.set(sx,sy,sz));e.m.push(m);e.c.push(col);}
function flushInst(){INST.forEach(e=>{const geo=INSTGEO[e.kind]||G.box,im=new T.InstancedMesh(geo,mat(e.kind),e.m.length);
 e.m.forEach((m,i)=>im.setMatrixAt(i,m));{/* always give instances a colour buffer: r128 shares one program per material, so mixing coloured and plain instanced meshes on one material (or under an override material) crashes */const c=new T.Color();e.c.forEach((v,i)=>{c.setHex(v==null?0xffffff:v).convertSRGBToLinear();im.setColorAt(i,c)});im.instanceColor.needsUpdate=true}
 im.instanceMatrix.needsUpdate=true;im.castShadow=!(e.kind==='win'||e.kind==='frame'||e.kind==='balu'||e.kind==='lamp');im.receiveShadow=true;im.userData={role:e.kind};im.frustumCulled=false;e.parent.add(im)});INST.clear()}
function hAt(x,z){return M.hf?M.hf(x,z):0}
const GREENS=[0x3f6a35,0x4c7a3e,0x5a8546,0x35602f,0x66894a,0x2f5a2c,0x557d3c];
function tree(x,z,s=1,kind,yy){if(yy==null&&!free(x,z,1.6))return;const y=yy!=null?yy:hAt(x,z),R=M.R;s*=.8+R()*.45;
 if(!kind&&M.birch&&R()<M.birch)kind='birch';
 if(ASSETS){const tc=M.tc||GREENS,c=tc[(R()*tc.length)|0];const set=M.trees||(M.p&&M.p.c==='Portugal'?TREES.south:TREES.broad);
  const n=kind==='birch'?'tree_birch':kind==='pine'?pickA(R,TREES.conifer):AGEO[kind]?kind:pickA(R,set);
  asset(n,x,y,z,R()*6.283,s*(n==='tree_street_young'?1:.78),c);return}
 if(kind==='pine'){inst(M.L.land,'trunk',x,y+1.6*s,z,.5*s,3.2*s,.5*s);inst(M.L.land,'pine',x,y+3.2*s+4*s,z,2.4*s,8*s,2.4*s,R()*6);inst(M.L.land,'pine',x,y+3.2*s+6.6*s,z,1.7*s,5*s,1.7*s,R()*6);return}
 const tc=M.tc||GREENS,c1=tc[(R()*tc.length)|0],c2=tc[(R()*tc.length)|0];
 if(kind==='birch'){inst(M.L.land,'birch',x,y+3*s,z,.32*s,6*s,.32*s);inst(M.L.land,'canopy',x,y+6.6*s,z,1.9*s,3.2*s,1.9*s,R()*6,c1);inst(M.L.land,'canopy',x+.7*s,y+5.4*s,z-.4*s,1.4*s,1.9*s,1.4*s,R()*6,c2);return}
 inst(M.L.land,'trunk',x,y+1.8*s,z,.45*s,3.6*s,.45*s);const cw=3*s*(.9+R()*.3);inst(M.L.land,'canopy',x,y+5.2*s,z,cw,2.8*s*(.9+R()*.3),cw,R()*6,c1);
 inst(M.L.land,'canopy',x+(R()-.5)*2*s,y+6.4*s,z+(R()-.5)*2*s,cw*.68,cw*.62,cw*.68,R()*6,c2);inst(M.L.land,'canopy',x+(R()-.5)*3*s,y+4.6*s,z+(R()-.5)*3*s,cw*.6,cw*.5,cw*.6,R()*6,c1)}
const PCOL=[0x2b2f3a,0x7a3626,0x3d5a6e,0x9a7a3a,0xdad3c4,0x4a2d45,0x22252b,0x5d7a8c,0xb2523a],SKIN=[0xe0b08f,0xc68b62,0x8d5a3b,0xf1cfb2,0x6b4228];
function people(n,x,z,w,d,o={}){const R=M.R;for(let i=0;i<n;i++){const px=x+(R()-.5)*w,pz=z+(R()-.5)*d,y=(o.y!=null?o.y:hAt(px,pz)),h=1.55+R()*.3;
 if(ASSETS){asset(R()<.06?'cyclist':pickA(R,PEOPLE),px,y,pz,R()*6.283,1,PCOL[(R()*PCOL.length)|0]);continue}
 inst(M.L.land,'body',px,y+h*.4,pz,.42,h*.8,.42,0,PCOL[(R()*PCOL.length)|0]);inst(M.L.land,'head',px,y+h*.9,pz,.13,.15,.13,0,SKIN[(R()*SKIN.length)|0])}}
const CARC=[0xe9e6df,0x1d2128,0x8d969e,0x7a1f1f,0x2b4a6b,0xb6b9bc,0x40484f];
function cars(n,x0,x1,z,ry=0,o={}){const R=M.R,yy=o.y||0;for(let i=0;i<n;i++){const t=R(),x=x0+(x1-x0)*t,side=R()<.5?-1:1,zz=z+side*(o.lane||1.8),c=CARC[(R()*CARC.length)|0],px=ry?zz:x,pz=ry?x:zz,a=ry||0;
 if(ASSETS){const kind=o.kinds?pickA(R,o.kinds):(R()<.04?'truck_delivery':R()<.03?'bus_city':pickA(R,CARS));asset(kind,px,yy+.02,pz,a+(side>0?Math.PI:0),1,c);continue}
 inst(M.L.land,'car',px,yy+.75,pz,4.4,.9,1.85,a,c);inst(M.L.land,'carglass',px-(ry?0:.2),yy+1.45,pz-(ry?.2:0),2.4,.6,1.65,a)}}
function lamps(x0,x1,z,step,o={}){for(let x=x0;x<=x1;x+=step){const px=o.alongZ?z:x,pz=o.alongZ?x:z,y=hAt(px,pz);if(ASSETS){lampAt(px,y,pz,o.ry!=null?o.ry:(o.alongZ?0:Math.PI/2),o.kind);continue}inst(M.L.land,'steel',px,y+2.5,pz,.12,5,.12);inst(M.L.land,'lamp',px,y+5.1,pz,.28,.2,.28)}}
function lampAt(x,y,z,ry,kind){const n=kind||'lamp_street',h=n==='lamp_street_double'?9:n==='lamp_park'?3.85:7.5;asset(n,x,y,z,ry);const off=n==='lamp_park'?0:1.25;
 for(const s of(n==='lamp_street_double'?[-1,1]:[1]))inst(M.L.land,'lamp',x+Math.cos(ry)*off*s,y+h-.27,z-Math.sin(ry)*off*s,.42,.05,.18,ry)}
function bikes(n,x,z,w){if(ASSETS){for(let i=0;i<n;i++)asset('bicycle',x-w/2+i*w/n,0,z,Math.PI/2+(M.R()-.5)*.2,1,0x3d5a6e);return}for(let i=0;i<n;i++)inst(M.L.land,'bike',x-w/2+i*w/n,.55,z,.06,1.1,1.75)}
const BOATS=[[4.2,'boat_rowboat',.6],[4.8,'boat_kayak',.3],[7.5,'boat_motor',1.1],[9.5,'boat_sail',1.25],[12,'boat_tug',1.9],[18,'boat_houseboat',1.1],[22,'boat_ferry',2.2]];
const BOATC=[0xe9e6df,0x2b4a6b,0x7a1f1f,0x1d7f6b,0xe8b24a,0x40484f];
function boat(x,z,ry,L=9){const P=M.L.land;if(ASSETS){const R=M.R;let b=BOATS[0];for(const c of BOATS)if(Math.abs(c[0]-L)<Math.abs(b[0]-L)||(Math.abs(c[0]-L)===Math.abs(b[0]-L)&&R()<.5))b=c;
 if(L>=8&&L<=11&&R()<.5)b=BOATS[2];const s=Math.max(.7,Math.min(1.4,L/b[0]));asset(b[1],x,-1.0-b[2]*.45*s,z,ry,s,pickA(R,BOATC));return}inst(P,'hull',x,-.9,z,L,1.1,L*.32,ry);inst(P,'timber',x,-.25,z,L*.55,.25,L*.24,ry)}
function crane(x,z,ry){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry||0;M.L.context.add(g);[[-5,-4],[5,-4],[-5,4],[5,4]].forEach(([a,b])=>box(g,'steel',a,14,b,.7,28,.7));
 box(g,'steel',0,28,0,11,1.4,9);box(g,'steel',0,30,-16,3,2,50);box(g,'steel',0,24,-36,2,1,1);box(g,'roof',0,31.5,6,4,3,4)}
function rowhouses(x0,x1,z,face,style,o={}){const R=M.R,PAST=[0xf2d7a6,0xe8b4a0,0xcfe0e3,0xf4efe4,0xe7c97a,0xb9d0b2,0xf0c6b0,0xd9dfe8];let x=x0;
 while(x<x1){const w=(style==='dutch'?5.5:6.5)+R()*3,fl=(o.fmin||3)+((R()*(o.fvar||3))|0),h=fl*3.1,d=o.d||11,cx=x+w/2,cz=z+face*d/2;
  if(style==='dutch')box(M.L.context,'brick',cx,h/2,cz,w-.1,h,d);else box(M.L.context,'stucco',cx,h/2,cz,w-.1,h,d,{use:String(PAST[(R()*PAST.length)|0])});
  prism(M.L.context,style==='dutch'?'roofdark':'tile',cx,h,cz,d+.6,style==='dutch'?4.2:2.2,w-.1,{gable:true,ry:Math.PI/2});
  for(let f=0;f<fl;f++){const y=f*3.1+1.7;for(let k=0;k<2;k++)inst(M.L.context,'win',cx-w/4+k*w/2,y,z-face*.07,1.1,1.6,.14)}x+=w}}

function ribbon(parent,pts,width,yfn,role,o={}){const pos=[],idx=[],n=pts.length;
 for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],tx=b.x-a.x,tz=b.z-a.z,l=Math.hypot(tx,tz)||1,nx=-tz/l*width/2,nz=tx/l*width/2,p=pts[i];
  pos.push(p.x+nx,yfn(p.x+nx,p.z+nz),p.z+nz,p.x-nx,yfn(p.x-nx,p.z-nz),p.z-nz);if(i<n-1){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 const m=mesh(parent,g,role,{shadow:false});if(o.order)m.renderOrder=o.order;if(o.edge!==false&&width>=1.8&&(role==='path'||role==='stone'||role==='sand'))edgeStrips(pts,width,yfn,parent);if(role==='water'||role==='road'||role==='path')for(let i=0;i<n;i+=3)reg(pts[i].x,pts[i].z,width,width,role==='path'?.5:1);return m}
function curve(pts,n){return new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],0,p[1]))).getPoints(n)}
function terrain(W,D,sx,sz,hf,cf){const g=new T.PlaneGeometry(W,D,sx,sz);g.rotateX(-Math.PI/2);const p=g.attributes.position,real=[],lev=[],c=new T.Color();let mn=1e9,mx=-1e9;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=hf(x,z);p.setY(i,y);mn=Math.min(mn,y);mx=Math.max(mx,y)}
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);c.setHex(cf(x,y,z)).convertSRGBToLinear();real.push(c.r,c.g,c.b);
  const t=(y-mn)/((mx-mn)||1),band=Math.floor(y/2);const h=new T.Color().setHSL(.33-.28*t,.45,.32+.28*t);if(band%2)h.multiplyScalar(.86);h.convertSRGBToLinear();lev.push(h.r,h.g,h.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(real,3));g.computeVertexNormals();const m=mesh(M.L.ground,g,'terrain',{shadow:false});m.receiveShadow=true;
 M.terr={g,real:new Float32Array(real),lev:new Float32Array(lev),mn,mx};
 const base=box(M.L.ground,'plinth',0,mn-6,0,W,12,D,{edge:false});base.receiveShadow=false;return m}
function ground(o={}){const L=M.L.ground;
 if(o.water!=null){const zq=o.water,g1=new T.PlaneGeometry(3000,1500+zq);g1.rotateX(-Math.PI/2);const gm=mesh(L,g1,'ground',{shadow:false});gm.position.z=(zq-1500)/2;
  const g2=new T.PlaneGeometry(3000,1500-zq);g2.rotateX(-Math.PI/2);const wm=mesh(M.L.water,g2,'water',{shadow:false});wm.position.set(0,-1.3,(zq+1500)/2);
  box(L,'stone',0,-.7,zq-.6,3000,1.4,1.2,{edge:false,plain:true});mooring(-400,400,zq-.6,0);reg(0,(zq+1500)/2,3000,1500-zq,1)}
 else{const g=new T.PlaneGeometry(3000,3000);g.rotateX(-Math.PI/2);mesh(L,g,'ground',{shadow:false})}}
function site(w,d,x=0,z=0,role='site'){box(M.L.ground,role,x,.05,z,w,.1,d,{edge:false});M.site={w,d,x,z}}
function context(r0,r1,n,hmin,hmax,ok){if(M.noCtx)return;const R=M.R,placed=[];let k=0,t=0;while(k<n&&t<n*10){t++;const a=R()*Math.PI*2,r=r0+R()*(r1-r0),x=Math.round(Math.cos(a)*r/4)*4,z=Math.round(Math.sin(a)*r/4)*4;if(ok&&!ok(x,z))continue;
 const w=14+R()*24,d=12+R()*20,h=hmin+R()*(hmax-hmin);let bad=!free(x,z,Math.max(w,d)/2+4);if(M.site&&Math.abs(x-M.site.x)<(M.site.w+w)/2+6&&Math.abs(z-M.site.z)<(M.site.d+d)/2+6)bad=true;for(const q of placed)if(Math.abs(q[0]-x)<(q[2]+w)/2+8&&Math.abs(q[1]-z)<(q[3]+d)/2+8){bad=true;break}if(bad)continue;
 placed.push([x,z,w,d]);const cc=[0xb9b0a2,0xa89f94,0xc4bcae,0x9c8f82,0xb3a99a,0x9aa0a5,0xbdb5a8,0xa5785e,0xc9b79c,0x8e6a55][(R()*10)|0];box(M.L.context,'context',x,h/2,z,w,h,d,{use:'ctx:'+cc});box(M.L.context,'roof',x,h+.2,z,w+.3,.4,d+.3,{edge:false});reg(x,z,w,d,2);k++}}
function lines(parent,segs,m){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(segs,3));const l=new T.LineSegments(g,m||CABLE);parent.add(l);return l}

function rrPath(w,d,r,P){const s=P||new T.Path(),x=-w/2,y=-d/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function rrShape(w,d,r){return rrPath(w,d,r,new T.Shape())}
function volume(o){const vg=new T.Group();vg.position.set(o.x||0,0,o.z||0);vg.rotation.y=o.ry||0;M.L.building.add(vg);
 const fh=o.fh||3.4,n=o.floors||1,y0=o.y0||0,w=o.w,d=o.d,sk=o.skin||'glass',lv=o.level0||0,ov=o.over??.35;
 for(let f=0;f<n;f++){const fg=new T.Group();fg.userData.level=lv+f;vg.add(fg);M.floors.push(fg);
  const y=y0+f*fh,sx=o.shift?o.shift(f):0,bx=o.balc||0;
  if(o.twist)fg.rotation.y=o.twist(f);
  if(o.round){const W=w+2*ov+bx,D=d+2*ov+bx,r=Math.min(o.round,W/2-.1,D/2-.1);const g=new T.ExtrudeGeometry(rrShape(W,D,r),{depth:.36,bevelEnabled:false,curveSegments:10});g.rotateX(-Math.PI/2);const sm=mesh(fg,g,o.slabRole||'slab',{edge:true});sm.position.set(sx,y,0);
   if(bx>0&&o.balu!==false){const bs=rrShape(W,D,r);bs.holes.push(rrPath(W-.12,D-.12,Math.max(.05,r-.06)));const bg=new T.ExtrudeGeometry(bs,{depth:1.1,bevelEnabled:false,curveSegments:10});bg.rotateX(-Math.PI/2);const bm=mesh(fg,bg,o.baluRole||'balu',{edge:false});bm.position.set(sx,y+.36,0)}}
  else box(fg,'slab',sx,y+.18,0,w+2*ov+bx,.36,d+2*ov+bx);const hh=fh-.36,cy=y+.36+hh/2;
  box(fg,o.skinRole||sk,sx,cy,0,w,hh,d).userData.skin=1;
  fg.userData.info={t:o.name+' · Level '+(lv+f),s:`FFL +${y.toFixed(2)} m · ${fmt(w*d)} m² GIA · floor-to-floor ${fh.toFixed(1)} m`};
  vg.userData.unit={t:o.name,s:`${n} floor${n>1?'s':''} · ${fmt(w*d)} m² footprint · ${fmt(w*d*n)} m² GFA`};
  {const ig=new T.Group();ig.visible=false;fg.add(ig);M.interiors.push(ig);const rooms=layoutFloor(ig,o,f,n,sx,y+.36,w,d,fh);fg.userData.fl={name:o.name,lv:lv+f,y,area:w*d,rooms,fg};M.floorList.push(fg);
   const ax=sx+w/2+ov,az=d/2+ov,lg=new T.Group();lg.visible=false;fg.add(lg);M.leaders.push(lg);lines(lg,[ax,y+.5,az,ax+7,y+.5,az+7],LEAD);M.flabs.push({fg,local:new T.Vector3(ax+7.4,y+.5,az+7.4),o,f,rooms,y,area:w*d,lv:lv+f})}
  if(bx>0&&o.balu!==false&&!o.round){const bw=w+2*ov+bx,bd=d+2*ov+bx;inst(fg,'balu',sx,y+.36+.55,bd/2,bw,1.1,.05);inst(fg,'balu',sx,y+.36+.55,-bd/2,bw,1.1,.05);inst(fg,'balu',sx+bw/2,y+.36+.55,0,.05,1.1,bd);inst(fg,'balu',sx-bw/2,y+.36+.55,0,.05,1.1,bd)}
  if(o.louvre){for(let t=-w/2+.3;t<w/2;t+=.62){inst(fg,'louvre',sx+t,cy,d/2+.25,.09,hh,.32);inst(fg,'louvre',sx+t,cy,-d/2-.25,.09,hh,.32)}}
  if(sk==='glass'){const st=o.fin||3;for(let t=-w/2;t<=w/2+.01;t+=st){inst(fg,'frame',sx+t,cy,d/2,.14,hh,.3);inst(fg,'frame',sx+t,cy,-d/2,.14,hh,.3)}
   for(let t=-d/2+st;t<d/2-.01;t+=st){inst(fg,'frame',sx+w/2,cy,t,.3,hh,.14);inst(fg,'frame',sx-w/2,cy,t,.3,hh,.14)}
   if(o.core!==false&&w>9&&d>9){const c=Math.min(w,d)*.26;box(fg,'core',sx,cy,0,c,hh,c,{edge:false})}}
  else if(o.win!==false){const wh=o.wh||hh*.55,ww=o.ww||1.8,st=o.wstep||3.4,wy=cy+(o.wy||0);
   if(o.strip){inst(fg,'win',sx,wy,d/2+.06,w*.82,wh,.14);inst(fg,'win',sx,wy,-d/2-.06,w*.6,wh,.14)}
   else{let c=Math.max(1,Math.floor((w-1.5)/st)),s0=-(c-1)*st/2;for(let i=0;i<c;i++){inst(fg,'win',sx+s0+i*st,wy,d/2+.06,ww,wh,.14);inst(fg,'win',sx+s0+i*st,wy,-d/2-.06,ww,wh,.14)}
    c=Math.max(1,Math.floor((d-1.5)/st));s0=-(c-1)*st/2;for(let i=0;i<c;i++){inst(fg,'win',sx+w/2+.06,wy,s0+i*st,.14,wh,ww);inst(fg,'win',sx-w/2-.06,wy,s0+i*st,.14,wh,ww)}}}}
 const top=y0+n*fh;
 if(o.roof!==false){const rg=new T.Group();rg.userData.level=lv+n;vg.add(rg);M.floors.push(rg);const rx0=o.shift?o.shift(n-1):0;rg.userData.info={t:o.name+' · Roof',s:`Top of roof +${(top+.6).toFixed(2)} m`+(!o.tilt&&w*d>260?' · PV array and plant':'')};box(rg,o.roofRole||'roof',rx0,top+.3,0,w+(o.rover??.8),.6,d+(o.rover??.8),{rz:o.tilt||0});vg.userData.roof=rg;
  if(!o.tilt&&o.pv!==false&&w*d>260&&w>12&&d>10){for(let zz=-d/2+2.2;zz<d/2-1.6;zz+=2.3)inst(rg,'pv',rx0,top+1.05,zz,w-4,.06,1.7,0,null,-.28);box(rg,'concrete',rx0-w*.28,top+1.4,0,Math.min(6,w*.2),2,Math.min(5,d*.3))}
  if(!o.tilt&&o.parapet!==false){const W2=w+(o.rover??.8),D2=d+(o.rover??.8);[[0,D2/2,W2,.25],[0,-D2/2,W2,.25],[W2/2,0,.25,D2],[-W2/2,0,.25,D2]].forEach(([a,b2,c,e])=>box(rg,'slab',rx0+a,top+.95,b2,c,.7,e,{edge:false}))}}
 M.fps.push({name:o.name,x:o.x||0,z:o.z||0,w,d,ry:o.ry||0,floors:n,top:top+.6,lvTop:lv+n,kind:'vol',label:o.label!==false,use:o.use,y0});return vg}
function mass(o){const fl=o.floors,fh=o.fh||3.2,y0=o.y0||0,h=fl*fh,w=o.w,d=o.d,x=o.x,z=o.z,P=M.L.building;
 box(P,'mass',x,y0+h/2,z,w,h,d,{use:o.use}).userData.unit={t:(o.code||o.name||'Urban block'),s:`${LU_N[o.use]||'Mixed'} · ${fl} floors · ${fmt(w*d)} m² footprint · ${fmt(w*d*fl)} m² GFA`};box(P,'roof',x,y0+h+.25,z,w+.4,.5,d+.4,{edge:false});
 const st=3.6;for(let f=0;f<fl;f++){const y=y0+f*fh+fh*.55;let c=Math.floor((w-2)/st),s0=-(c-1)*st/2;for(let i=0;i<c;i++){inst(P,'win',x+s0+i*st,y,z+d/2+.06,1.7,fh*.5,.14);inst(P,'win',x+s0+i*st,y,z-d/2-.06,1.7,fh*.5,.14)}
  c=Math.floor((d-2)/st);s0=-(c-1)*st/2;for(let i=0;i<c;i++){inst(P,'win',x+w/2+.06,y,z+s0+i*st,.14,fh*.5,1.7);inst(P,'win',x-w/2-.06,y,z+s0+i*st,.14,fh*.5,1.7)}}
 M.fps.push({name:o.name,code:o.code,x,z,w,d,ry:0,floors:fl,top:y0+h+.5,kind:'block',label:o.label===true,use:o.use,y0});
 if(w*d>180)for(let zz=z-d/2+2;zz<z+d/2-1.5;zz+=2.4)if(M.R()<.5)inst(P,'pv',x,y0+h+.75,zz,w-3,.06,1.6,0,null,-.28)}
function zone(name,x,z,w,d,area,o={}){M.fps.push({name,x,z,w,d,ry:o.ry||0,floors:0,top:(o.y||hAt(x,z))+1,kind:'zone',area,label:true,note:o.note})}
function prism(parent,role,x,y,z,w,h,len,o={}){const sh=new T.Shape();if(o.gable){sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(0,h);sh.lineTo(-w/2,0)}else{sh.moveTo(0,0);sh.lineTo(w,0);sh.lineTo(0,h);sh.lineTo(0,0)}
 const g=new T.ExtrudeGeometry(sh,{depth:len,bevelEnabled:false});g.translate(0,0,-len/2);const m=mesh(parent,g,role,{edge:true});m.position.set(x,y,z);if(o.ry)m.rotation.y=o.ry;return m}
function skinFor(p){const s=(p.s+' '+p.ty).toLowerCase();if(/house|chapel|pier/.test(s)&&!/orchard/.test(s))return'concrete';if(/mill|hotel|kiln|works|hearth|brick/.test(s))return'brick';if(/library|clinic|school|timber|baths|sundial|campus|station|orchard/.test(s))return'timber';return'concrete'}


/* ---------- principle helpers ---------- */
function reg(x,z,w,d,pad=0){(M.keep||(M.keep=[])).push([x-w/2-pad,x+w/2+pad,z-d/2-pad,z+d/2+pad])}
function free(x,z,r=1.5){if(M.keep)for(const k of M.keep)if(x>k[0]-r&&x<k[1]+r&&z>k[2]-r&&z<k[3]+r)return false;
 for(const f of M.fps){if(f.kind==='zone'||!f.floors)continue;const c=Math.cos(f.ry),s=Math.sin(f.ry),dx=x-f.x,dz=z-f.z,lx=dx*c-dz*s,lz=dx*s+dz*c;if(Math.abs(lx)<f.w/2+r&&Math.abs(lz)<f.d/2+r)return false}return true}
const WL=new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.85});
function bridge(x0,z0,x1,z1,w,y,o={}){const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),ry=Math.atan2(dx,dz),cx=(x0+x1)/2,cz=(z0+z1)/2,P=M.L.building,px=Math.cos(ry),pz=-Math.sin(ry),base=o.base??0;
 box(P,o.role||'concrete',cx,y,cz,w,.8,L,{ry}).userData.unit={t:o.name||'Bridge',s:`${Math.round(L)} m · ${w} m wide · piers every ${o.span||24} m`};for(const s of[-1,1]){box(P,'balu',cx+px*s*(w/2-.1),y+.95,cz+pz*s*(w/2-.1),.06,1.1,L,{ry});box(P,'steel',cx+px*s*(w/2-.1),y+1.5,cz+pz*s*(w/2-.1),.1,.08,L,{ry})}
 const sp=o.span||24,n=Math.max(1,Math.floor(L/sp));for(let i=1;i<n;i++){const t=i/n,x=x0+dx*t,z=z0+dz*t;box(P,'concrete',x,(base+y)/2-.2,z,w*.6,y-base-.4,1.4,{ry})}
 for(const [x,z] of[[x0,z0],[x1,z1]])box(P,'concrete',x,(o.abase??0)+(y-(o.abase??0))/2,z,w+1.2,y-(o.abase??0),3,{ry});
 if(o.name)zone(o.name,cx,cz,w,L,0,{y:y+2,ry,note:Math.round(L)+' m span'});return L}
function boardwalk(pts,w,y,o={}){ribbon(M.L.building,pts,w,()=>y,'timber');for(let i=0;i<pts.length;i+=2){const p=pts[i],b=hAt(p.x,p.z)-(o.wet?1.4:0);inst(M.L.building,'post',p.x,(b+y)/2,p.z,.22,y-b,.22)}
 for(let i=0;i<pts.length-1;i+=1){const a=pts[i],c=pts[i+1],L=a.distanceTo(c),ry=Math.atan2(c.x-a.x,c.z-a.z),px=Math.cos(ry),pz=-Math.sin(ry);for(const s of[-1,1])inst(M.L.building,'post',(a.x+c.x)/2+px*s*w/2,y+.95,(a.z+c.z)/2+pz*s*w/2,.08,.08,L,ry)}}
function house(x,z,w,d,fl,ry,style,o={}){const P=o.parent||M.L.building,h=fl*3+.4,y0=o.y||0,g=new T.Group();g.position.set(x,y0,z);g.rotation.y=ry||0;P.add(g);
 const role=style==='dutch'?'brick':style==='lisbon'?'stucco':style==='nordic'?'timber':style==='stone'?'stone':'brick',PAST=[0xf2d7a6,0xe8b4a0,0xcfe0e3,0xf4efe4,0xe7c97a,0xb9d0b2],use=style==='lisbon'?String(PAST[(M.R()*PAST.length)|0]):undefined,pt=o.pitch??w*.42;
 g.userData.unit={t:o.name||(style==='dutch'?'Town house':style==='lisbon'?'Terraced house':'Home'),s:`${fl} floor${fl>1?'s':''} · ${fmt(w*d)} m² footprint`};box(g,role,0,h/2,0,w,h,d,{use});if(o.flat)box(g,'roof',0,h+.2,0,w+.3,.4,d+.3);else prism(g,style==='lisbon'?'tile':'roofdark',0,h,0,w+.6,pt,d+.5,{gable:true});
 for(let f=0;f<fl;f++){const yy=f*3+1.8;for(let zz=-d/2+1.8;zz<d/2-1;zz+=3){inst(g,'win',w/2+.06,yy,zz,.14,1.5,1.1);inst(g,'win',-w/2-.06,yy,zz,.14,1.5,1.1)}inst(g,'win',0,yy,d/2+.06,1.2,1.5,.14);inst(g,'win',0,yy,-d/2-.06,1.2,1.5,.14)}
 M.fps.push({name:o.name||'Home',x,z,w,d,ry:ry||0,floors:fl,top:y0+h+pt,kind:'block',label:false,use:o.use||'res',y0});return g}
function pitch(x,z,w,d){box(M.L.ground,'lawn',x,.14,z,w,.1,d,{edge:false});const y=.22,a=w/2-2,b=d/2-2,seg=[x-a,y,z-b,x+a,y,z-b,x+a,y,z-b,x+a,y,z+b,x+a,y,z+b,x-a,y,z+b,x-a,y,z+b,x-a,y,z-b,x,y,z-b,x,y,z+b];
 for(let i=0;i<24;i++){const t=i/24*Math.PI*2,t2=(i+1)/24*Math.PI*2;seg.push(x+Math.cos(t)*Math.min(6,d/6),y,z+Math.sin(t)*Math.min(6,d/6),x+Math.cos(t2)*Math.min(6,d/6),y,z+Math.sin(t2)*Math.min(6,d/6))}lines(M.L.ground,seg,WL);reg(x,z,w,d)}
function play(x,z,w,d,n=8){box(M.L.ground,'play',x,.13,z,w,.1,d,{edge:false});const C=[0xff6a3d,0xe8b24a,0x3f7f6b,0x2f5f8d];for(let i=0;i<n;i++)inst(M.L.building,'container',x+(M.R()-.5)*(w-3),.9,z+(M.R()-.5)*(d-3),1+M.R()*2,1.6,1+M.R()*2,M.R()*3,C[i%4]);reg(x,z,w,d)}
function benches(x0,x1,z,step,y=0){if(ASSETS){for(let x=x0;x<=x1;x+=step)asset(M.R()<.5?'bench_timber':'bench_backless',x,y,z,0,1,0xd8d4cc,M.L.building);return}for(let x=x0;x<=x1;x+=step)inst(M.L.building,'timber',x,y+.45,z,1.8,.12,.5)}
function hedge(x,z,w,d,h=1.2){box(M.L.land,'hedge',x,h/2,z,w,h,d,{edge:false})}
function meadow(x,z,w,d,n){const C=[0xf3e07a,0xf6f2ea,0xb98ad1,0xe9873f];for(let i=0;i<n;i++){const px=x+(M.R()-.5)*w,pz=z+(M.R()-.5)*d,y=hAt(px,pz);if(M.R()<.5)inst(M.L.land,'reed',px,y+.4,pz,.22,.8,.22);else inst(M.L.land,'canopy',px,y+.45,pz,.28,.22,.28,0,C[(M.R()*4)|0])}}
function pond(x,z,rx,rz,y){const m=new T.Mesh(new T.CircleGeometry(1,48),mat('water'));m.rotation.x=-Math.PI/2;m.scale.set(rx,rz,1);m.position.set(x,y,z);M.L.water.add(m);const e=new T.Mesh(new T.RingGeometry(.97,1.06,48),mat('stone'));e.rotation.x=-Math.PI/2;e.scale.set(rx,rz,1);e.position.set(x,y+.06,z);M.L.ground.add(e);reg(x,z,rx*2,rz*2)}
function canal(x,z,w,d,o={}){box(M.L.water,'water',x,.06,z,w,.1,d,{edge:false});const hz=w>d;for(const s of[-1,1])box(M.L.ground,'stone',hz?x:x+s*(w/2+.6),.35,hz?z+s*(d/2+.6):z,hz?w:1.2,.7,hz?1.2:d,{edge:false});reg(x,z,w,d,1)}
function road(x,z,w,d,o={}){box(M.L.ground,'road',x,.07,z,w,.12,d,{edge:false,walk:o.walk,park:o.park,street:o.street});reg(x,z,w+(w>d?0:7),d+(w>d?7:0))}
function animals(n,x,z,w,d,col,s=1){for(let i=0;i<n;i++){const px=x+(M.R()-.5)*w,pz=z+(M.R()-.5)*d,y=hAt(px,pz);inst(M.L.land,'canopy',px,y+.7*s,pz,.9*s,.6*s,.5*s,M.R()*6,col)}}
function containers(x,z,cols,rows,tiers){const C=[0xb5523a,0x2f5f8d,0x3f7f6b,0xe8b24a,0x8d969e,0x6b2f45];for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)for(let k=0;k<1+((M.R()*tiers)|0);k++)inst(M.L.building,'container',x+i*12.6,1.3+k*2.6,z+j*2.6,12.2,2.5,2.4,0,C[(M.R()*C.length)|0])}
function kiln(x,z,r,h){const g=new T.CylinderGeometry(r*.45,r,h,24,1,true);const m=mesh(M.L.building,g,'brick',{edge:false});m.userData.unit={t:'Bottle kiln',s:`${h} m high · restored`};m.position.set(x,h/2,z);M.fps.push({name:'Bottle kiln',x,z,w:r*2,d:r*2,ry:0,floors:1,top:h,kind:'vol',label:false,y0:0})}

/* ---------- finishing kit: kerbs, markings, footpaths, parking, crossings, lights ---------- */
function kerbs(x,top,z,w,d,t,h,all){const P=M.L.ground,hz=w>=d;const sides=all||Math.max(w,d)/Math.min(w,d)<3.5?[0,1,2,3]:hz?[0,1]:[2,3];
 for(const k of sides){if(k<2)box(P,'kerb',x,top+h/2,z+(k?1:-1)*(d/2-t/2),w,h,t,{edge:false,plain:true,shadow:false});else box(P,'kerb',x+(k===3?1:-1)*(w/2-t/2),top+h/2,z,t,h,d-2*t,{edge:false,plain:true,shadow:false})}}
function roadKit(x,top,z,w,d,o){const hz=w>=d,L=Math.max(w,d),Wd=Math.min(w,d),P=M.L.ground,y=top+.015;
 const at=(a,b)=>hz?[x+a,z+b]:[x+b,z+a],paint=(a,b,la,lb)=>{const [px,pz]=at(a,b);inst(P,'paint',px,y,pz,hz?la:lb,.02,hz?lb:la)};
 if((L/Wd>=3.5||o.street)&&Wd<=34){kerbs(x,top,z,w,d,.3,.15);
  if(o.park&&Wd>=6&&L>14){const bb=Wd/2-1.2;for(let a=-L/2+2;a<L/2-6;a+=6.2){paint(a,bb,.12,2.2);if(M.R()<.58){const [px,pz]=at(a+3.1,bb);if(ASSETS)asset(pickA(M.R,CARS),px,top+.02,pz,(hz?0:Math.PI/2)+(M.R()<.5?Math.PI:0),1,CARC[(M.R()*CARC.length)|0]);else{inst(M.L.land,'car',px,top+.62,pz,4.3,.9,1.85,hz?0:Math.PI/2,CARC[(M.R()*CARC.length)|0]);inst(M.L.land,'carglass',px,top+1.32,pz,2.3,.6,1.65,hz?0:Math.PI/2)}}}}
  for(let a=-L/2+2;a<L/2-2;a+=9)paint(a+1.5,0,3,.15);
  if(Wd>=13)for(const s of[-1,1])for(let a=-L/2+2;a<L/2-2;a+=9)paint(a+1.5,s*Wd/4,3,.12);
  for(const s of[-1,1])paint(0,s*(Wd/2-.75),L-2,.12);
  for(let a=-L/2+60;a<L/2-30;a+=120)for(let b=-Wd/2+1.2;b<Wd/2-1;b+=1.1)paint(a,b,3.2,.55);
  if(o.walk!==false){for(const s of[-1,1]){const [px,pz]=at(0,s*(Wd/2+1.65));box(P,'site',px,top+.07,pz,hz?L:3.3,.14,hz?3.3:L,{edge:false,plain:true,shadow:false})}
   if(L>50){let k=0;for(let a=-L/2+14;a<L/2-6;a+=32){const s=(k++%2)?1:-1,[px,pz]=at(a,s*(Wd/2+2.6));if(ASSETS)lampAt(px,top,pz,Math.atan2(-(pz-z),(px-x))+Math.PI);else{inst(M.L.land,'steel',px,top+2.6,pz,.12,5.2,.12);inst(M.L.land,'lamp',px,top+5.2,pz,.3,.18,.3)}
    if(k%3===0){const [bx,bz]=at(a+8,-s*(Wd/2+2.4));inst(M.L.building,'timber',bx,top+.55,bz,hz?1.8:.5,.12,hz?.5:1.8)}}}}}
 else{kerbs(x,top,z,w,d,.3,.15,true);
  if(w*d<5200&&w>14&&d>14){const rows=Math.max(1,Math.floor((Wd-4)/16));for(let r=0;r<rows;r++){const b0=-Wd/2+2+r*16;for(const bb of[b0+2.5,b0+13.5])for(let a=-L/2+2;a<=L/2-2;a+=2.6)paint(a,bb,.12,5);paint(0,b0+8,L-4,.12)}}}}
function pool(x,z,w,d,o={}){const y=o.y||0,c=.8;[[0,d/2+c/2,w+2*c,c],[0,-d/2-c/2,w+2*c,c],[w/2+c/2,0,c,d],[-w/2-c/2,0,c,d]].forEach(([a,b,ww,dd])=>box(M.L.ground,'stone',x+a,y+.15,z+b,ww,.3,dd,{edge:false,plain:true}));box(M.L.ground,'pool',x,y-.6,z,w,1.3,d,{edge:false,plain:true,shadow:false});box(M.L.water,'pool',x,y+.18,z,w,.04,d,{edge:false}).userData.unit={t:'Pool',s:`${w} × ${d} m · heated`};box(M.L.ground,'site',x+w/2+4,y+.08,z,6,.1,d+4,{edge:false,plain:true});
 for(const s of[-1,1])inst(M.L.building,'steel',x+w/2-1.2+s*.3,y+.7,z-d/2+.15,.05,1,.05);
 const n=o.lounge?Math.floor(w/2.4):0;for(let i=0;i<n;i++){const lx=x-w/2+1.2+i*2.4;inst(M.L.building,'hull',lx,y+.45,z+d/2+2.2,.75,.3,1.9);if(i%2)inst(M.L.building,'fabric',lx+.9,y+2.1,z+d/2+2.2,2.2,.06,2.2)}reg(x,z,w+2,d+(o.lounge?6:2))}
function mooring(x0,x1,z,y){for(let x=x0;x<=x1;x+=18)inst(M.L.building,'steel',x,y+.35,z,.35,.7,.35)}
function edgeStrips(pts,width,yfn,parent){const P=[],I=[],n=pts.length;for(const s of[-1,1]){const base=P.length/3;for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],tx=b.x-a.x,tz=b.z-a.z,l=Math.hypot(tx,tz)||1,nx=-tz/l,nz=tx/l,p=pts[i],o0=s*width/2,o1=s*(width/2+.22);
  const x0=p.x+nx*o0,z0=p.z+nz*o0,x1=p.x+nx*o1,z1=p.z+nz*o1;P.push(x0,yfn(x0,z0)+.06,z0,x1,yfn(x1,z1)+.06,z1);if(i<n-1){const k=base+i*2;s>0?I.push(k,k+2,k+1,k+1,k+2,k+3):I.push(k,k+1,k+2,k+1,k+3,k+2)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,mat('kerb'));m.userData={role:'kerb'};m.receiveShadow=true;m.material.side=T.DoubleSide;parent.add(m)}
/* ---------- reflective water ---------- */
function waterMat(role){return GFX.water(role,S.wU)}
function waterLevel(){let best=null,ba=0;M.hasWater=false;const b=new T.Box3();M.L.water.traverse(o=>{if(!o.isMesh)return;b.setFromObject(o);const a=Math.min(4e5,(b.max.x-b.min.x)*(b.max.z-b.min.z));M.hasWater=true;if(a>ba){ba=a;best=b.max.y}});S.waterY=best??0;const sea=ba>=3.9e5;if(sea)M.L.water.traverse(o=>{if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&!o.userData.far){b.setFromObject(o);if(b.max.x-b.min.x>1500){o.userData.far=1;const k=M.R1*70/(b.max.x-b.min.x);if(k>1){o.scale.x*=k;o.scale.z*=k}}}});if(S.wU){S.wU.amp.value=M.waveK??(sea?1:.38);S.wU.shOn.value=0;if(sea&&M.p.d==='A')S.shore=1}}
/* what stands in the sea, seen from straight above: gives the shallows and the foam their place */
function shoreMap(){S.shore=0;const r=M.R1*1.7,n=1024;if(!S.shRT)S.shRT=new T.WebGLRenderTarget(n,n,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthBuffer:true});const c=new T.OrthographicCamera(-r,r,r,-r,1,2000);c.position.set(S.C.x,1000,S.C.z);c.up.set(0,0,-1);c.lookAt(S.C.x,0,S.C.z);c.far=1000-S.waterY-.02;c.updateProjectionMatrix();c.updateMatrixWorld();
 const vis=[];Object.entries(M.L).forEach(([k,g])=>{vis.push([g,g.visible]);g.visible=k==='ground'});scene.children.forEach(o=>{if(o!==root){vis.push([o,o.visible]);o.visible=false}});const om=scene.overrideMaterial,bg=scene.background,fg=scene.fog,cc=new T.Color();R3.getClearColor(cc);const ca=R3.getClearAlpha();scene.overrideMaterial=S.shM||(S.shM=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,fog:false}));scene.background=null;scene.fog=null;const au=R3.shadowMap.autoUpdate;R3.shadowMap.autoUpdate=false;
 R3.setClearColor(0,1);R3.setRenderTarget(S.shRT);R3.clear();R3.render(scene,c);R3.setRenderTarget(null);R3.setClearColor(cc,ca);R3.shadowMap.autoUpdate=au;scene.overrideMaterial=om;scene.background=bg;scene.fog=fg;vis.forEach(([o,v])=>o.visible=v);
 S.wU.shM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);S.wU.tSh.value=S.shRT.texture;S.wU.shOn.value=1}
function renderReflection(cam){if(S.shore&&M&&isReal())shoreMap();if(!M||!M.hasWater||!isReal()||!S.refRT)return;const h=S.waterY,mc=cam.isPerspectiveCamera?S.mcP:S.mcO;mc.copy(cam);
 const p=cam.position.clone();p.y=2*h-p.y;mc.position.copy(p);const dir=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion),tg=cam.position.clone().add(dir);tg.y=2*h-tg.y;
 const up=new T.Vector3(0,1,0).applyQuaternion(cam.quaternion);up.y=-up.y;mc.up.copy(up);mc.lookAt(tg);mc.updateMatrixWorld();mc.updateProjectionMatrix();
 const tm=S.wU.tMat.value;tm.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);tm.multiply(mc.projectionMatrix);tm.multiply(mc.matrixWorldInverse);
 M.L.water.visible=false;const lv=M.L.fp.visible;M.L.fp.visible=false;S.sky.position.copy(mc.position);
 R3.clippingPlanes=[S.wPlane.set(new T.Vector3(0,1,0),-h+.02)];S.wU.tRef.value=S.nul||(S.nul=GFX.tex2());R3.setRenderTarget(S.refRT);R3.clear();R3.render(scene,mc);R3.setRenderTarget(null);S.wU.tRef.value=S.refRT.texture;R3.clippingPlanes=S.clipG||[];
 M.L.water.visible=true;M.L.fp.visible=lv}

/* ---------- interiors: room layouts and furniture per floor ---------- */
const ROOMC={lobby:0xd9c9a6,read:0xc9b28a,kids:0xe8b24a,cafe:0xd98a5a,event:0xb59cff,wc:0x8fd2ff,store:0x9aa0a6,meet:0x6fd0a0,office:0xa8c4d6,home:0xe6d2b5,core:0x6a6f75,class:0xf0c87a,bed:0xd8b8c8,lab:0x9fd0c8,shop:0xff9a6b,bike:0xb0b7bd,corr:0xd6d2c8};
const USEN={lobby:'Entrance / lobby',read:'Reading / study',kids:'Children',cafe:'Food and drink',event:'Assembly',wc:'Sanitary',store:'Storage / plant',meet:'Meeting',office:'Work',home:'Dwelling',core:'Vertical circulation',class:'Teaching',bed:'Sleeping',lab:'Laboratory / workshop',shop:'Retail',bike:'Bicycle parking',corr:'Circulation'};
function progFor(o,f,n){const s=(o.name+' '+M.p.ty+' '+M.p.s).toLowerCase(),nm=o.name.toLowerCase();
 if(/bicycle|bike/.test(nm))return[['Bike parking','bike'],['Repair bench','lab'],['Bike parking','bike']];
 if(/podium|lobby|retail/.test(nm))return[['Entrance lobby','lobby'],['Café','cafe'],['Shop','shop'],['Parcels and post','store'],['Shop','shop']];
 if(/reading/.test(nm))return[['Entrance and returns','lobby'],['Reading room','read'],['Children’s library','kids'],['Café','cafe'],['Events room','event'],['WC','wc']];
 if(/stack|study/.test(nm))return[['Open stacks','store'],['Study carrels','read'],['Group room','meet'],['Open stacks','store'],['Staff office','office'],['WC','wc']];
 if(/sauna|pool hall/.test(nm))return[['Sauna','event'],['Changing','wc'],['Relax deck','lobby'],['Sauna','event']];
 if(/dining room|restaurant/.test(nm))return[['Dining room','cafe'],['Bar','cafe'],['Kitchen','store'],['WC','wc']];
 if(/chapel|church/.test(nm))return[['Nave','event'],['Sacristy','store']];
 if(/ticket|station/.test(nm))return[['Ticket hall','lobby'],['Kiosk','shop'],['Staff','office']];
 if(/classroom|learning street/.test(nm))return[['Classroom','class'],['Classroom','class'],['Group room','meet'],['Classroom','class'],['Staff room','office'],['WC','wc']];
 if(/hall and dining|weaving|market hall|pavilion hall|historic hall|glasshouse/.test(nm))return[['Main hall','event'],['Foyer','lobby'],['Servery','cafe'],['Store','store']];
 if(/lab/.test(nm))return[['Wet lab','lab'],['Dry lab','lab'],['Write-up','office'],['Plant room','store']];
 if(/consult|treatment|staff|waiting|clinic/.test(nm))return[['Consulting room','office'],['Treatment room','lab'],['Waiting','lobby'],['Consulting room','office'],['WC','wc']];
 if(/studio|factory|workshop|kiln/.test(nm))return[['Artist studio','office'],['Artist studio','office'],['Shared workshop','lab'],['Gallery','event']];
 if(/mill|74 rooms|hotel/.test(s))return f===0?[['Reception','lobby'],['Restaurant','cafe'],['Lounge','event'],['Back of house','store']]:[['Guest room','bed'],['Guest room','bed'],['Suite','bed'],['Linen','store'],['Guest room','bed']];
 if(/house/.test(s)&&M.p.d==='A')return /bedroom|cantilever/.test(nm)?[['Main bedroom','bed'],['Bathroom','wc'],['Bedroom','bed'],['Bedroom','bed']]:[['Living room','home'],['Kitchen and dining','cafe'],['Study','office'],['WC','wc']];
 if(/apartment|homes|tower|wing|crown|noise wall|clt/.test(nm))return f===0&&n>3?[['Entrance lobby','lobby'],['Bike store','bike'],['Shop','shop'],['Café','cafe']]:[['Apartment · 2 bed','home'],['Apartment · 1 bed','home'],['Apartment · 3 bed','home'],['Apartment · studio','home']];
 if(/insertion|warehouse|office|data|energy|research|faculty|engineering|humanities|medicine|union/.test(nm))return[['Open office','office'],['Meeting room','meet'],['Kitchen','cafe'],['Focus rooms','meet']];
 if(/library/.test(nm))return[['Reading room','read'],['Stacks','store'],['Study','meet']];
 if(/school/.test(nm))return[['Classroom','class'],['Classroom','class'],['Staff room','office'],['WC','wc']];
 return[['Main space','event'],['Support','store'],['Office','office'],['WC','wc']]}
function furnish(g,use,x,y,z,lx,lz){const I=(k,a,b,c,sx,sy,sz,ry,col)=>inst(g,k,a,b,c,sx,sy,sz,ry,col);
 const grid=(sx,sz,fn,cap=36)=>{const nx=Math.max(1,Math.floor((lx-1.4)/sx)),nz=Math.max(1,Math.floor((lz-1.4)/sz));let c=0;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){if(c++>=cap)return;fn(x-(nx-1)*sx/2+i*sx,z-(nz-1)*sz/2+j*sz)}};
 if(use==='class'||use==='read'||use==='office'||use==='meet')grid(2.4,2.2,(a,b)=>{I('timber',a,y+.74,b,1.4,.05,.7);I('fabric',a,y+.45,b+.6,.45,.45,.45)});
 else if(use==='kids')grid(2.6,2.6,(a,b)=>{I('timber',a,y+.5,b,1,.05,1);I('container',a+.7,y+.25,b+.7,.5,.5,.5,0,0xff6a3d)});
 else if(use==='cafe')grid(2.2,2.2,(a,b)=>{I('timber',a,y+.74,b,.8,.05,.8);I('fabric',a+.55,y+.45,b,.42,.45,.42);I('fabric',a-.55,y+.45,b,.42,.45,.42)});
 else if(use==='event')grid(1,1.1,(a,b)=>I('fabric',a,y+.45,b,.5,.45,.5),70);
 else if(use==='store')grid(2.4,1.8,(a,b)=>I('post',a,y+1.1,b,1.9,2.2,.45),24);
 else if(use==='bike')grid(.8,2.2,(a,b)=>I('bike',a,y+.55,b,.06,1.1,1.75),60);
 else if(use==='lab'||use==='shop')grid(3.2,2.4,(a,b)=>I('kerb',a,y+.45,b,2.4,.9,.8),20);
 else if(use==='wc')grid(1.3,2,(a,b)=>I('partition',a,y+1,b,.06,2,1.6),10);
 else if(use==='lobby'){I('timber',x,y+.55,z,Math.min(4,lx*.4),1.1,.8);I('canopy',x+lx*.3,y+.8,z,.6,.8,.6,0,0x4f7a45)}
 else if(use==='home'){I('fabric',x-lx*.2,y+.4,z,2.2,.8,.9);I('timber',x+lx*.15,y+.74,z,1.6,.05,.9);I('kerb',x+lx*.32,y+.45,z-lz*.3,Math.min(3,lx*.3),.9,.6);I('hull',x-lx*.2,y+.3,z+lz*.25,1.6,.5,2)}
 else if(use==='bed'){I('hull',x,y+.3,z,1.6,.5,2.1);I('timber',x+1.2,y+.3,z-.7,.45,.5,.45)}
 else if(use==='core'){for(let k=0;k<10;k++)I('concrete',x-lx*.2,y+.09+k*.17,z-lz*.3+k*.28,1.2,.17,.28);I('steel',x+lx*.2,y+1.3,z,1.6,2.6,1.6)}}
function layoutFloor(ig,o,f,n,sx,yf,w,d,fh){const pr=progFor(o,f,n),hz=w>=d,L=(hz?w:d)-.6,D=(hz?d:w)-.6,ph=Math.min(2.6,fh-.6),rooms=[];
 const at=(a,b)=>hz?[sx+a,b]:[sx+b,a],wall=(a,b,la,lb)=>{const [x,z]=at(a,b);box(ig,'partition',x,yf+ph/2,z,hz?la:lb,ph,hz?lb:la,{edge:false,shadow:false})};
 const two=D>10,bands=two?[[-(D/4+.5),D/2-1],[(D/4+.5),D/2-1]]:[[0,D]];
 if(two){const [x,z]=at(0,0);const m=box(ig,'paint',x,yf+.03,z,hz?L:2,.04,hz?2:L,{use:String(ROOMC.corr),edge:false,shadow:false});m.userData.info={t:'Corridor',s:`${fmt(L*2)} m² · 2.0 m clear width`}}
 const core=n>2&&w*d>300;let k=0;
 bands.forEach(([bc,bd],bi)=>{const cnt=Math.max(1,Math.min(8,Math.round(L/7.5))),rl=L/cnt;
  for(let i=0;i<cnt;i++){let [nm,use]=pr[k++%pr.length];if(core&&bi===0&&i===Math.floor(cnt/2)){nm='Stair and lift core';use='core'}
   const [x,z]=at(-L/2+rl*(i+.5),bc),ar=rl*bd;
   const m=box(ig,'paint',x,yf+.03,z,hz?rl-.2:bd-.2,.04,hz?bd-.2:rl-.2,{use:String(ROOMC[use]),edge:false,shadow:false});
   m.userData.info={t:nm,s:`${fmt(ar)} m² · ${USEN[use]} · ${o.name} · L${(o.level0||0)+f}`};
   if(i>0)wall(-L/2+rl*i,bc,.12,bd);furnish(ig,use,x,yf,z,hz?rl:bd,hz?bd:rl);rooms.push({nm,use,ar,local:new T.Vector3(x,yf+1.4,z)});
   if(two){const ec=bc>0?bc-bd/2:bc+bd/2;wall(-L/2+rl*i+rl/2+.6,ec,rl-1.4,.12)}}});
 for(const s of[-1,1]){const [x,z]=at(0,s*D/2);box(ig,'partition',x,yf+ph/2,z,hz?L:.15,ph,hz?.15:L,{edge:false,shadow:false})}
 return rooms}

const LEAD=new T.LineBasicMaterial({color:0xff6a3d,transparent:true,opacity:.9,depthTest:false});
/* ---------- generators ---------- */
/* ---------- street networks, kerbside parking, garages ---------- */
function streets(xs,zs,x0,x1,z0,z1,w=6.4,o={}){const cut=w/2+3.3,inR=(v,a,b)=>v>=a-1&&v<=b+1,X=xs.filter(x=>inR(x,x0,x1)).sort((a,b)=>a-b),Z=zs.filter(z=>inR(z,z0,z1)).sort((a,b)=>a-b),near=(arr,v)=>arr.some(t=>Math.abs(t-v)<.5);
 for(const z of zs){const st=[x0,...X.filter(x=>x>x0+1&&x<x1-1),x1];for(let k=0;k<st.length-1;k++){const a=st[k]+(near(X,st[k])?cut:0),b=st[k+1]-(near(X,st[k+1])?cut:0);if(b-a>3)road((a+b)/2,z,b-a,w,{park:o.park!==false&&b-a>24,street:true})}}
 for(const x of xs){const st=[z0,...Z.filter(z=>z>z0+1&&z<z1-1),z1];for(let k=0;k<st.length-1;k++){const a=st[k]+(near(Z,st[k])?cut:0),b=st[k+1]-(near(Z,st[k+1])?cut:0);if(b-a>3)road(x,(a+b)/2,w,b-a,{park:o.park!==false&&b-a>24,street:true})}}
 for(const x of X)for(const z of Z){box(M.L.ground,'road',x,.07,z,w+6.6,.12,w+6.6,{edge:false,plain:true});reg(x,z,w+6.6,w+6.6);
  for(const s of[-1,1])for(let b=-w/2+.6;b<w/2-.3;b+=1.1){inst(M.L.ground,'paint',x+s*(w/2+1.65),.145,z+b,3,.02,.5);inst(M.L.ground,'paint',x+b,.145,z+s*(w/2+1.65),.5,.02,3)}}}
function garage(x,z,w,d,fl=4,name='Parking garage'){const g=new T.Group();g.position.set(x,0,z);P_().add(g);const fh=3,cc=CARC;
 for(let f=0;f<=fl;f++){box(g,'concrete',0,f*fh+.2,0,w,.4,d);if(f<fl){for(let a=-w/2+.5;a<=w/2-.4;a+=8)for(const b of[-d/2+.4,0,d/2-.4])box(g,'concrete',a,f*fh+fh/2+.2,b,.6,fh-.4,.6,{edge:false});
  for(const b of[-d/2+.15,d/2-.15])box(g,'concrete',0,f*fh+1.1,b,w,.9,.25,{edge:false});
  const n=Math.floor((w-4)/2.6);for(let i=0;i<n;i++)for(const s of[-1,1])if(M.R()<.7){const cx=-w/2+2+i*2.6,cz=s*d/4;inst(g,'car',cx,f*fh+.95,cz,1.85,.9,4.4,0,cc[(M.R()*cc.length)|0]);inst(g,'carglass',cx,f*fh+1.65,cz-.2*s,1.65,.6,2.4,0)}}}
 box(g,'concrete',w/2+3.5,fh/2,0,7,.4,Math.hypot(d*.7,fh),{rx:Math.atan2(fh,d*.7)});
 const sp=Math.floor((w-4)/2.6)*2*fl;g.userData.unit={t:name,s:`${fl} decks · ${sp} spaces · EV charging`};M.fps.push({name,x,z,w,d,ry:0,floors:fl,top:fl*fh+.6,kind:'vol',label:true,y0:0});reg(x,z,w+8,d,2);return sp}

const GEN={};
GEN.library=(p,R)=>{const Lx=54+R()*26,D=20+R()*6,sk=skinFor(p);ground({water:D/2+16});site(Lx+40,D+28,0,-2);
 const lo=/baths/.test(p.s)?'Pool hall':/clinic/.test(p.s)?'Treatment floor':'Reading hall',up=/baths/.test(p.s)?'Sauna terraces':/clinic/.test(p.s)?'Consulting rooms':'Stacks and study';
 volume({name:lo,w:Lx,d:D,floors:1,fh:5.2,skin:'glass',fin:3.2,roof:false});
 const uw=Lx*(.58+R()*.16),ux=(R()-.5)*Lx*.18;volume({name:up,x:ux,z:-1.5,w:uw,d:D+4,y0:5.2,floors:2,fh:4,skin:sk,level0:1,tilt:.045,rover:3.4,wstep:4.2,ww:1.2,wh:2.2});
 if(/baths/.test(p.s))for(let i=0;i<3;i++)box(M.L.water,'water',-Lx/3+i*Lx/3,-.4,D/2+8,Lx/3.6,.3,8,{edge:false});
 for(let x=-Lx/2-10;x<=Lx/2+10;x+=9)tree(x,-D/2-14,1);for(let i=0;i<10;i++)tree(-Lx/2-30-R()*40,-R()*40,1);
 context(Lx*1.15,300,40,6,24,(x,z)=>z<-D/2-24);M.R1=Lx*.78;M.cy=6};
GEN.tower=(p,R)=>{const water=/kestrel/.test(p.s);water?ground({water:46}):ground();site(96,80,0,-4);
 volume({name:'Podium · lobby and retail',w:46,d:34,floors:2,fh:5,skin:'glass',fin:3.4,roof:false});let y=10,lv=2;
 const timber=/timber/.test(p.s),secs=timber?[[10,30,20]]:[[16+((R()*7)|0),28,22],[6+((R()*4)|0),22,19],[4+((R()*4)|0),15,15]];
 secs.forEach(([n,w,d],i)=>{volume({name:(timber?'Timber apartments':['Lower tower','Middle tower','Crown'][i])+' · '+n+' floors',w,d,y0:y,floors:n,fh:3.2,skin:timber?'timber':'glass',fin:2.6,balc:timber?0:1.6,over:.5,level0:lv,shift:timber?null:f=>(((f*7)%5)-2)*.7,wstep:3.2,ww:2,roof:i===secs.length-1||timber});y+=n*3.2;lv+=n});
 if(!timber)box(M.L.building,'steel',0,y+7,0,.5,14,.5);
 for(let i=0;i<14;i++)tree(-44+i*7,-38,1);context(70,300,60,12,52,water?(x,z)=>z<30:null);M.R1=Math.max(60,y*.74);M.cy=y*.45;M.hk=1.35};
GEN.house=(p,R)=>{ground();M.tc=[0x2d5537,0x3a6a43,0x4f7a45];
 if(/orchard/.test(p.s)){site(70,40);[[-20,-4],[0,3],[20,-3]].forEach((c,i)=>volume({name:['Living pavilion','Kitchen pavilion','Bedroom pavilion'][i],x:c[0],z:c[1],w:14,d:8,floors:1,fh:3.8,skin:'timber',ry:(i-1)*.12,tilt:.06,rover:2,wstep:3,ww:1.4,wh:2.2}));
  box(M.L.building,'timber',0,3.1,0,46,.3,3.2);for(let i=0;i<7;i++)for(let j=0;j<6;j++){const x=-45+i*15+(R()-.5)*3,z=-28+j*12+(R()-.5)*3;if(Math.abs(z)<14&&Math.abs(x)<30)continue;M.tc=[0x6b9450,0x7aa05a,0x8fb062];tree(x,z,.7)}M.R1=42;M.cy=3;return}
 site(46,34,-2,2);volume({name:'Living level',w:18,d:12,floors:1,fh:3.4,skin:'glass',fin:2.4,roof:false});
 volume({name:'Bedroom cantilever',x:5,z:0,w:27,d:9.5,y0:3.4,floors:1,fh:3.4,skin:'concrete',strip:true,wh:1.3,level0:1,rover:.6});
 pool(-8,11,15,4.6,{lounge:1});box(M.L.building,'timber',4,.2,9,12,.3,5);
 for(let i=0;i<90;i++){const a=R()*Math.PI*2,r=24+R()*70;tree(Math.cos(a)*r,Math.sin(a)*r,1.1,'pine')}M.R1=30;M.cy=3};
GEN.pavilion=(p,R)=>{ground();
 if(/pier/.test(p.s)){ground({water:6});site(50,14,0,-2);for(let i=0;i<4;i++)for(let j=0;j<2;j++){const c=box(M.L.building,'steel',-12+i*8,1.6,8+j*10,.5,5.8,.5)}
  volume({name:'Dining room',x:0,z:13,w:32,d:15,y0:4.4,floors:1,fh:4,skin:'glass',fin:2.6,rover:3});context(40,200,30,6,18,(x,z)=>z<-10);M.R1=30;M.cy=5;return}
 if(/sundial/.test(p.s)){site(40,30);volume({name:'Pavilion hall',w:20,d:12,floors:1,fh:4.6,skin:'timber',win:false,roof:false});
  const rg=new T.Group();rg.userData.level=1;M.L.building.add(rg);M.floors.push(rg);box(rg,'roof',-5.6,4.9,0,8.8,.5,13);box(rg,'roof',5.6,4.9,0,8.8,.5,13);box(rg,'slit',0,4.2,0,.6,.2,12.4,{edge:false});
  for(let i=0;i<16;i++)tree(-30+R()*60,-22-R()*16,.9);context(50,200,30,6,16);M.R1=24;M.cy=3;return}
 site(56,52,0,6);volume({name:'Chapel',w:12,d:10,floors:1,fh:15,skin:'concrete',win:false,tilt:.14,rover:1.6});
 box(M.L.building,'slit',-1,7.6,5.08,.6,14,.12,{edge:false});box(M.L.building,'concrete',-9,6.5,1,.9,13,14,{rz:.08});
 box(M.L.water,'water',0,.1,20,34,.14,18,{edge:false});box(M.L.ground,'concrete',0,.05,20,36,.1,20,{edge:false});for(let i=0;i<5;i++)box(M.L.building,'concrete',0,.12+i*.0,6.5+i*1.6,6-i*.6,.24,1.4);
 M.tc=[0x7aa05a,0x8fb062,0x6b9450];for(let i=0;i<30;i++){const a=R()*Math.PI*2,r=26+R()*40;tree(Math.cos(a)*r,Math.sin(a)*r-6,.9)}zone('Reflecting pool',0,20,34,18,34*18,{y:.3});M.R1=28;M.cy=6};
GEN.reuse=(p,R)=>{ground();const W=46+R()*22,D=24+R()*8,glassHall=/greenhouse/.test(p.s),sk=glassHall?'glass':(/school/.test(p.s)?'brick':skinFor(p)==='timber'?'brick':skinFor(p)),aw=14+R()*6;
 site(W+aw+46,D+44,aw/2,0);const vg=volume({name:glassHall?'Glasshouse hall':'Historic hall',x:0,w:W,d:D,floors:1,fh:9,skin:sk,ww:2.2,wh:5,wstep:4.2,roof:false,fin:3.5,core:false});
 const rg=new T.Group();rg.userData.level=1;vg.add(rg);M.floors.push(rg);const n=Math.max(4,Math.round(W/8)),tw=W/n;
 for(let i=0;i<n;i++){prism(rg,'roof',-W/2+i*tw,9,0,tw,4.2,D);box(rg,'glass',-W/2+i*tw+.12,11.1,0,.15,4,D-1)}
 if(glassHall)[[-W/4,0],[W/4,0]].forEach(c=>box(M.L.building,'concrete',c[0],4.5,c[1],W/4,9,D*.5));
 if(R()<.75||/mill|kiln|works/.test(p.s)){const ch=mesh(M.L.building,G.cyl,'brick',{edge:false});ch.scale.set(2.2,38,2.2);ch.position.set(-W/2+4,19,-D/2-3.4)}
 volume({name:'New insertion',x:W/2+aw/2+1,w:aw,d:D,floors:3,fh:4.4,skin:'glass',fin:2.8});
 for(let x=-W/2;x<W/2+aw;x+=8)tree(x,D/2+12,1);context(W*.9,300,50,8,26);M.R1=(W+aw)*.62;M.cy=6};
GEN.canopy=(p,R)=>{ground();
 if(/theatre/.test(p.s)){site(110,90,0,-6,'rock');for(let row=0;row<10;row++){const r=16+row*2.3;for(let k=0;k<15;k++){const a=(-70+k*10)*Math.PI/180,x=Math.sin(a)*r,z=-Math.cos(a)*r;box(M.L.building,'rock',x,row*.72+.36,z,4.1,.72,2.3,{ry:-a})}}
  box(M.L.building,'timber',0,.6,8,20,1.2,11);const g=new T.PlaneGeometry(26,16,20,12);g.rotateX(-Math.PI/2);const ps=g.attributes.position;for(let i=0;i<ps.count;i++){const x=ps.getX(i),z=ps.getZ(i);ps.setY(i,9+(x*x/120)-(z*z/90))}g.computeVertexNormals();const f=mesh(M.L.building,g,'fabric');f.position.z=8;
  [[-13,0],[13,0],[-13,16],[13,16]].forEach(c=>box(M.L.building,'steel',c[0],6,c[1],.4,12,.4));
  for(let i=0;i<70;i++){const a=(-110+R()*220)*Math.PI/180,r=48+R()*14,h=8+R()*20;box(M.L.context,'rock',Math.sin(a)*r,h/2,-Math.cos(a)*r,10+R()*10,h,8+R()*6,{ry:-a})}
  zone('Seating · 1,200',0,-24,48,26,1200*.6);zone('Stage',0,8,20,11,220);M.R1=50;M.cy=4;return}
 site(96,54);const g=new T.PlaneGeometry(80,40,56,28);g.rotateX(-Math.PI/2);const ps=g.attributes.position;const hz=(x,z)=>10.5+3*Math.sin(x*.085+z*.03)+1.1*Math.cos(z*.16)+.6*Math.sin(x*.21);
 for(let i=0;i<ps.count;i++)ps.setY(i,hz(ps.getX(i),ps.getZ(i)));g.computeVertexNormals();const rg=new T.Group();rg.userData.level=1;M.L.building.add(rg);M.floors.push(rg);mesh(rg,g,'shell');
 const wg=new T.PlaneGeometry(80,40,20,10);wg.rotateX(-Math.PI/2);const wp=wg.attributes.position;for(let i=0;i<wp.count;i++)wp.setY(i,hz(wp.getX(i),wp.getZ(i))-.25);const wl=new T.LineSegments(new T.WireframeGeometry(wg),new T.LineBasicMaterial({color:0x5a3a20,transparent:true,opacity:.6}));rg.add(wl);
 [-27,-9,9,27].forEach(x=>[-9,9].forEach(zc=>{const top=hz(x,zc)-.3;box(M.L.building,'timber',x,top/2*.75,zc,.8,top*.75,.8);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>box(M.L.building,'timber',x+a*2.6,top*.86,zc+b*2.6,.42,top*.34,.42,{rz:-a*.6,rx:b*.6}))}));
 const SC=[0xff6a3d,0xe8b24a,0x3f7f6b,0x2f5f8d];for(let i=0;i<12;i++)for(let j=0;j<5;j++){const x=-33+i*6,z=-14+j*7;if(j===2)continue;inst(M.L.building,'stall',x,1.1,z,4.4,2.2,3.6,0,SC[(i+j)%4])}
 context(70,280,60,10,26);zone('Market floor · 60 stalls',0,0,80,40,3200);M.R1=52;M.cy=5};
GEN.courtyard=(p,R)=>{ground();site(170,80);[[-44,0,'A'],[44,0,'B']].forEach(([cx,cz,k])=>{const W=74,Dd=58,dp=12,fl=5;
 [['north wing',0,-Dd/2+dp/2,W,dp],['south wing',0,Dd/2-dp/2,W,dp],['east wing',W/2-dp/2,0,dp,Dd-2*dp],['west wing',-W/2+dp/2,0,dp,Dd-2*dp]].forEach(([n,x,z,w,d],i)=>volume({name:'Block '+k+' · '+n,x:cx+x,z:cz+z,w,d,floors:fl,fh:3.1,skin:'brick',wstep:3.2,ww:1.5,label:i===0}));
 box(M.L.ground,'lawn',cx,.12,cz,W-2*dp-2,.2,Dd-2*dp-2,{edge:false});for(let i=0;i<9;i++)tree(cx+(R()-.5)*(W-34),cz+(R()-.5)*(Dd-34),.9);zone('Courtyard garden '+k,cx,cz,W-2*dp,Dd-2*dp,(W-2*dp)*(Dd-2*dp),{y:2})});
 context(110,320,50,10,24);M.R1=90;M.cy=6};
GEN.station=(p,R)=>{ground();site(140,46,0,0,'road');box(M.L.ground,'concrete',0,.45,6,96,.9,10);
 for(const z of[-6,-3])for(const s of[-.7,.7])box(M.L.ground,'rail',0,.15,z+s,400,.2,.2,{edge:false});
 box(M.L.building,'glass',10,2.2,-4.5,28,3.2,2.6);box(M.L.building,'concrete',10,.6,-4.5,28,.8,2.6);
 const ms=mesh(M.L.building,G.cyl,'steel');ms.scale.set(.6,28,.6);ms.position.set(-40,14,6);
 const rg=new T.Group();rg.userData.level=1;M.L.building.add(rg);M.floors.push(rg);box(rg,'timber',4,8,2,78,.7,20,{rz:.05});
 const seg=[];for(let i=0;i<6;i++){const x=-30+i*14;seg.push(-40,28,6,x,8+(x-4)*.05,-8,-40,28,6,x,8+(x-4)*.05,12)}lines(M.L.building,seg);
 volume({name:'Ticket hall',x:-20,z:9,w:10,d:7,floors:1,fh:3.6,skin:'glass',fin:2});zone('Platform canopy',4,2,78,20,1560,{y:9});
 for(let x=-60;x<=60;x+=10){tree(x,22,1);tree(x,-22,1)}context(45,260,60,10,28,(x,z)=>Math.abs(z)>30);M.R1=60;M.cy=5};
GEN.masterplan=(p,R)=>{ground();const cols=5+((R()*2)|0),rows=4,bw=44,bd=36,st=18,ox=-(cols*(bw+st)-st)/2,oz=-(rows*(bd+st)-st)/2;
 site(cols*(bw+st)+st,rows*(bd+st)+st,0,0,'road');const park=[(R()*cols)|0,1+((R()*2)|0)],USES=['res','res','res','mixed','mixed','civic','work'];let tw=0;
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const cx=ox+i*(bw+st)+bw/2,cz=oz+j*(bd+st)+bd/2,code='B'+(i+1)+'ABCD'[j];box(M.L.ground,'site',cx,.12,cz,bw,.14,bd,{edge:false});
  if(i===park[0]&&j===park[1]){box(M.L.ground,'lawn',cx,.2,cz,bw-2,.16,bd-2,{edge:false,use:'green'});const pd=new T.Mesh(new T.CircleGeometry(8,32),mat('water'));pd.rotation.x=-Math.PI/2;pd.position.set(cx+6,.32,cz);M.L.water.add(pd);
   for(let k=0;k<18;k++)tree(cx+(R()-.5)*(bw-8),cz+(R()-.5)*(bd-8),.9);M.fps.push({name:'Central park',code,x:cx,z:cz,w:bw,d:bd,ry:0,floors:0,top:1,kind:'block',use:'green',label:false});continue}
  const use=USES[(R()*USES.length)|0],fl=use==='civic'?3:4+((R()*4)|0),dp=12;
  if(tw<2&&j===1&&R()<.35){tw++;mass({name:'Tower '+code,code,x:cx+bw/2-9,z:cz-bd/2+9,w:16,d:16,floors:16+((R()*10)|0),use:'mixed'});mass({name:code+' wing',code,x:cx-8,z:cz+bd/2-dp/2,w:bw-16,d:dp,floors:fl,use});continue}
  [[0,-bd/2+dp/2,bw,dp],[0,bd/2-dp/2,bw,dp],[bw/2-dp/2,0,dp,bd-2*dp],[-bw/2+dp/2,0,dp,bd-2*dp]].forEach(([x,z,w,d],k)=>mass({name:code,code:k?null:code,x:cx+x,z:cz+z,w,d,floors:fl-(k%2),use}));
  box(M.L.ground,'lawn',cx,.2,cz,bw-2*dp-1,.12,bd-2*dp-1,{edge:false});if(R()<.6)tree(cx,cz,.7)}
 const zc=oz+rows*(bd+st)+16;box(M.L.water,'water',0,.12,zc,cols*(bw+st)+120,.16,22,{edge:false});box(M.L.ground,'path',0,.1,zc-14,cols*(bw+st)+120,.1,6,{edge:false});for(let x=ox-40;x<-ox+40;x+=11)tree(x,zc-20,1);
 const zt=oz+2*(bd+st)-st/2;for(const s of[-.8,.8])box(M.L.ground,'rail',0,.25,zt+s,cols*(bw+st)+200,.2,.2,{edge:false});[-1,1].forEach(k=>box(M.L.building,'glass',k*40,1.8,zt,26,2.8,2.6));
 zone('Canal and promenade',0,zc,cols*(bw+st)+120,22,(cols*(bw+st)+120)*22,{y:1});context(Math.abs(ox)+70,420,70,8,30,(x,z)=>Math.abs(x)>Math.abs(ox)+30||Math.abs(z)>Math.abs(oz)+40);M.R1=Math.abs(ox)*1.1;M.cy=6};
GEN.riverfront=(p,R)=>{ground();const rz=x=>38*Math.sin(x/95)+12*Math.sin(x/37),pts=curve(Array.from({length:14},(_,i)=>{const x=-330+i*51;return[x,rz(x)]}),160);
 ribbon(M.L.water,pts,62,()=>.08,'water');ribbon(M.L.ground,pts,74,()=>.05,'path');let k=0;
 for(let x=-260;x<=260;x+=26+R()*14)for(const s of[-1,1]){if(R()<.18)continue;const z=rz(x)+s*(52+R()*70),w=16+R()*14,d=14+R()*14,fl=3+((R()*6)|0);mass({name:'Riverside block',x,z,w,d,floors:fl,use:['res','mixed','work','civic'][(R()*4)|0]});if(R()<.5)tree(x+w/2+5,rz(x)+s*42,1)}
 const n=5+((R()*3)|0);for(let i=0;i<n;i++){const x=-220+i*440/(n-1),a=Math.atan2(rz(x+1)-rz(x-1),2),ry=-(a+Math.PI/2);const nx=-Math.sin(a),nz=Math.cos(a);bridge(x-nx*42,rz(x)-nz*42,x+nx*42,rz(x)+nz*42,7,4.5,{name:'Crossing '+(i+1),span:21,base:-1})}
 for(let i=0;i<120;i++){const x=-300+R()*600,s=R()<.5?-1:1;tree(x,rz(x)+s*(40+R()*6),.9)}context(330,520,40,8,24);M.R1=230;M.cy=4};
GEN.corridor=(p,R)=>{ground();const L2=280;box(M.L.ground,'road',0,.06,0,L2*2+200,.12,38,{edge:false});for(const z of[-2.2,2.2])for(const s of[-.7,.7])box(M.L.ground,'rail',0,.2,z+s,L2*2+200,.2,.2,{edge:false});
 box(M.L.ground,'lawn',0,.13,0,L2*2+200,.12,3,{edge:false});for(const z of[-14,14])box(M.L.ground,'path',0,.13,z,L2*2+200,.12,8,{edge:false});
 for(let x=-L2;x<=L2;x+=10){tree(x,-19.5,.9);tree(x,19.5,.9)}const ns=5;
 for(let i=0;i<ns;i++){const x=-L2+i*(2*L2)/(ns-1);box(M.L.ground,'site',x,.18,0,42,.14,36,{edge:false});const rg=new T.Group();rg.userData.level=1;M.L.building.add(rg);M.floors.push(rg);box(rg,'timber',x,4.6,0,30,.5,9);[-12,0,12].forEach(d=>box(M.L.building,'steel',x+d,2.2,0,.35,4.4,.35));zone('Station '+(i+1),x,0,42,36,42*36,{y:6})}
 [-1,1].forEach(k=>box(M.L.building,'glass',k*90,1.8,k*2.2,30,2.8,2.6));
 for(const s of[-1,1])for(let x=-L2-40;x<=L2+40;x+=30+R()*10){if(R()<.12)continue;if([0,1,2,3,4].some(k=>Math.abs(x-(-L2+k*(2*L2)/(ns-1)))<24))continue;const d=16+R()*18,fl=Math.abs(x)%((2*L2)/(ns-1))<50?5+((R()*4)|0):3+((R()*3)|0);mass({name:'Corridor block',x,z:s*(28+d/2),w:22+R()*8,d,floors:fl,use:['res','mixed','work'][(R()*3)|0]})}
 context(140,460,50,8,20,(x,z)=>Math.abs(z)>70);M.R1=200;M.cy=4};
GEN.villages=(p,R)=>{ground();const C=[[-90,-20],[10,30],[100,-30]],pts=curve([[-170,40],[-90,-20],[-30,50],[10,30],[60,-10],[100,-30],[170,20]],120);
 ribbon(M.L.ground,pts,10,()=>.1,'path');ribbon(M.L.water,pts.map(v=>new T.Vector3(v.x,0,v.z+8)),3,()=>.12,'water');
 C.forEach(([cx,cz],ci)=>{const n=12+((R()*5)|0);box(M.L.ground,'lawn',cx,.08,cz,30,.1,30,{edge:false});for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=26+R()*3,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,ry=-a+Math.PI/2;
  box(M.L.building,'brick',x,2.6,z,8,5.2,10,{ry});prism(M.L.building,'roof',x,5.2,z,8.8,3.6,10.6,{gable:true,ry})}
  for(let k=0;k<6;k++)tree(cx+(R()-.5)*20,cz+(R()-.5)*20,.8);zone('Village '+'ABC'[ci]+' · '+n+' homes',cx,cz,62,62,Math.round(Math.PI*31*31),{y:9})});
 for(let i=0;i<120;i++){const x=-190+R()*380,z=-110+R()*220;if(C.some(c=>Math.hypot(x-c[0],z-c[1])<40))continue;tree(x,z,1)}M.R1=150;M.cy=3};
GEN.park=(p,R)=>{const W=320,D=240,terr=/hillside|quarry|terrace|cloister/.test(p.s),px=60+(R()-.5)*40,pz=30+(R()-.5)*30;
 M.hf=(x,z)=>{let h=6*Math.sin(x/60+1)*Math.cos(z/50)+4*Math.sin((x+z)/37)+x*.035+6;h-=7*Math.exp(-((x-px)**2+(z-pz)**2)/1100);if(terr)h=Math.floor(h/2.4)*2.4+.2;return h};
 const pond=M.hf(px,pz)+2.6;terrain(W,D,150,112,M.hf,(x,y,z)=>Math.hypot(x-px,z-pz)<38&&y<pond+.8?0xa8986a:y>12?0x5f7d45:0x4e7040);
 const pw=new T.Mesh(new T.CircleGeometry(34,48),mat('water'));pw.rotation.x=-Math.PI/2;pw.position.set(px,pond,pz);M.L.water.add(pw);
 const pts=curve([[-150,-80],[-80,-20],[-20,-60],[30,-10],[px-40,pz-40],[100,-60],[150,-20]],140);ribbon(M.L.ground,pts,4.5,(x,z)=>M.hf(x,z)+.3,'path',{order:2});
 let len=0;for(let i=1;i<pts.length;i++)len+=pts[i].distanceTo(pts[i-1]);M.tc=/autumn|cemetery|lake/.test(p.s)?[0xc8642e,0xe3a23b,0x9b4a2a,0x6b9450]:GREENS;
 for(let i=0;i<260;i++){const x=-W/2+8+R()*(W-16),z=-D/2+8+R()*(D-16);if(Math.hypot(x-px,z-pz)<40)continue;if(pts.some(v=>Math.abs(v.x-x)+Math.abs(v.z-z)<8))continue;tree(x,z,1.05)}
 const hx=-60,hz=40;const vy=M.hf(hx,hz);volume({name:'Pavilion',x:hx,z:hz,y0:vy,w:16,d:10,floors:1,fh:4,skin:'timber',tilt:.05,rover:3,wstep:2.6,ww:1.6});
 box(M.L.ground,'site',hx,vy+.1,hz+12,24,.3,12,{edge:false});zone('Pond',px,pz,68,68,Math.round(Math.PI*34*34),{y:pond+1});zone('Main path · '+Math.round(len)+' m',-20,-60,10,10,Math.round(len*4.5),{y:M.hf(-20,-60)+2});
 zone('Park area',0,0,W,D,W*D,{y:24});M.R1=150;M.cy=6};
GEN.wetland=(p,R)=>{const W=360,D=260;M.hf=(x,z)=>.8*Math.sin(x/50)+.6*Math.cos(z/40)+1.2;terrain(W,D,90,66,M.hf,(x,y,z)=>y<1.1?0x5d6a3c:0x6a7a44);
 const chs=[0,1,2].map(i=>curve(Array.from({length:9},(_,k)=>{const x=-170+k*42;return[x,-70+i*70+30*Math.sin(x/40+i)]}),140));chs.forEach(c=>ribbon(M.L.water,c,8+R()*6,()=>2.15,'water'));
 for(let i=0;i<6;i++){const d=new T.Mesh(new T.CircleGeometry(12+R()*14,32),mat('water'));d.rotation.x=-Math.PI/2;d.position.set(-140+R()*280,2.16,-100+R()*200);M.L.water.add(d)}
 for(let i=0;i<1600;i++){const x=-W/2+R()*W,z=-D/2+R()*D,s=1.2+R()*1.4;inst(M.L.land,'reed',x,M.hf(x,z)+s,z,.35*s,2*s,.35*s)}
 const bw=curve([[-160,110],[-90,40],[-30,60],[20,-10],[90,10],[150,-60]],100);boardwalk(bw,2.6,3.3);
 volume({name:'Bird hide',x:20,z:-10,y0:3.3,w:9,d:5,floors:1,fh:3,skin:'timber',wstep:2,ww:2.6,wh:.6,tilt:.08,rover:2});
 M.tc=[0x4f7a45,0x5d8a4c];for(let i=0;i<60;i++){const c=[[-150,-110],[140,100],[160,-110]][i%3];tree(c[0]+(R()-.5)*40,c[1]+(R()-.5)*30,1)}
 zone('Re-wetted area',0,0,W,D,W*D,{y:6});zone('Boardwalk',-90,40,4,4,0,{y:6,note:'2.6 m wide'});M.R1=170;M.cy=2};
GEN.promenade=(p,R)=>{ground({water:0});site(380,10,0,-5,'path');box(M.L.ground,'concrete',0,-.9,-1,380,.5,6,{edge:false});box(M.L.ground,'path',0,-.62,-1,380,.08,6,{edge:false});
 for(let i=0;i<4;i++)box(M.L.ground,'concrete',0,-.6+i*.15,-4.6+i*.6,380,.15,.6,{edge:false});
 const gf=new T.PlaneGeometry(3000,1300);gf.rotateX(-Math.PI/2);const fb=mesh(M.L.ground,gf,'ground',{shadow:false});fb.position.z=130+650;
 for(let x=-180;x<=180;x+=9)tree(x,-16,1);for(let x=-150;x<=150;x+=60)volume({name:'Kiosk',x,z:-24,w:6,d:4,floors:1,fh:3,skin:'timber',label:x===-150,wstep:2});
 const bx=110,deck=6;box(M.L.building,'concrete',bx,deck,65,5,.9,130);const py=box(M.L.building,'steel',bx,deck+14,65,.8,28,.8);const seg=[];for(let i=1;i<=6;i++){seg.push(bx,deck+28,65,bx-2.2,deck+.5,65-i*9,bx,deck+28,65,bx-2.2,deck+.5,65+i*9,bx,deck+28,65,bx+2.2,deck+.5,65-i*9,bx,deck+28,65,bx+2.2,deck+.5,65+i*9)}lines(M.L.building,seg);
 for(const z of[2,130])box(M.L.building,'concrete',bx,deck/2,z,4,deck,4);
 zone('Upper promenade',0,-12,380,12,380*12,{y:2});zone('Lower flood terrace',0,-1,380,6,380*6,{y:1});zone('Footbridge · 130 m',bx,65,5,130,650,{y:deck+3});context(40,300,40,8,24,(x,z)=>z<-40);M.R1=170;M.cy=3};
const GENS={};
/* Project models live in js/projects/<A|U|L>/<slug>.js and register through Studio.register (see docs/SITE_PLAN.md). */
const ZQ=(name,x,z,w,d,note,y)=>zone(name,x,z,w,d,note?0:w*d,{y:y??2,note});









/* ---------- bespoke: architecture ---------- */
const P_=()=>M.L.building;
function sawtooth(x,z,W,D,y,n,o={}){const tw=W/n;for(let i=0;i<n;i++){prism(P_(),o.role||'roof',x-W/2+i*tw,y,z,tw,o.h||3.2,D);box(P_(),'glass',x-W/2+i*tw+.12,y+(o.h||3.2)/2,z,.15,(o.h||3.2)-.3,D-1)}}














/* ---------- bespoke: urban planning ---------- */
function perim(cx,cz,bw,bd,fl,use,code,o={}){const dp=o.dp||12,y0=o.y0||0;[[0,-bd/2+dp/2,bw,dp],[0,bd/2-dp/2,bw,dp],[bw/2-dp/2,0,dp,bd-2*dp],[-bw/2+dp/2,0,dp,bd-2*dp]].forEach(([x,z,w,d],k)=>mass({name:o.name||code,code:k?null:code,x:cx+x,z:cz+z,w,d,floors:Math.max(2,fl-(k%2)),use,y0}));
 box(M.L.ground,'lawn',cx,y0+.16,cz,bw-2*dp-1,.12,bd-2*dp-1,{edge:false});if(bw>30)tree(cx,cz,.7,null,y0+.2)}
function grid(o){const {cols,rows,bw,bd,st,x0=0,z0=0,skip=()=>false,fl=()=>5,use=()=>'res',pre='B',y0=0}=o,ox=x0-(cols*(bw+st)-st)/2,oz=z0-(rows*(bd+st)-st)/2;
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const cx=ox+i*(bw+st)+bw/2,cz=oz+j*(bd+st)+bd/2;if(skip(i,j,cx,cz))continue;perim(cx,cz,bw,bd,fl(i,j),use(i,j),pre+(i+1)+'ABCDEFGH'[j],{y0})}
 if(o.streets!==false){const xs=[],zs=[];for(let i=0;i<=cols;i++)xs.push(ox-st/2+i*(bw+st));for(let j=0;j<=rows;j++)zs.push(oz-st/2+j*(bd+st));streets(xs,zs,xs[0],xs[cols],zs[0],zs[rows],Math.max(6,st-6.6),{park:o.park})}
 return{ox,oz,W:cols*(bw+st)-st,D:rows*(bd+st)-st}}
const UR=['res','res','res','mixed','mixed','work','civic'];const ru=()=>UR[(M.R()*UR.length)|0];
function tracks(z,n,L,y=0){for(let k=0;k<n;k++)for(const s of[-.72,.72])box(M.L.ground,'rail',0,y+.2,z+(k-(n-1)/2)*4.5+s,L,.18,.18,{edge:false});box(M.L.ground,'path',0,y+.06,z,L,.1,n*4.5+2,{edge:false});reg(0,z,L,n*4.5+4)}
function train(x,z,n,col=0xd9dde2){if(ASSETS&&AGEO.tram){for(let i=0;i<Math.ceil(n/1.25);i++)asset('tram',x+15+i*31,0,z,0,1,col);return}for(let i=0;i<n;i++)inst(M.L.land,'container',x+i*25,2.1,z,24,3.4,3,0,col)}



















/* ---------- bespoke: landscape planning ---------- */
function sea(z0){const g=new T.PlaneGeometry(3000,1500);g.rotateX(-Math.PI/2);const m=mesh(M.L.water,g,'water',{shadow:false});m.position.set(0,.4,z0+750);reg(0,z0+750,3000,1500)}




















/* ---------- completion pass: access roads, car parks, pools ---------- */
function troad(pts,w=7){const yf=(x,z)=>hAt(x,z)+.2;ribbon(M.L.ground,pts,w,yf,'road',{edge:false});edgeStrips(pts,w,yf,M.L.ground);
 for(let i=1;i<pts.length-1;i+=2){const a=pts[i-1],b=pts[i+1],ry=Math.atan2(b.x-a.x,b.z-a.z);inst(M.L.ground,'paint',pts[i].x,yf(pts[i].x,pts[i].z)+.03,pts[i].z,.15,.02,2.6,ry)}
 for(let i=0;i<pts.length;i+=10){const p=pts[i];if(ASSETS)lampAt(p.x+w/2+1,hAt(p.x,p.z),p.z,Math.PI);else{inst(M.L.land,'steel',p.x+w/2+1,hAt(p.x,p.z)+2.6,p.z,.12,5.2,.12);inst(M.L.land,'lamp',p.x+w/2+1,hAt(p.x,p.z)+5.2,p.z,.3,.18,.3)}}}
function carpark(x,z,w,d,n){const y=hAt(x,z);box(M.L.ground,'road',x,y+.12,z,w,.16,d,{edge:false});cars(n,x-w/2+3,x+w/2-3,z,0,{lane:d/2-4,y})}


















/* ---------- connected streets and parking for urban and landscape projects ---------- */

























const MAP={A:{1:'library',2:'tower',3:'house',4:'pavilion',5:'reuse',6:'canopy',8:'courtyard',10:'station'},U:{8:'masterplan',7:'riverfront',10:'corridor',3:'villages'},L:{9:'park',7:'wetland',10:'promenade'}};
const DEF={A:'library',U:'masterplan',L:'park'};

/* ---------- renderer ---------- */
let R3,scene,pcam,ocam,cp,co,sun,sunN,hemi,canvas,labLayer,root;
function init(){
 canvas=q('#s3c');labLayer=q('#s3l');
 R3=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});R3.setPixelRatio(Math.min(devicePixelRatio||1,2));R3.shadowMap.enabled=true;R3.shadowMap.type=T.PCFShadowMap;R3.info.autoReset=false;R3.toneMapping=T.ACESFilmicToneMapping;R3.toneMappingExposure=.9;R3.localClippingEnabled=true;
 scene=new T.Scene();{/* studio light for the white model views */const rs=new T.Scene(),bm=(c,i,x,y,z,w,h,d)=>{const m=new T.Mesh(G.box,new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.scale.set(w,h,d);rs.add(m)};bm(0xffffff,.55,0,0,0,20,20,20);bm(0xffffff,3,0,9,0,9,.2,9);bm(0xffffff,1.6,9,2,0,.2,8,10);const pm=new T.PMREMGenerator(R3);S.envW=pm.fromScene(rs,.04).texture}
 GFX.setAniso(Math.min(8,R3.capabilities.getMaxAnisotropy()));S.sky=GFX.Sky.init(R3);GFX.Pipe.init(R3,scene);GFX.Fine.init(R3,scene);
 S.refRT=GFX.hdrRT(512,512,{depthBuffer:true});S.mcP=new T.PerspectiveCamera();S.mcO=new T.OrthographicCamera();S.wPlane=new T.Plane();
 S.wU={tRef:{value:S.refRT.texture},tMat:{value:new T.Matrix4()},time:{value:0},rOn:{value:1},sunDir:{value:new T.Vector3(0,1,0)},sunCol:{value:new T.Color(1,1,1)},skyA:{value:new T.Color(.3,.4,.5)},tSh:{value:null},shM:{value:new T.Matrix4()},shOn:{value:0},amp:{value:1},fogC:{value:new T.Color()}};
 pcam=new T.PerspectiveCamera(34,1,.5,6000);ocam=new T.OrthographicCamera(-1,1,1,-1,-8000,8000);
 hemi=new T.HemisphereLight(0xdfe9f5,0x4a4235,.6);scene.add(hemi);sun=new T.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.set(innerWidth>900?4096:2048,innerWidth>900?4096:2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;sun.shadow.radius=1.6;sun.shadow.autoUpdate=false;scene.add(sun);scene.add(sun.target);
 sunN=new T.DirectionalLight(0xffffff,0);sunN.castShadow=true;{const n=GFX.low?1024:2048;sunN.shadow.mapSize.set(n,n)}sunN.shadow.bias=-.0003;sunN.shadow.normalBias=.018;sunN.shadow.radius=1.3;sunN.shadow.autoUpdate=false;scene.add(sunN);scene.add(sunN.target);scene.add(S.sky);
 const mk=cam=>{const c=new T.OrbitControls(cam,canvas);c.enableDamping=true;c.dampingFactor=.08;c.screenSpacePanning=true;c.maxPolarAngle=Math.PI*.495;c.addEventListener('start',()=>{S.drag=true;clearTimeout(S.idleT);syncAuto()});c.addEventListener('end',()=>{S.drag=false;clearTimeout(S.idleT);S.idleT=setTimeout(()=>{S.idleT=0;syncAuto()},3500)});return c};
 cp=mk(pcam);co=mk(ocam);co.enabled=false;
 S.secMesh=new T.Mesh(G.box,new T.MeshBasicMaterial({color:0xff6a3d,transparent:true,opacity:.045,depthWrite:false,side:T.DoubleSide}));S.secMesh.add(new T.LineSegments(EDGE_BOX,new T.LineBasicMaterial({color:0xff6a3d})));S.secMesh.visible=false;scene.add(S.secMesh);
 S.hl=new T.LineSegments(EDGE_BOX,new T.LineBasicMaterial({color:0xff6a3d,depthTest:false,transparent:true}));S.hl.matrixAutoUpdate=false;S.hl.renderOrder=30;S.hl.visible=false;scene.add(S.hl);
 canvas.addEventListener('pointerdown',e=>{downAt=[e.clientX,e.clientY]});
 canvas.addEventListener('pointermove',e=>{if(e.buttons)return;const t=performance.now();if(t-lastPick<110)return;lastPick=t;pick(e,false)});
 canvas.addEventListener('pointerleave',()=>{hovT=null;canvas.style.cursor='';if(!S.card&&!S.focus&&S.hl)S.hl.visible=false});
 canvas.addEventListener('click',e=>{if(downAt&&Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>5)return;const o=pick(e,true);if(!o||S.mode!=='explode')return;let p=o;while(p&&!(p.userData&&p.userData.fl))p=p.parent;if(p)focusFloor(p,true)});
 addEventListener('resize',()=>S.on&&resize());S.inited=true}
function panelW(){const c=wrap().classList;return innerWidth>900&&!((c.contains('fs')||c.contains('lean'))&&!c.contains('fspan'))?Math.min(400,innerWidth*.3):0}
function resize(){const w=innerWidth,h=innerHeight;R3.setSize(w,h,false);if(S.refRT){const pr=Math.min(devicePixelRatio||1,2)*.62;S.refRT.setSize(Math.round(w*pr),Math.round(h*pr))}const off=panelW()/2;pcam.aspect=w/h;pcam.setViewOffset(w,h,-off,0,w,h);pcam.updateProjectionMatrix();
 const H=M?M.R1*1.2:100;ocam.left=-H*w/h;ocam.right=H*w/h;ocam.top=H;ocam.bottom=-H;ocam.setViewOffset(w,h,-off,0,w,h);ocam.updateProjectionMatrix()}
function active(){return ORTHO(S.mode)?ocam:pcam}
function ctl(){return ORTHO(S.mode)?co:cp}

/* ---------- build ---------- */
function dispose(){preS=null;if(M&&M.lidOn)lids(false);if(M&&M.lids)M.lids.forEach(a=>a.g1&&a.g1.dispose());if(GFX.Vol){GFX.Vol.off();S.volM=null}if(!root)return;root.traverse(o=>{if(o.geometry&&!SHARED.has(o.geometry))o.geometry.dispose();if(o.isInstancedMesh)o.dispose&&o.dispose()});scene.remove(root);root=null;labLayer.innerHTML='';S.labs=[]}
function build(p,FIX,pass=0){dispose();INST=new Map();const R=mb(p.h||7);root=new T.Group();scene.add(root);
 const L={};['ground','context','water','land','building','fp','rules'].forEach(k=>{L[k]=new T.Group();root.add(L[k])});L.rules.visible=false;
 M={p,R,L,fps:[],floors:[],R1:60,cy:4,hf:null,terr:null,tc:null,interiors:[],leaders:[],flabs:[],floorList:[],skins:[]};S.focus=null;
 M.setb=[];M.fix=FIX||null;if(GENS[p.s])GENS[p.s](p,R);else{const g=(MAP[p.d]||{})[p.sh]||DEF[p.d];GEN[g](p,R)}if(p.d==='A'){const c=catOf({name:p.ty+' '+p.t}),lu=CAT[c][1];if(c!=='housing'||/residential|house|home|housing|apartment/i.test(p.ty))M.L.building.traverse(o=>{const u=o.userData&&o.userData.unit;if(u&&!u.k){u.k=CAT[c][0]+' · '+LU_N[lu];u.c=LU[lu]}})}if(p.d==='U'){try{planAmenities();planCheck();if(pass<2){const F=planFix(FIX);if(F)return build(p,F,pass+1)}drawRules()}catch(e){console.warn('planning',e)}}flushInst();M.floorList.forEach(fg=>fg.children.forEach(c=>{if(c.userData.skin||(c.isInstancedMesh&&/^(win|frame|louvre|balu)$/.test(c.userData.role)))M.skins.push(c)}));const mxl=Math.max(1,...M.floors.map(f=>f.userData.level));M.gap=M.gapX||clamp(M.R1*.5/mxl,3.6,9);
 // edges
 [L.building,L.context].forEach(grp=>grp.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.userData.edge)return;const eg=o.geometry===G.box?EDGE_BOX:new T.EdgesGeometry(o.geometry,28);const l=new T.LineSegments(eg,LINE[S.view]);l.userData.isEdge=1;l.raycast=()=>{};o.add(l)}));
 aoDecals();waterLevel();S.C=new T.Vector3(0,M.cy,0);buildFP();buildLabels();applyLayers();applyMats();fit();}

let AOT=null;function aoTex(){if(AOT)return AOT;AOT=ctex(128,(g,s)=>{g.clearRect(0,0,s,s);g.shadowColor='rgba(0,0,0,1)';g.shadowBlur=22;g.fillStyle='#000';g.fillRect(30,30,s-60,s-60)});return AOT}
function aoDecals(){const mt=S.aoM=new T.MeshBasicMaterial({map:aoTex(),transparent:true,opacity:S.view==='real'?.55:.35,depthWrite:false,color:0x000000});
 const add=(x,z,w,d,ry,y)=>{const m=new T.Mesh(G.box,mt);m.scale.set(w*1.28+3,.01,d*1.28+3);m.position.set(x,(y||0)+.12,z);m.rotation.y=ry||0;m.renderOrder=1;(M.aoD=M.aoD||[]).push(m);M.L.ground.add(m)};
 const gx=M.L.ground.position.x,gz=M.L.ground.position.z;M.fps.forEach(f=>{if((f.kind==='vol'||f.kind==='block')&&(f.y0||0)<1&&!M.hf)add(f.x-gx,f.z-gz,f.w,f.d,f.ry)});/* fps are in world space; the ground layer may be shifted */
 M.L.context.children.forEach(c=>{if(c.isMesh&&c.geometry===G.box&&c.scale.y>3)add(c.position.x,c.position.z,c.scale.x,c.scale.z,c.rotation.y)})}
function corners(f){const c=Math.cos(f.ry),s=Math.sin(f.ry),hw=f.w/2,hd=f.d/2;return[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([a,b])=>[f.x+a*c+b*s,f.z-a*s+b*c])}
function buildFP(){const F=M.L.fp;F.visible=false;const segs=[],dims=[];
 M.fps.forEach((f,i)=>{if(f.kind==='zone'&&!f.w)return;const c=f.poly||corners(f),y=f.top+.6;for(let k=0;k<c.length;k++){const a=c[k],b=c[(k+1)%c.length];segs.push(a[0],y,a[1],b[0],y,b[1])}
  if(f.poly){const sg=new T.ShapeGeometry(new T.Shape(f.poly.map(([x,z])=>new T.Vector2(x,-z))));sg.rotateX(-Math.PI/2);const pl=new T.Mesh(sg,ACCF);pl.position.y=y;pl.renderOrder=9;F.add(pl)}
  else if(f.kind!=='zone'){const pl=new T.Mesh(G.box,ACCF);pl.position.set(f.x,y,f.z);pl.scale.set(f.w,.01,f.d);pl.rotation.y=f.ry;pl.renderOrder=9;F.add(pl)}
  if(f.kind==='vol'&&dims.length<10&&f.label){const o=4+f.w*.02,a=c[3],b=c[2],nx=(c[3][0]-c[0][0])/f.d,nz=(c[3][1]-c[0][1])/f.d;dims.push(f);
   segs.push(a[0]+nx*o,y,a[1]+nz*o,b[0]+nx*o,y,b[1]+nz*o,a[0],y,a[1],a[0]+nx*(o+1.5),y,a[1]+nz*(o+1.5),b[0],y,b[1],b[0]+nx*(o+1.5),y,b[1]+nz*(o+1.5));f._dw=[(a[0]+b[0])/2+nx*(o+2.5),y,(a[1]+b[1])/2+nz*(o+2.5)];
   const e=c[1],g2=c[2],mx=(c[1][0]-c[0][0])/f.w,mz=(c[1][1]-c[0][1])/f.w;segs.push(e[0]+mx*o,y,e[1]+mz*o,g2[0]+mx*o,y,g2[1]+mz*o);f._dd=[(e[0]+g2[0])/2+mx*(o+2.5),y,(e[1]+g2[1])/2+mz*(o+2.5)]}});
 if(M.site){const s=M.site,y=.4,c=[[s.x-s.w/2,s.z-s.d/2],[s.x+s.w/2,s.z-s.d/2],[s.x+s.w/2,s.z+s.d/2],[s.x-s.w/2,s.z+s.d/2]];const g=new T.BufferGeometry().setFromPoints(c.concat([c[0]]).map(v=>new T.Vector3(v[0],y,v[1])));const l=new T.Line(g,new T.LineDashedMaterial({color:0xffd166,dashSize:3,gapSize:2,depthTest:false,transparent:true}));l.computeLineDistances();l.renderOrder=10;F.add(l)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(segs,3));const ls=new T.LineSegments(g,ACC);ls.renderOrder=11;F.add(ls);
 const gh=new T.GridHelper(M.R1*6,Math.round(M.R1*6/10),0x6fc8ff,0x6fc8ff);gh.material.transparent=true;gh.material.opacity=.13;gh.material.depthWrite=false;gh.position.y=(M.terr?M.terr.mx+2:.3);gh.renderOrder=8;F.add(gh)}
function area(f){return f.kind==='zone'||f.area!=null?f.area:f.w*f.d}
function lab(html,cls,pos,mode,fp,obj){const el=document.createElement('div');el.className='s3lab '+cls;el.innerHTML=html;el.style.display='none';/* shown once it has a place */labLayer.appendChild(el);S.labs.push({el,pos:pos.isVector3?pos.clone():new T.Vector3(...pos),mode,fp,obj});return el}
function buildLabels(){if(0)M.flabs.forEach(F=>{const top=[...new Set(F.rooms.map(r=>r.nm))].slice(0,3).join(' · ');lab(`<b>L${F.lv} · ${esc(F.o.name)}</b><span>FFL +${F.y.toFixed(2)} m · ${fmt(F.area)} m² · ${F.rooms.length} spaces</span><span>${esc(top)}</span>`,'floor',F.local,'floor',null,F.fg).dataset.fl=M.floorList.indexOf(F.fg);
  F.rooms.forEach(r=>lab(`<b>${esc(r.nm)}</b><span>${fmt(r.ar)} m²</span>`,'room',r.local,'room',null,F.fg).dataset.fg=M.floorList.indexOf(F.fg))});
 M.fps.forEach(f=>{const a=area(f);
 if(f.label&&f.kind==='zone')lab(`<b>${esc(f.name)}</b>`,'tag zone',[f.x,f.top+3,f.z],'tag',f);
 if(f.kind==='block'){if(f.code)lab(`<b>${f.code}</b><span>${LU_N[f.use]||''}${f.floors?' · '+f.floors+' fl':''}</span>`,'plan',[f.x,f.top+.8,f.z],'plan',f)}
 else if(f.label||f.kind==='vol')lab(`<b>${esc(f.name)}</b><span>${fmt(a)} m²${f.floors?' · '+f.floors+' fl':''}</span>`,'plan',[f.x,f.top+.8,f.z],'plan',f);
 if(f._dw){lab(f.w.toFixed(1)+' m','dim',f._dw,'plan');lab(f.d.toFixed(1)+' m','dim',f._dd,'plan')}});
 if(M.site)lab(`Site ${fmt(M.site.w)} × ${fmt(M.site.d)} m`,'dim site',[M.site.x-M.site.w/2+12,.6,M.site.z-M.site.d/2-4],'plan')}
function fit(){const R1=M.R1,C=new T.Vector3(0,M.cy,0);S.C=C;S.home=new T.Vector3(R1*1.55,R1*.95,R1*1.85).multiplyScalar(M.hk||1).add(C);
 cp.minDistance=R1*.25;cp.maxDistance=R1*7;pcam.near=Math.max(.3,R1*.01);pcam.far=R1*80;pcam.updateProjectionMatrix();
 cp.target.copy(C);pcam.position.copy(S.home).multiplyScalar(1.9);cp.update();co.target.copy(C);co.minZoom=.3;co.maxZoom=12;resize();
 const sc=sun.shadow.camera,b=R1*1.6;sc.left=-b;sc.right=b;sc.top=b;sc.bottom=-b;sc.near=1;sc.far=R1*12;sc.updateProjectionMatrix();
 scene.fog=new T.Fog(0xecebe7,R1*5,R1*16);GFX.GU.alFogP.value.set(R1*(M.hazeK||24),0,1/(R1*2.2));setSun(S.hour)}

/* ---------- appearance ---------- */
function applyMats(){if(!root)return;const AN=ANALYTIC.has(S.mode),v0=S.view;if(M.anHidden){M.anHidden.forEach(o=>o.visible=true);M.anHidden=null}if(AN)S.view='model';
 root.traverse(o=>{if(o.isMesh&&o.userData.glbMat){o.material=S.view==='real'?o.userData.glbMat:mat(o.userData.role||'concrete');return}if((o.isMesh||o.isInstancedMesh)&&o.userData.role)o.material=mat(o.userData.role,o.userData.use);if(o.userData.isEdge)o.material=LINE[S.view]});
 if(AN)anMats();S.view=v0;
 if(M.terr){const c=M.terr.g.attributes.color;c.array.set(S.mode==='levels'?M.terr.lev:M.terr.real);c.needsUpdate=true}
 applyLayers();setSun(S.hour)}
/* the exploded view is there to look into the rooms: whatever lies like a lid over a room (roof, roof garden, ceiling, sky garden and what stands on them) is taken away while the floors are apart. Walls, furniture and steel frames stay. */
const LID_KEEP=/^(steel|glass|balu|frame|win|post|core|stairs?|person|body|head)$/;
/* levels that are nothing but a roof, and buildings whose levels hold several storeys (there only the topmost lid goes) */
const LID_ROOF={'tidewater-library':[3],'fold-house':[2],'lumen-chapel':[1],'atrium-works':[6],'terrace-market':[5],'northlight-school':[2],'sundial-pavilion':[1],'saltwater-baths':[1],'greenhouse-lab':[4],'kiln-studios':[15],'falesia-resort':[11],'falesia-headland':[11]},LID_TALL=new Set(['timber-ten','hearth-housing']),/* here every ceiling of a level goes, not only the ones over the marked rooms */LID_ALL=new Set(['northlight-school','canal-school','tidewater-library']);
const LID_ROLE={'canal-school':/^(zinc|roof|roofdark)$/,'kiln-studios':/^(roof|pv)$/};
function lidFind(){const t0=performance.now(),A=[],pos=M.floors.map(f=>f.position.y),sy=M.L.building.scale.y;M.floors.forEach(f=>f.position.y=(f.userData.y0||0)+f.userData.level*M.gap);M.L.building.scale.y=1;root.updateMatrixWorld(true);
 const gone=M.floors.filter(f=>(LID_ROOF[M.p.s]||[]).includes(f.userData.level)&&f.userData.fl),tall=LID_TALL.has(M.p.s),every=LID_ALL.has(M.p.s);gone.forEach(f=>A.push({o:f,hide:1}));const rooms=[],v=new T.Vector3(),b=new T.Box3(),b2=new T.Box3(),m4=new T.Matrix4();M.floorList.forEach(fg=>{if(gone.includes(fg))return;const F=fg.userData.fl;(F.rooms||[]).forEach(r=>{if(!r.local)return;v.copy(r.local);fg.localToWorld(v);rooms.push({x:v.x,z:v.z,y:F.y+fg.position.y-(fg.userData.y0||0),r:Math.max(1.4,Math.sqrt(r.ar||20)*.58),fg})})});
 const own=o=>{let p=o;while(p&&p!==root){if(M.floors.includes(p))return p;p=p.parent}return null},inside=new Set();M.interiors.forEach(g=>g.traverse(o=>inside.add(o)));
 const roofG=M.floors.filter(f=>!f.userData.fl);
 if(tall){/* several storeys in one level: a close grid of looks from above finds the top of each part, and only its last storey is opened */rooms.length=0;M.floorList.forEach(fg=>{if(!fg.userData.level)return;const F=fg.userData.fl,fy=F.y+fg.position.y-(fg.userData.y0||0);b.setFromObject(fg);const L=[];for(let x=b.min.x+2;x<b.max.x;x+=5)for(let z=b.min.z+2;z<b.max.z;z+=5)L.push({x,z,y:fy,r:3.7,fg,hi:-1e9});const t=new T.Vector3();
  fg.traverse(o=>{const P=o.isMesh&&!o.isInstancedMesh&&!o.userData.isEdge&&!/^(glass|balu|frame|win|post)$/.test(o.userData.role||'')&&o.geometry.attributes.position;if(!P)return;const n=P.count,W=new Float32Array(n*3);for(let i=0;i<n;i++){t.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);W[i*3]=t.x;W[i*3+1]=t.y;W[i*3+2]=t.z}const I=o.geometry.index?o.geometry.index.array:null,N=I?I.length:n;
   for(let i=0;i<N;i+=3){const p=(I?I[i]:i)*3,q=(I?I[i+1]:i+1)*3,r=(I?I[i+2]:i+2)*3,y=Math.min(W[p+1],W[q+1],W[r+1]),x0=Math.min(W[p],W[q],W[r]),x1=Math.max(W[p],W[q],W[r]),z0=Math.min(W[p+2],W[q+2],W[r+2]),z1=Math.max(W[p+2],W[q+2],W[r+2]);if((x1-x0)*(z1-z0)<4)continue;for(const c of L)if(y>c.hi&&x0<=c.x&&x1>=c.x&&z0<=c.z&&z1>=c.z)c.hi=y}});
  L.forEach(c=>{if(c.hi>fy+4){c.y=c.hi-2.15-2.4;rooms.push(c)}})})}
 if(rooms.length)for(const L of[M.L.building,M.L.land,M.L.ground])L.traverse(o=>{if(!o.isMesh||!o.geometry||(LID_KEEP.test(o.userData.role||'')&&!(tall&&o.userData.role==='steel'))||o.userData.isEdge)return;const g=own(o);if(gone.includes(g))return;const lr=LID_ROLE[M.p.s];if(lr&&g&&g.userData.level>0&&lr.test(o.userData.role||'')){A.push({o,hide:1});return}if(tall&&g&&g.userData.level>0&&/^(roof|roofdark|lawn|pv|zinc|A:(tree|shrub|grass|wild|hedge|planter).*|hedge|canopy)$/.test(o.userData.role||'')){A.push({o,hide:1});return}const C=rooms.filter(q=>g&&g.userData.fl?q.fg===g:!tall);if(!C.length)return;
  if(o.isInstancedMesh){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const n=o.count,a=o.instanceMatrix.array;let alt=null,k=0;for(let i=0;i<n;i++){m4.fromArray(a,i*16).premultiply(o.matrixWorld);b.copy(o.geometry.boundingBox).applyMatrix4(m4);let hit=false;for(const q of C)if(b.min.y>q.y+2.02&&Math.max(b.min.x-q.x,q.x-b.max.x,0)**2+Math.max(b.min.z-q.z,q.z-b.max.z,0)**2<q.r*q.r){hit=true;break}if(hit&&!(inside.has(o)&&b.max.y-b.min.y<1)){alt=alt||a.slice();for(let j=0;j<12;j++)alt[i*16+j]=0;k++}}
   if(k)A.push(k>n*.8?{o,hide:1}:{o,im:o.instanceMatrix,alt:new T.InstancedBufferAttribute(alt,16)});return}
  const ge=o.geometry,P=ge.attributes.position;if(!P||(ge.groups.length>1&&Array.isArray(o.material)))return;if(!ge.boundingBox)ge.computeBoundingBox();b.copy(ge.boundingBox).applyMatrix4(o.matrixWorld);const flo=every&&g&&g.userData.fl?g.userData.fl.y+g.position.y-(g.userData.y0||0):0,K=C.filter(q=>b.max.y>q.y+2.02&&q.x>b.min.x-q.r&&q.x<b.max.x+q.r&&q.z>b.min.z-q.r&&q.z<b.max.z+q.r);if(!K.length&&!(every&&g&&b.max.y>flo+2.15))return;
  const n=P.count,W=new Float32Array(n*3);for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);W[i*3]=v.x;W[i*3+1]=v.y;W[i*3+2]=v.z}
  const I=ge.index?ge.index.array:null,N=I?I.length:n,keep=[];let cut=0;for(let i=0;i<N;i+=3){const p=(I?I[i]:i)*3,q=(I?I[i+1]:i+1)*3,r=(I?I[i+2]:i+2)*3,lo=Math.min(W[p+1],W[q+1],W[r+1]);let hit=false;const x0=Math.min(W[p],W[q],W[r]),x1=Math.max(W[p],W[q],W[r]),z0=Math.min(W[p+2],W[q+2],W[r+2]),z1=Math.max(W[p+2],W[q+2],W[r+2]);for(const c of K)if(lo>c.y+2.02&&Math.max(x0-c.x,c.x-x1,0)**2+Math.max(z0-c.z,c.z-z1,0)**2<c.r*c.r){hit=true;break}if(!hit&&every&&g&&g.userData.fl&&lo>flo+2.15){const ax=W[q]-W[p],az=W[q+2]-W[p+2],bx=W[r]-W[p],bz=W[r+2]-W[p+2],ay=W[q+1]-W[p+1],by=W[r+1]-W[p+1],ny=az*bx-ax*bz,nx=ay*bz-az*by,nz=ax*by-ay*bx;hit=Math.abs(ny)>.3*Math.hypot(nx,ny,nz)}if(hit)cut++;else keep.push(p/3,q/3,r/3)}
  if(!cut)return;if(cut*3>N*.62){A.push({o,hide:1});return}const gg=new T.BufferGeometry();for(const k in ge.attributes)gg.setAttribute(k,ge.attributes[k]);gg.setIndex(keep);gg.boundingBox=ge.boundingBox;gg.boundingSphere=ge.boundingSphere;A.push({o,g0:ge,g1:gg})});
 roofG.forEach(f=>{let all=0,off=0;f.traverse(o=>{if(o.isMesh){all++;if(A.some(a=>a.o===o))off++}});if(off&&!M.interiors.some(g=>{let p=g;while(p){if(p===f)return true;p=p.parent}return false}))A.push({o:f,hide:1})});
 M.floors.forEach((f,i)=>f.position.y=pos[i]);M.L.building.scale.y=sy;root.updateMatrixWorld(true);M.lidMs=performance.now()-t0;return A}
function lids(on){if(!M||M.p.d!=='A'||!M.floorList.length||!!M.lidOn===!!on)return;M.lidOn=on;if(!M.lids)M.lids=lidFind();for(const a of M.lids){if(a.hide){if(on){a.v=a.o.visible;a.o.visible=false}else a.o.visible=M.skins.includes(a.o)?true:a.v}else if(a.alt)a.o.instanceMatrix=on?a.alt:a.im;else a.o.geometry=on?a.g1:a.g0}shDirty()}
function applyInterior(){if(!M)return;const ex=S.mode==='explode',sec=S.mode==='section';M.interiors.forEach(g=>g.visible=ex||sec);M.leaders.forEach(g=>g.visible=false);M.skins.forEach(o=>o.visible=!ex);lids(ex||!!(S.nav&&NAV.ex));q('#s3flrow').hidden=!(ex||sec)||!M.floorList.length}
function applyLayers(){if(!M)return;applyInterior();const L=M.L;L.context.visible=S.layers.context&&S.mode!=='plan';L.land.visible=S.layers.land&&S.mode!=='figure';L.rules.visible=S.mode==='rules';L.building.visible=S.layers.building;
 const ln=S.layers.lines&&!isReal();L.building.traverse(o=>{if(o.userData.isEdge)o.visible=ln});L.context.traverse(o=>{if(o.userData.isEdge)o.visible=ln});(M.aoD||[]).forEach(o=>o.visible=!isReal());shDirty();L.fp.visible=S.mode==='plan'||(S.mode==='axo'&&S.layers.labels)}
const MOON=new T.Color(0x9db4ff),HEMI_D=[new T.Color(0xdfe9f5),new T.Color(0x4a4235)],HEMI_N=[new T.Color(0x3b5590),new T.Color(0x14151b)];
/* warm pools of light on the ground under every street, park and bollard lamp: built the first time night falls, faded with the night */
function lampPools(n){if(!M)return;if(n<.04){if(M.pools)M.pools.visible=false;return}
 if(!M.pools){const L=M.lamps||[];if(!L.length){M.pools=new T.Group();return}
  const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,214,150,1)');gr.addColorStop(.35,'rgba(255,190,120,.55)');gr.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);
  const tex=new T.CanvasTexture(cv),mat=new T.MeshBasicMaterial({map:tex,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.6,polygonOffset:true,polygonOffsetFactor:-4,toneMapped:false});mat.userData.role='glow';
  const geo=new T.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);const im=new T.InstancedMesh(geo,mat,Math.min(L.length,3000)),m4=new T.Matrix4();
  for(let i=0;i<im.count;i++){const [x,y,z,r]=L[i];m4.makeScale(r*2,1,r*2);m4.setPosition(x,y+.06,z);im.setMatrixAt(i,m4)}im.userData.role='glow';im.renderOrder=2;M.pools=im;(M.L.land||root).add(im)}
 M.pools.visible=true;if(M.pools.material)M.pools.material.opacity=.10*n}
const isReal=()=>S.view==='real'&&!ANALYTIC.has(S.mode);
/* light volume: started when a project is on screen, renewed when the floors have finished moving, its sun part renewed when the hour changes */
function volStart(){if(!M||!isReal()||!GFX.Vol||!root)return;root.updateMatrixWorld(true);const iv=M.interiors.map(g=>g.visible);M.interiors.forEach(g=>g.visible=false);S.volEx=S.ex;S.volM=M;GFX.Vol.start(R3,scene,root,M,S.sunDir||new T.Vector3(.5,.7,.5));M.interiors.forEach((g,i)=>g.visible=iv[i])}
function volTick(ms){const V=GFX.Vol;if(!V||!M||!isReal())return;if(S.volM!==M&&!V.job){if(performance.now()-(M.t0||(M.t0=performance.now()))>400||ms>1e3)volStart()}
 const mv=Math.abs(S.ex-(S.volEx||0))>.004;if(S.volM===M&&mv){GFX.GU.alVOn.value=0;if(S.ex===S._exL){if(!V.job)volStart()}else V.stop()}S._exL=S.ex;
 if(V.job){V.step(ms);if(!V.job){GFX.GU.alVOn.value=1;S.volSun=0}}else if(S.volSun&&V.on&&S.volM===M&&(performance.now()-(S.volT||0)>140||ms>1e3)){S.volSun=0;S.volT=performance.now();V.resun(S.sunDir);GFX.dirty=2}}
function shDirty(){if(sun){sun.shadow.needsUpdate=true;sunN.shadow.needsUpdate=true}GFX.dirty=Math.max(GFX.dirty,2)}
/* the second, tight shadow map follows what the camera looks at */
const _nf=new T.Vector3(),_nd=new T.Vector3(),NS={p:new T.Vector3(1e9,0,0),r:0};
function nearShadow(cam){if(!M)return;const L=sunN.shadow,R1=M.R1;let r=0;if(cam.isPerspectiveCamera){cam.getWorldDirection(_nd);if(S.nav==='walk'){r=26;_nf.copy(cam.position).addScaledVector(_nd,r*.62)}else{const dist=S.nav?Math.max(20,(cam.position.y-hAt(cam.position.x,cam.position.z))*1.5+14):cam.position.distanceTo(cp.target);r=dist*.62;_nf.copy(cam.position).addScaledVector(_nd,dist*.92)}}
 const on=r>0&&r<R1*.95;GFX.GU.alNear.value=on?1:0;if(!on){NS.r=0;return}
 if(L.needsUpdate||_nf.distanceTo(NS.p)>r*.16||Math.abs(r-NS.r)>NS.r*.2||NS.live){NS.p.copy(_nf);NS.r=r;const b=r*1.25,c=L.camera;c.left=c.bottom=-b;c.right=c.top=b;c.near=1;c.far=R1*8;c.updateProjectionMatrix();_nd.copy(sun.position).sub(sun.target.position).normalize();sunN.target.position.copy(NS.p);sunN.position.copy(NS.p).addScaledVector(_nd,R1*4);sunN.updateMatrixWorld();sunN.target.updateMatrixWorld();L.normalBias=.012+r*.0004;L.needsUpdate=true}}
/* one picture: through the filmic pipeline in the real view, straight to the canvas in the white and analytic views */
function draw(cam,rt){if(isReal()&&S.sky.visible){if(rt!==undefined||S.still)volTick(1e9);R3.toneMapping=T.NoToneMapping;S.sky.position.copy(cam.position);S.sky.scale.setScalar(M.R1*30);nearShadow(cam);GFX.Pipe.render(cam,rt,{still:S.still||rt!==undefined})}else{GFX.GU.alNear.value=0;R3.toneMapping=T.ACESFilmicToneMapping;R3.setRenderTarget(rt||null);R3.render(scene,cam)}}
const sunEl=h=>Math.sin((clamp(h,3,23.9)-5)/16*PI)*1.02;
function setSun(h){S.hour=h;if(!M)return;const el=sunEl(h),az=(h-12)/8*PI*.6,R1=M.R1,real=isReal(),SK=GFX.Sky,GU=GFX.GU;
 let dir=new T.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));if(M.sunFn){const q=M.sunFn(h);if(q)dir.set(q[0],q[1],q[2]).normalize()}/* a project may give the true sun (a sundial needs it) */
 const e2=Math.asin(clamp(dir.y,-1,1)),st=SK.state(e2),moon=e2<-.03,ld=moon?SK.u.md.value.clone():dir.clone();if(!moon&&ld.y<.035){ld.y=.035;ld.normalize()}
 if(!real){ld.copy(dir);ld.y=Math.max(ld.y,.3);ld.normalize()}
 S.sunDir=ld;sun.position.copy(S.C).addScaledVector(ld,R1*4);sun.target.position.copy(S.C);const lamps=GFX.sst(.16,-.02,e2);S.night=real?lamps:0;
 if(real){const c=moon?st.moon:st.sun;sun.color.setRGB(c[0],c[1],c[2]);sun.intensity=1;hemi.intensity=0;scene.environment=SK.bake(st,dir);scene.environmentIntensity=1;scene.background=null;S.sky.visible=true;GFX.Pipe.exp=st.exp*(M.expK||1);GFX.Pipe.eyeK=1-.75*st.night;R3.toneMappingExposure=1;
  const a=st.hzA,b=st.hzT;if(scene.fog)scene.fog.color.setRGB(a[0],a[1],a[2]);GU.alSunHaze.value.setRGB(b[0],b[1],b[2]);
  S.wU.fogC.value.setRGB(a[0],a[1],a[2]);S.wU.sunCol.value.setRGB(c[0],c[1],c[2]);GU.alSunDir.value.copy(moon?ld:dir);const zr=SK.zenith(st);S.wU.skyA.value.setRGB(zr[0],zr[1],zr[2]);
  GU.alBounce.value.set(c[0]*Math.max(.05,ld.y),c[1]*Math.max(.05,ld.y),c[2]*Math.max(.05,ld.y));GU.alLampE.value.set(2.2,1.45+.3*(1-lamps),.82+.75*(1-lamps)).multiplyScalar(lamps+(1-lamps)*2.6*Math.min(1,.25+st.up));GU.alNight.value=lamps;GU.alDay.value.set(zr[0]*3+c[0]*.25,zr[1]*3+c[1]*.25,zr[2]*3+c[2]*.25)}
 else{sun.color.setRGB(1,.985,.96);sun.intensity=1.65*PI;hemi.intensity=.62*PI;hemi.color.copy(HEMI_D[0]);hemi.groundColor.copy(HEMI_D[1]);scene.environment=S.envW;scene.environmentIntensity=.12;R3.toneMappingExposure=.9;const bg=new T.Color(0xecebe7).convertSRGBToLinear();scene.background=bg;if(scene.fog)scene.fog.color.copy(bg);S.sky.visible=false;GU.alNight.value=0;GU.alDay.value.set(1,1,1);GU.alSunHaze.value.setRGB(0,0,0)}
 GU.alVOn.value=real&&M.vol&&GFX.Vol&&GFX.Vol.on?1:0;if(real&&GFX.Vol&&GFX.Vol.on)S.volSun=1;lampPools(real?lamps:0);
 S.all.forEach(m=>{if(m.userData.glow)m.emissiveIntensity=real?m.userData.glow*Math.max(lamps,.35):0});shDirty();
 if(GFX.cine)requestAnimationFrame(GFX.cine.sync);const t=q('#s3time');if(t){const hh=Math.floor(h),mm=Math.round((h-hh)*60);t.textContent=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')}}
function setSection(on){S.section=on;S.all.forEach(m=>{m.clippingPlanes=on&&CLIP.has(m.userData.role)?[S.plane]:null;m.needsUpdate=true});S.secMesh.visible=on;updSection()}
function updSection(){if(!M)return;const c=S.C.x+S.secV*M.R1;S.plane.constant=c;S.secMesh.position.set(c,M.R1*.4,0);S.secMesh.scale.set(.05,M.R1*.9,M.R1*1.6)}
function setExplode(v){gsap.to(S,{ex:v,duration:RM?0:1.4,ease:'expo.inOut',onUpdate:()=>{if(M){M.floors.forEach(f=>f.position.y=(f.userData.y0||0)+f.userData.level*S.ex*M.gap);shDirty()}}})}

/* ---------- modes ---------- */
const MODES={A:[['persp','3D view'],['explode','Exploded floors'],['axo','Axonometric'],['plan','Footprint plan'],['section','Section cut'],['walk','Walk'],['drone','Drone']],
 U:[['persp','3D view'],['axo','Axonometric'],['landuse','Land use'],['heights','Heights'],['figure','Figure-ground'],['rules','Planning rules'],['walk','Walk'],['drone','Drone']],
 L:[['persp','3D view'],['axo','Axonometric'],['plan','Site plan'],['section','Section cut'],['levels','Levels & terrain'],['walk','Walk'],['drone','Drone']]};
const ANALYTIC=new Set(['landuse','heights','rules','figure']),ORTHO=m=>m==='axo'||m==='plan'||m==='figure';
function setMode(m,instant){if(S.nav&&m==='explode'&&!instant&&canExplode()){droneExplode(!NAV.ex);return}hovKey=1;hideTip();const prev=S.mode;S.mode=m;qa('#s3modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));
 const ortho=ORTHO(m),wasOrtho=ORTHO(prev);cp.enabled=!ortho;co.enabled=ortho;
 if(ortho!==wasOrtho&&!instant&&!RM)gsap.fromTo(canvas,{opacity:.15},{opacity:1,duration:.55,ease:'power2.out'});
 const R1=M.R1,C=S.C;
 if(m==='plan'||m==='figure'){co.enableRotate=false;co.target.copy(C);ocam.position.set(C.x,C.y+R1*6,C.z+.01);ocam.zoom=1;ocam.updateProjectionMatrix();co.update()}
 else if(m==='axo'){co.enableRotate=true;co.target.copy(C);ocam.position.set(C.x+R1*4,C.y+R1*3.4,C.z+R1*4);ocam.zoom=1.05;ocam.updateProjectionMatrix();co.update()}
 else if(!instant&&(m==='persp'||wasOrtho))camTo(S.home,C);
 if(m==='section'){const p2=C.clone().add(new T.Vector3(R1*1.9,R1*.6,R1*.25));camTo(p2,C)}
 setSection(m==='section');if(m==='explode'){setExplode(1);{const k=(M.hk||1)*1.3,top=Math.max(...M.fps.map(f=>f.top+f.lvTop*M.gap||0),R1*.6);camTo(C.clone().add(new T.Vector3(R1*1.5*k,R1*1.1*k+top*.35,R1*1.7*k)),new T.Vector3(C.x,top*.45,C.z))}}else if(S.ex>0)setExplode(0);
 const lu=ANALYTIC.has(m)||ANALYTIC.has(prev),lv=m==='levels'||prev==='levels';if(lu||lv)applyMats();
 if(m!=='explode'){S.focus=null;S.hl.visible=false}
 q('#s3secrow').hidden=m!=='section';wrap().classList.toggle('secm',m==='section');{const o=q('#s3sec2');if(o)o.value=S.secV}q('#s3exrow').hidden=m!=='explode';{const lg=ANALYTIC.has(m)||m==='levels';q('#s3leg').hidden=!lg;if(lg)legend(m)}
 q('#s3scale').style.opacity=ortho?1:0;applyLayers();
 if(m==='walk'||m==='drone')navEnter(m,prev);else if(S.nav)navExit();
 if((m==='walk')!==(prev==='walk'))pplLOD(m==='walk');
 ctrlPanel();
 syncAuto()}
function camTo(pos,tgt,out){if(RM){pcam.position.copy(pos);cp.target.copy(tgt);cp.update();return}gsap.to(pcam.position,{x:pos.x,y:pos.y,z:pos.z,duration:out?1.1:1.2,ease:out?'power3.out':'expo.inOut',overwrite:true});gsap.to(cp.target,{x:tgt.x,y:tgt.y,z:tgt.z,duration:out?1.1:1.2,ease:out?'power3.out':'expo.inOut',overwrite:true})}
/* auto-rotate is on by default; it pauses while you drag or read a card, and resumes a few seconds later */
function syncAuto(){if(!cp||!co)return;if(S.autoOn==null)S.autoOn=false;const run=S.autoOn&&!S.nav&&!RM&&!S.drag&&!S.idleT&&!S.card&&S.mode!=='plan'&&S.mode!=='figure';cp.autoRotate=false;co.autoRotate=false;const c=ctl();c.autoRotate=run;c.autoRotateSpeed=.5;const b=q('#s3auto');if(b)b.setAttribute('aria-pressed',!!S.autoOn)}

/* ---------- panel ---------- */
function schedule(){const f=M.fps;let rows='',fp=0,gfa=0;
 if(M.p.d==='U'){const by={};f.filter(x=>x.kind==='block').forEach(x=>{const u=x.use||'res';by[u]=by[u]||{n:0,a:0,g:0,codes:new Set()};if(x.code)by[u].codes.add(x.code);by[u].a+=x.w*x.d;by[u].g+=x.w*x.d*x.floors});
  Object.entries(by).forEach(([u,v])=>{fp+=v.a;gfa+=v.g;rows+=`<tr><td><i style="background:#${LU[u].toString(16).padStart(6,'0')}"></i>${LU_N[u]}</td><td>${v.codes.size||'–'}</td><td>${fmt(v.a)}</td><td>${fmt(v.g)}</td></tr>`});
  const cats={};f.filter(x=>x.kind==='block'&&x.cat&&!/^(housing|mixed|rowhouse)$/.test(x.cat)).forEach(x=>{cats[x.cat]=(cats[x.cat]||0)+1});
  const am=Object.entries(cats).map(([c,n])=>`<span><i style="background:#${LU[CAT[c][1]].toString(16).padStart(6,'0')}"></i>${n>1?n+' × ':''}${CAT[c][0]}</span>`).join('');
  const P=M.plan,A=M.amen;
  return `<table><thead><tr><th>Use</th><th>Blocks</th><th>Footprint m²</th><th>GFA m²</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td>Total</td><td></td><td>${fmt(fp)}</td><td>${fmt(gfa)}</td></tr></tfoot></table>`
   +(A&&A.homes?`<p class="mono s3cov">Modelled blocks ≈ ${fmt(A.homes)} homes · ${fmt(A.pop)} residents · amenities sized to match</p>`:'')+(am?`<div class="s3cats">${am}</div>`:'')
   +(P?`<p class="mono s3cov">Planning check · ${esc(P.RU.n)} (simplified) · ${P.ok}/${P.n} buildings comply · key 6 shows it</p>`:'')+zoneRows()}
 f.filter(x=>x.kind==='vol').forEach(x=>{const a=area(x);fp+=a;gfa+=a*x.floors;rows+=`<tr><td>${esc(x.name)}</td><td>${x.floors}</td><td>${fmt(a)}</td><td>${fmt(a*x.floors)}</td></tr>`});
 const t=rows?`<table><thead><tr><th>Volume</th><th>Fl</th><th>Footprint m²</th><th>GFA m²</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td>Total</td><td></td><td>${fmt(fp)}</td><td>${fmt(gfa)}</td></tr></tfoot></table>`:'';
 const sa=M.site?M.site.w*M.site.d:0;return t+(sa&&fp?`<p class="mono s3cov">Site ${fmt(sa)} m² · coverage ${Math.round(fp/sa*100)}% · plot ratio ${(gfa/sa).toFixed(2)}</p>`:'')+zoneRows()}
function zoneRows(){const z=M.fps.filter(x=>x.kind==='zone');if(!z.length)return'';return `<table><thead><tr><th>Zone</th><th></th><th>Area m²</th><th></th></tr></thead><tbody>${z.map(x=>`<tr><td>${esc(x.name)}</td><td></td><td>${x.area?fmt(x.area):'–'}</td><td>${x.note||''}</td></tr>`).join('')}</tbody></table>`}
function panel(p){const Dd=DISC[p.d],list=LIST(),i=list.indexOf(p),inD=P.filter(x=>x.d===p.d),j=inD.indexOf(p);
 q('#s3sel').value=p.s;q('#s3pos').innerHTML=`<b>${esc(p.t)}</b><span>${esc(p.l)}, ${esc(p.c)} · ${pad(j+1)} / ${inD.length}</span>`;
 q('#s3modes').innerHTML=MODES[p.d].map((m,k)=>`<button data-m="${m[0]}" aria-pressed="false"><span class="mono">${k+1}</span>${m[1]}</button>`).join('');
 q('#s3info').innerHTML=`<span class="tag" style="--tc:${Dd.col}">${Dd.n}</span><h2>${esc(p.t)}</h2><p class="mono">${esc(p.ty)}<br>${esc(p.l)}, ${esc(p.c)} · ${p.y} · ${esc(p.st)}</p><p class="s3sum">${esc(p.sum)}</p>
  <div class="s3mets">${p.m.map(m=>`<div><b>${esc(m[0])}</b><span class="mono">${esc(m[1])}</span></div>`).join('')}</div>`;
 q('#s3sched').innerHTML=schedule();
 q('#s3floors').innerHTML=M.floorList.map((fg,i)=>{const F=fg.userData.fl;return `<button data-fl="${i}"><span class="mono">L${F.lv}</span><b>${esc(F.name)}</b><span class="mono">+${F.y.toFixed(1)} m · ${fmt(F.area)} m²</span><i>${esc([...new Set(F.rooms.map(r=>r.nm))].join(' · '))}</i></button>`}).join('');
 q('#s3brief').innerHTML=`<p>${esc(p.ap)}</p><dl>${p.cl?`<div><dt>Client</dt><dd>${esc(p.cl)}</dd></div>`:''}<div><dt>Size</dt><dd>${esc(p.sz)}</dd></div><div><dt>Team</dt><dd>${esc(p.tm)}</dd></div><div><dt>Deliverables</dt><dd>${p.del.map(esc).join(' · ')}</dd></div></dl>`;
 legend(S.mode)}

/* ---------- loop ---------- */
const _p=new T.Vector3();
function loop(){S.raf=requestAnimationFrame(loop);const c=ctl(),cam=active();if(S.photo){S.photo();return}if(S.cine)S.cine();else if(S.nav)navTick();else c.update();
 const w=innerWidth,h=innerHeight,show=S.layers.labels;
 const ex=S.mode==='explode',sec=S.mode==='section',few=M&&M.floorList.length<=4;
 const placed=[],order=S.focus?S.labs.filter(L=>L.obj===S.focus).concat(S.labs.filter(L=>L.obj!==S.focus)):S.labs;
 for(const L of order){const vis=L.mode==='plan'?S.mode==='plan':L.mode==='floor'?(show&&(ex||sec)):L.mode==='room'?(show&&ex&&S.focus&&M.floorList[+L.el.dataset.fg]===S.focus):(show&&S.mode!=='plan'&&S.mode!=='figure'&&!ex);if(!vis||S.nav){if(L.el.style.display!=='none')L.el.style.display='none';continue}
  _p.copy(L.pos);if(L.obj)L.obj.localToWorld(_p);else if(L.fp&&L.mode==='tag')_p.y=(L.fp.top||0)+3+(L.fp.lvTop||0)*S.ex*M.gap;_p.project(cam);if(_p.z>1||_p.z<-1){L.el.style.display='none';continue}
  const sx=(_p.x+1)/2*w,sy=(1-_p.y)/2*h;if(L.mode==='floor'||L.mode==='room'){if(!L.w){L.el.style.display='';L.w=L.el.offsetWidth||140;L.h=L.el.offsetHeight||30}let ok=true;for(const r of placed)if(Math.abs(r[0]-sx)<(r[2]+L.w)/2+4&&Math.abs(r[1]-sy)<(r[3]+L.h)/2+3){ok=false;break}
   if(!ok&&!(S.focus&&L.obj===S.focus&&L.mode==='floor')){L.el.style.display='none';continue}placed.push([sx,sy,L.w,L.h])}
  L.el.style.display='';L.el.style.transform=`translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) translate(-50%,-50%)`}
 const az=S.nav?NAV.yaw:S.mode==='plan'||S.mode==='figure'?0:c.getAzimuthalAngle();q('#s3north').style.transform=`rotate(${(az*180/Math.PI).toFixed(1)}deg)`;
 if(ORTHO(S.mode)){const mpp=(ocam.top-ocam.bottom)/ocam.zoom/h;let best=10;for(const v of[2,5,10,20,25,50,100,200,250,500]){if(v/mpp<=170)best=v}q('#s3bar').style.width=(best/mpp).toFixed(0)+'px';q('#s3barl').textContent=best+' m'}
 followCard(cam);S.sky.scale.setScalar(M?M.R1*30:3000);if(S.motion){S.mt=(S.mt||2)+Math.min(.05,(performance.now()-(S.mp||0))/1000);GFX.GU.alTime.value=S.wU.time.value=S.mt}else S.wU.time.value=S.mt||2;S.mp=performance.now();if(M&&M.anim&&!RM&&(S.motion||S.cine||S.mA!==M)){S.mA=M;try{M.anim(performance.now()/1000)}catch(e){console.warn('anim',e);M.anim=null}}S.sky.position.copy(cam.position);R3.info.reset();volTick(7);
 /* nothing moved, nothing changed: keep the picture that is already there */
 const now=performance.now(),e=cam.matrixWorld.elements,pe=cam.projectionMatrix.elements,L=S._l||(S._l=new Float64Array(33));let ch=GFX.dirty>0||now<S.wake||GFX.Vol&&GFX.Vol.job||(S.nav==='walk'&&NAV.tpCam)||S.cine||S.motion||GFX.waiting>0||L[32]!==S.ex,hk=S.hl&&S.hl.visible?S.hl.matrix.elements[12]+S.hl.matrix.elements[13]*7+S.hl.matrix.elements[14]*13+S.hl.material.opacity+S.hl.matrix.elements[0]:-1;if(hk!==S._hk){S._hk=hk;ch=true}
 cam.updateMatrixWorld();for(let i=0;i<16;i++){if(Math.abs(L[i]-e[i])>1e-5||Math.abs(L[16+i]-pe[i])>1e-6)ch=true;L[i]=e[i];L[16+i]=pe[i]}L[32]=S.ex;if(GFX.dirty>0)GFX.dirty--;
 if(!ch){/* at rest: develop the full-resolution picture */if(isReal()&&S.sky.visible&&now-(S.moved||0)>160){const F=GFX.Fine;if(F.i<F.n){if(F.i===0){GFX.GU.alNear.value;renderReflection(cam);GFX.hires()}R3.toneMapping=T.NoToneMapping;S.sky.position.copy(cam.position);nearShadow(cam);F.step(cam)}}PC.n=PC.a=0;return}
 S.moved=now;GFX.Fine.begin();
 renderReflection(cam);draw(cam);pace(now)}
/* keeps the movement smooth: when frames take too long the picture is computed a little smaller, when there is room it grows back */
const PC={t:0,n:0,a:0,lv:1,good:0},PRS=[1,.86,.74,.62,.52];
function pace(now){const d=now-PC.t;PC.t=now;if(d>250||S.photo||GFX.Vol&&GFX.Vol.job||(window.AL_TEST&&!AL_TEST.pace)){PC.n=PC.a=0;return}PC.a+=d;if(++PC.n<40)return;const m=PC.a/PC.n,fl=.95/Math.min(devicePixelRatio||1,2);PC.n=PC.a=0;if(m>34&&PC.lv<PRS.length-1&&PRS[PC.lv+1]>=fl){PC.lv++;PC.good=0}else if(m<14&&PC.lv>0){if(++PC.good>6){PC.lv--;PC.good=0}}else PC.good=0;GFX.Pipe.scale=S.cine?Math.max(.74,PRS[PC.lv]):Math.max(fl,PRS[PC.lv])}

/* ---------- hover: animated name pop-ups and highlight ---------- */
const RINFO={canopy:['Tree','Native deciduous canopy'],pine:['Scots pine','Pinus sylvestris'],birch:['Silver birch','Betula pendula'],trunk:['Tree trunk','Retained timber'],reed:['Reeds and grasses','Wetland / meadow planting'],car:['Car','Parked or in traffic'],carglass:['Car','Glazing'],body:['Person','Visitor'],head:['Person','Visitor'],bike:['Bicycle','Cycle parking'],pv:['Solar panels','PV array · 28° tilt'],win:['Window','Triple-glazed unit'],frame:['Mullion','Aluminium curtain-wall grid'],balu:['Glass balustrade','1.1 m high'],louvre:['Timber louvres','Larch fins · 620 mm centres'],lamp:['Street light','LED · 5.2 m column'],steel:['Steel element','Column / post'],paint:['Road marking','Thermoplastic white'],kerb:['Kerb','Granite · 150 mm upstand'],road:['Road','Asphalt carriageway'],site:['Paving','Granite slabs · 600 mm'],water:['Water','Reflecting surface'],pool:['Pool','Heated · mosaic-tiled'],lawn:['Lawn','Amenity grass'],path:['Path','Resin-bound gravel'],stone:['Stone','Granite paving / walling'],sand:['Sand','Beach / dune'],timber:['Timber','Larch / oak'],concrete:['Concrete','Board-formed, exposed'],brick:['Brick','Reclaimed clay brick'],glass:['Glazing','Low-iron glass'],roof:['Roof','Standing seam / membrane'],slab:['Floor slab','Edge of floor plate'],core:['Stair and lift core','Concrete'],context:['Existing building','Neighbouring context'],terrain:['Ground','Topography'],ground:['Ground','Existing landscape'],container:['Object','Stall / furniture'],hull:['Boat / lounger',''],post:['Post / rail','Timber'],hedge:['Hedge','Clipped native hedge'],play:['Play surface','Safety rubber'],field:['Field','Farmland'],mass:['Urban block',''],rock:['Rock','Quarried stone'],cliff:['Sea cliff','Layered ochre sandstone'],fabric:['Fabric','Canopy / seating'],shell:['Timber gridshell','Laminated lattice'],stucco:['Town house','Rendered façade'],tile:['Tile roof','Terracotta'],roofdark:['Roof','Slate'],slit:['Light slit','Gold-leaf glazing'],rail:['Rail track','Ballasted'],partition:['Partition wall','Stud wall · 2.6 m'],heather:['Heath','Calluna vulgaris']};
const ray=new T.Raycaster(),ndc=new T.Vector2(),_b=new T.Box3(),_b2=new T.Box3(),_m4=new T.Matrix4(),_m5=new T.Matrix4();let hovKey=null,lastPick=0,downAt=null;
function visibleDeep(o){while(o){if(!o.visible)return false;o=o.parent}return true}
function unitOf(o){let p=o;while(p&&p!==root){if(p.userData&&p.userData.unit)return p;p=p.parent}return null}
function targets(){const det=S.mode==='explode'||S.mode==='section';const k=det?'_tgD':'_tgU';if(M[k])return M[k];const a=[];
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.userData||!o.userData.role)return;const r=o.userData.role;if(r==='water'||r==='pool'||unitOf(o)||(det&&(o.userData.info||anc(o))))a.push(o)});return M[k]=a}
function anc(o){let p=o.parent;while(p&&p!==root){if(p.userData&&p.userData.info)return p;p=p.parent}return null}
function boxOf(obj){_b.makeEmpty();obj.updateMatrixWorld(true);obj.traverse(c=>{if(c.isMesh&&!c.isInstancedMesh&&visibleDeep(c)&&c.userData.role!=='paint'){if(!c.geometry.boundingBox)c.geometry.computeBoundingBox();_b2.copy(c.geometry.boundingBox).applyMatrix4(c.matrixWorld);_b.union(_b2)}});if(_b.isEmpty()&&obj.isMesh){if(!obj.geometry.boundingBox)obj.geometry.computeBoundingBox();_b.copy(obj.geometry.boundingBox).applyMatrix4(obj.matrixWorld)}return _b}
function hlBox(b){const c=new T.Vector3(),s=new T.Vector3();b.getCenter(c);b.getSize(s);S.hl.matrix.compose(c,new T.Quaternion(),s.multiplyScalar(1.03).max(new T.Vector3(.3,.3,.3)));S.hl.visible=true}
function hlInst(o,id){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox,c=new T.Vector3(),s=new T.Vector3();bb.getCenter(c);bb.getSize(s);o.getMatrixAt(id,_m4);_m5.compose(c,new T.Quaternion(),s.multiplyScalar(1.15));S.hl.matrix.multiplyMatrices(o.matrixWorld,_m4).multiply(_m5);S.hl.visible=true}
let tipTimer=null,pendKey=null,tqx=null,tqy=null;
/* building pop-ups: hover only outlines the building; a click opens a small card for the whole building */
let hovT=null;
function hitInfo(e){if(!M||!root)return null;const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,active());
 const hits=ray.intersectObjects(targets().filter(visibleDeep),false);
 const det=S.mode==='explode'||S.mode==='section';for(const h of hits.slice(0,8)){const o=h.object,role=o.userData.role;if(S.section&&CLIP.has(role)&&h.point.x>S.plane.constant)continue;if(det){const A=o.userData.info?o:anc(o);if(A&&A.userData.info)return{info:Object.assign({floor:1},A.userData.info),tgt:A,hitObj:o,pt:h.point}}const U=unitOf(o);if(U)return{info:U.userData.unit,tgt:U,hitObj:o,pt:h.point};if(role==='water'||role==='pool')return null}return null}
function cardInfo(info){if(M.p.d!=='A'||info.floor)return info;const V=M.fps.filter(f=>f.kind==='vol'||f.kind==='block');if(V.length<2)return info;
 const fl=Math.max(...V.map(f=>(f.floors||0)+((f.lvTop||0)>0?0:0))),top=Math.max(...V.map(f=>f.top||0)),gfa=V.reduce((a,f)=>a+f.w*f.d*(f.floors||1),0);
 return{t:M.p.t,k:info.k,c:info.c,s:`${V.length} parts · up to ${fl} floors · ${Math.round(top)} m high · ${fmt(gfa)} m² GFA`,r:info.t?'Clicked part: '+info.t:null,ok:true}}
function placeTip(e){const t=q('#s3tip'),w=t.offsetWidth||220,hh=t.offsetHeight||50;let x=e.clientX+16,y=e.clientY+14;if(x+w>innerWidth-8)x=e.clientX-w-12;if(y+hh>innerHeight-8)y=e.clientY-hh-12;gsap.set(t,{x,y})}
function showCard(info0,tgt,e,pt){const t=q('#s3tip'),info=cardInfo(info0);S.card={tgt,pt:pt?pt.clone():null,obj:tgt};if(S.card.pt)tgt.worldToLocal(S.card.pt);syncAuto();
 t.innerHTML=`<b>${esc(info.t)}</b>${info.k?`<em><i style="background:#${(info.c||0).toString(16).padStart(6,'0')}"></i>${esc(info.k)}</em>`:''}${info.s?`<span>${esc(info.s)}</span>`:''}${info.r?`<span class="r${info.ok?1:info.ex?2:0}">${esc(info.r)}</span>`:''}`;
 t.style.display='grid';placeTip(e);hlBox(boxOf(tgt));gsap.fromTo(S.hl.material,{opacity:.2},{opacity:.8,duration:.5});
 if(!RM)gsap.fromTo(t,{opacity:0,scale:.9,filter:'blur(6px)'},{opacity:1,scale:1,filter:'blur(0px)',duration:.55,ease:'back.out(1.6)',overwrite:'auto'});else t.style.opacity=1}
const _cp=new T.Vector3();function followCard(cam){const C=S.card;if(!C||!C.pt||!C.obj)return;_cp.copy(C.pt);C.obj.localToWorld(_cp);_cp.project(cam);const t=q('#s3tip');if(_cp.z>1)return;
 const w=t.offsetWidth||220,hh=t.offsetHeight||60,sx=(_cp.x+1)/2*innerWidth,sy=(1-_cp.y)/2*innerHeight;let x=sx+16,y=sy-hh-14;if(x+w>innerWidth-8)x=sx-w-16;if(y<8)y=sy+16;gsap.set(t,{x,y})}
function hideTip(){const t=q('#s3tip');if(!t)return;const had=!!S.card;S.card=null;syncAuto();if(S.hl&&!S.focus)S.hl.visible=false;if(!had)return;gsap.to(t,{opacity:0,scale:.94,filter:'blur(4px)',duration:.3,ease:'power2.in',overwrite:true,onComplete(){if(!S.card)t.style.display='none'}})}
function pick(e,click){const h=hitInfo(e);
 if(!click){if(h){if(h.tgt!==hovT){hovT=h.tgt;if(!S.card||S.card.tgt!==h.tgt){hlBox(boxOf(h.tgt));S.hl.material.opacity=.3}}canvas.style.cursor='pointer'}
  else{if(hovT){hovT=null;canvas.style.cursor='';if(S.card)hlBox(boxOf(S.card.tgt)),S.hl.material.opacity=.75;else if(S.focus)hlBox(boxOf(S.focus));else S.hl.visible=false}}return h&&h.hitObj}
 if(!h){hideTip();return null}if(S.card&&S.card.tgt===h.tgt){hideTip();return anc(h.hitObj)||h.hitObj}showCard(h.info,h.tgt,e,h.pt);return anc(h.hitObj)||h.hitObj}
function focusFloor(fg,move){S.focus=fg;qa('#s3floors button').forEach(b=>b.classList.toggle('on',M.floorList[+b.dataset.fl]===fg));if(!fg)return;hlBox(boxOf(fg));
 if(move&&S.mode==='explode'){const c=new T.Vector3();boxOf(fg).getCenter(c);const off=pcam.position.clone().sub(cp.target);camTo(c.clone().add(off.setLength(Math.max(M.R1*.9,off.length()*.6))),c)}}

/* ---------- open / load / close ---------- */
const wrap=()=>q('#s3');
/* getting a model ready while its window is still being looked at: built and its shaders compiled in the background, so a click only has to show it */
let preS=null,prepW=null;
function compileAll(){const r=R3.getRenderTarget();let q;try{R3.setRenderTarget(S.refRT);q=R3.compileAsync(scene,pcam)}catch(e){q=null}R3.setRenderTarget(r);return Promise.race([Promise.resolve(q).catch(()=>{}),new Promise(k=>setTimeout(k,5000))])}
function prepare(slug){if(S.on||!BY[slug]||preS===slug)return Promise.resolve();prepW=slug;return need(slug).then(()=>{if(S.on||prepW!==slug||S.want)return;if(!S.inited)init();S.p=BY[slug];S.ex=0;S.mode='persp';build(S.p);preS=slug;panel(S.p);setMode('persp',true);const mine=()=>!S.on&&!S.want&&preS===slug,pause=ms=>new Promise(k=>setTimeout(k,ms));
 /* the first picture is drawn unseen, in steps, so that every shader has been used once before the click */
 return compileAll().then(()=>pause(30)).then(()=>{if(!mine())return;resize();pcam.position.copy(S.home);cp.target.copy(S.C);pcam.lookAt(S.C);pcam.updateMatrixWorld();renderReflection(pcam)}).then(()=>pause(50)).then(()=>{if(mine())draw(pcam)})}).catch(()=>{})}
function warm(){return Promise.all([needAssets(),needPeople()]).then(()=>{if(!S.inited&&!S.on)init()}).catch(()=>{})}
function load0(slug,first,calm){const p=BY[slug];if(!p)return;S.p=p;try{history.replaceState(null,'','#m-'+slug)}catch(e){}
 const go=()=>{if(!(calm&&preS===slug&&M)){if(S.ex)S.ex=0;S.mode='persp';build(p);panel(p);setMode('persp',true)}const far=calm?1.16:2.1;pcam.position.copy(S.home).multiplyScalar(far).sub(S.C.clone().multiplyScalar(far-1));
  if(RM){pcam.position.copy(S.home);cp.update()}else{camTo(S.home,S.C);if(!calm){gsap.fromTo(M.L.building.scale,{y:.001},{y:1,duration:.9,ease:'expo.out'});gsap.fromTo(M.L.land.scale,{y:.001},{y:1,duration:.8,ease:'expo.out',delay:.1});gsap.fromTo(M.L.context.position,{y:-40},{y:0,duration:.7,ease:'expo.out'})}
   gsap.fromTo(qa('#s3 .s3p>section'),{opacity:0,x:-26},{opacity:1,x:0,duration:.4,stagger:.03,ease:'power3.out'});gsap.fromTo('#s3modes button',{opacity:0,y:14},{opacity:1,y:0,stagger:.02,duration:.35,ease:'power3.out'})}
  S.card=null;syncAuto();q('#s3p').scrollTop=0;if(M&&M.startMode){const sm=M.startMode;setTimeout(()=>{if(S.on&&M&&M.startMode===sm&&S.mode==='persp')setMode(sm)},RM?0:2300)}};
 if(first||RM)go();else gsap.to(canvas,{opacity:0,duration:.14,onComplete(){go();gsap.to(canvas,{opacity:1,duration:.25})}})}
function open0(slug,ev,G){if(!BY[slug])return;if(!S.inited)init();const el=wrap();el.classList.add('on');S.on=true;if(typeof lenis!=='undefined'&&lenis)lenis.stop();
 const x=ev&&ev.clientX?ev.clientX:innerWidth/2,y=ev&&ev.clientY?ev.clientY:innerHeight/2;
 if(G||RM)el.style.clipPath='none';else gsap.fromTo(el,{clipPath:`circle(0% at ${x}px ${y}px)`},{clipPath:`circle(150% at ${x}px ${y}px)`,duration:.45,ease:'power3.out'});
 resize();cancelAnimationFrame(S.raf);load0(slug,true,!!G);if(!G)loop();else compileAll().then(()=>{if(!S.on)return G.out();if(S.p.s===slug){camTo(S.home,S.C,1);cancelAnimationFrame(S.raf);loop()}requestAnimationFrame(()=>requestAnimationFrame(()=>G.out()))});setTimeout(()=>q('#s3close').focus({preventScroll:true}),80)}
function close(){if(!S.on)return;if(S.nav)navExit();if(fsOn())fsSet(false);S.on=false;const el=wrap();try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
 const done=()=>{el.classList.remove('on');cancelAnimationFrame(S.raf);dispose()};
 if(RM)done();else gsap.to(el,{clipPath:'circle(0% at 50% 50%)',duration:.7,ease:'expo.inOut',onComplete:done});
 if(typeof lenis!=='undefined'&&lenis&&!(typeof drOpen!=='undefined'&&drOpen))lenis.start()}
function step(d){const l=LIST(),i=l.indexOf(S.p);load(l[(i+d+l.length)%l.length].s)}

/* ---------- walk and drone: first-person views of every model ----------
   Walk: eye 1.65 m above whatever floor is underfoot — ground, decks, stairs, bridges — found in a grid index of the model's own triangles;
   steps of up to 0.6 m are climbed, walls and railings stop you, water and the edge of the world hold you back.
   Drone: fly anywhere; height and heading from the keyboard or the buttons on screen; it never goes below the ground or the water. */
const NAV={keys:new Set(),hold:new Set(),yaw:0,pitch:0,x:0,z:0,feet:0,y:0,speed:12,run:false,solid:false,moveT:0,drag:null,t:0,fov0:34,near0:.5};
const STEP=.8;/* the highest step the walker climbs: stairs, kerbs, a terrace edge */
const NAV_KEYS=new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','KeyR','KeyF','KeyC','Space','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','ControlLeft','ControlRight','MetaLeft','MetaRight']);
function navGrid(){if(M._nav)return M._nav;const CS=4,FL=new Map(),WLs=new Map(),fl=[],wl=[],big=[],v=[new T.Vector3(),new T.Vector3(),new T.Vector3()],e1=new T.Vector3(),e2=new T.Vector3(),n=new T.Vector3();
 const key=(i,j)=>i*131071+j,put=(map,idx,x0,x1,z0,z1)=>{for(let i=Math.floor(x0/CS),i1=Math.floor(x1/CS);i<=i1;i++)for(let j=Math.floor(z0/CS),j1=Math.floor(z1/CS);j<=j1;j++){const k=key(i,j);let c=map.get(k);if(!c)map.set(k,c=[]);c.push(idx)}};
 M.floors.forEach(f=>f.position.y=f.userData.y0||0);root.updateMatrixWorld(true);
 const mI=new T.Matrix4(),mT=new T.Matrix4(),flv=[],FLS=new Set(M.floors||[]);let curLv=0;const lvOf=o=>{for(let a=o;a;a=a.parent)if(FLS.has(a))return a.userData.level||0;return 0};
 for(const L of[M.L.ground,M.L.building,M.L.context])if(L)L.traverse(o=>{curLv=o.isMesh?lvOf(o):0;if(!o.isMesh||!visibleDeep(o))return;const r=(o.userData&&o.userData.role)||'';if(r==='water'||r==='pool'||r==='glow')return;
  const g=o.geometry,pa=g.attributes&&g.attributes.position;if(!pa)return;const ix=g.index?g.index.array:null,nt=(ix?ix.length:pa.count)/3;
  /* instanced boxes (blocks, posts, steps, strings) count as solid; instanced people, trees and cars do not */
  if(o.isInstancedMesh&&/^A:/.test(r)){assetWalls(o,r.slice(2));return}
  if(o.isInstancedMesh){if(nt>64||r==='win'||r==='paint'||r==='lamp'||r==='frame'||r==='pv')return;for(let k=0;k<o.count;k++){o.getMatrixAt(k,mI);mT.multiplyMatrices(o.matrixWorld,mI);if(Math.abs(mT.elements[0])+Math.abs(mT.elements[5])+Math.abs(mT.elements[10])<1e-6)continue;tris(pa,ix,nt,mT)}return}
  tris(pa,ix,nt,o.matrixWorld)});
 if(M.L.land)M.L.land.traverse(o=>{if(o.isInstancedMesh&&visibleDeep(o)&&/^A:/.test((o.userData&&o.userData.role)||''))assetWalls(o,o.userData.role.slice(2))});
 /* furniture, shelters, kiosks, cars and boats stop you by their footprint; trees by their trunk; people do not */
 function assetWalls(o,name){if(/^(man|woman|child)_|^cyclist|^bird|^gull/.test(name))return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox,tree=/^tree_|^palm|^shrub|^hedge|^bush/.test(name);
  const c4=[[bb.min.x,bb.min.z],[bb.max.x,bb.min.z],[bb.max.x,bb.max.z],[bb.min.x,bb.max.z]],p=new T.Vector3();
  for(let k=0;k<o.count;k++){o.getMatrixAt(k,mI);mT.multiplyMatrices(o.matrixWorld,mI);const e=mT.elements;if(Math.abs(e[0])+Math.abs(e[5])+Math.abs(e[10])<1e-6)continue;
   if(tree){p.set(0,0,0).applyMatrix4(mT);const r2=.35;addWallBox([[p.x-r2,p.z-r2],[p.x+r2,p.z-r2],[p.x+r2,p.z+r2],[p.x-r2,p.z+r2]],p.y,p.y+3);continue}
   const pts=c4.map(([x,z])=>{p.set(x,bb.min.y,z).applyMatrix4(mT);return[p.x,p.z]});p.set(0,bb.min.y,0).applyMatrix4(mT);const y0=p.y;p.set(0,bb.max.y,0).applyMatrix4(mT);const y1=p.y;
   const fx=Math.hypot(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1]),fz=Math.hypot(pts[2][0]-pts[1][0],pts[2][1]-pts[1][1]);if(fx*fz<.12||y1-y0<.3)continue;addWallBox(pts,y0,y1)}}
 function addWallBox(pts,y0,y1){for(let q2=0;q2<4;q2++){const a2=pts[q2],b2=pts[(q2+1)%4],idx=wl.length/6;wl.push(a2[0],a2[1],b2[0],b2[1],y0,y1);put(WLs,idx,Math.min(a2[0],b2[0]),Math.max(a2[0],b2[0]),Math.min(a2[1],b2[1]),Math.max(a2[1],b2[1]))}}
 function tris(pa,ix,nt,mw){
  for(let t=0;t<nt;t++){for(let k=0;k<3;k++)v[k].fromBufferAttribute(pa,ix?ix[t*3+k]:t*3+k).applyMatrix4(mw);e1.subVectors(v[1],v[0]);e2.subVectors(v[2],v[0]);n.crossVectors(e1,e2);const A=n.length();if(A<1e-5)continue;const ny=n.y/A;
   const x0=Math.min(v[0].x,v[1].x,v[2].x),x1=Math.max(v[0].x,v[1].x,v[2].x),z0=Math.min(v[0].z,v[1].z,v[2].z),z1=Math.max(v[0].z,v[1].z,v[2].z);
   if(Math.abs(ny)>.42){const idx=fl.length/9;flv.push(curLv);fl.push(v[0].x,v[0].y,v[0].z,v[1].x,v[1].y,v[1].z,v[2].x,v[2].y,v[2].z);if((x1-x0)*(z1-z0)>40000)big.push(idx);else put(FL,idx,x0,x1,z0,z1)}
   else{const y0=Math.min(v[0].y,v[1].y,v[2].y),y1=Math.max(v[0].y,v[1].y,v[2].y);if(y1-y0<.3)continue;let a=0,b=1,best=-1;for(const [p,q2] of[[0,1],[1,2],[0,2]]){const d=(v[p].x-v[q2].x)**2+(v[p].z-v[q2].z)**2;if(d>best){best=d;a=p;b=q2}}if(best<.0004||best>90000)continue;
    const idx=wl.length/6;wl.push(v[a].x,v[a].z,v[b].x,v[b].z,y0,y1);put(WLs,idx,x0,x1,z0,z1)}}}
 return M._nav={CS,FL,WL:WLs,fl:new Float32Array(fl),flv:new Int16Array(flv),wl:new Float32Array(wl),big,key}}
/* the highest floor at (x,z) no higher than yTop; null where there is none */
let FLV=0;function floorAt(x,z,yTop){const N=navGrid(),c=N.FL.get(N.key(Math.floor(x/N.CS),Math.floor(z/N.CS))),f=N.fl;let best=-Infinity;
 const test=i=>{const o=i*9,ax=f[o],az=f[o+2],bx=f[o+3],bz=f[o+5],cx=f[o+6],cz=f[o+8],d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(d)<1e-9)return;const l1=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/d,l2=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/d,l3=1-l1-l2;if(l1<-1e-4||l2<-1e-4||l3<-1e-4)return;const y=l1*f[o+1]+l2*f[o+4]+l3*f[o+7];if(y<=yTop+1e-3&&y>best){best=y;FLV=N.flv?N.flv[i]:0}};
 if(c)for(const i of c)test(i);for(const i of N.big)test(i);return best>-Infinity?best:null}
/* is the step from (x0,z0) to (x1,z1) blocked by a wall standing between knee and head? */
function wallHit(x1,z1,feet,r=.32){const N=navGrid(),w=N.wl;const ys=feet+.6,ye=feet+1.75;for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){const c=N.WL.get(N.key(Math.floor(x1/N.CS)+di,Math.floor(z1/N.CS)+dj));if(!c)continue;
 for(const i of c){const o=i*6;if(w[o+5]<ys||w[o+4]>ye)continue;const ax=w[o],az=w[o+1],bx=w[o+2],bz=w[o+3],dx=bx-ax,dz=bz-az,L2=dx*dx+dz*dz;let t=((x1-ax)*dx+(z1-az)*dz)/L2;t=t<0?0:t>1?1:t;const px=ax+t*dx-x1,pz=az+t*dz-z1;if(px*px+pz*pz<r*r)return true}}return false}
function footAt(x,z,yTop){let f=floorAt(x,z,yTop);if(S.nav!=='walk')return f;const lim=NAV.feet-.45;if(f!=null&&f>=lim)return f;for(let k=0;k<8;k++){const a=k*PI_/4,g=floorAt(x+Math.cos(a)*.3,z+Math.sin(a)*.3,yTop);if(g!=null&&(f==null||g>f))f=g}return f}
function navGround(x,z,yTop){const f=footAt(x,z,yTop);if(f!=null)return{y:f,water:false};if(M.hf&&!M.hasWater){const h=M.hf(x,z);if(h<=yTop+.01)return{y:h,water:false}}if(M.hasWater)return{y:S.waterY||0,water:true};return null}
/* where a walk begins: the project's own spot if it names one, else open ground just in front of the model, facing it */
function walkStart(){if(M.walkStart){const w=M.walkStart,g=floorAt(w.x,w.z,w.y!=null?w.y+.5:1e5);return{x:w.x,z:w.z,feet:g!=null?g:(w.y||0),yaw:w.yaw!=null?w.yaw:0}}
 const C=S.C,d=new T.Vector3().subVectors(S.home,C).setY(0).normalize(),R1=M.R1;
 /* open ground with a clear view of at least 8 m towards the model, at a distance that shows it whole */
 const clear=(x,z,feet)=>{const tx=C.x-x,tz=C.z-z,L2=Math.hypot(tx,tz),n2=Math.min(Math.max(9,Math.min(28,R1*.12)),L2-1);for(let k=1;k<=n2;k++){const px=x+tx/L2*k,pz=z+tz/L2*k,g=floorAt(px,pz,feet+.6);if(g==null||wallHit(px,pz,Math.max(g,feet)))return false;const tp=floorAt(px,pz,1e5);if(tp!=null&&tp>feet+1.5&&tp<feet+40)return false}return true};
 for(const pass of[0,1])for(const k of[.62,.5,.75,.9,.42,1.05,.35,1.25,1.5,1.8,2.2]){for(const a of[0,.3,-.3,.6,-.6,1,-1,1.5,-1.5,2.2,-2.2,PI_]){const dx=d.x*Math.cos(a)-d.z*Math.sin(a),dz=d.x*Math.sin(a)+d.z*Math.cos(a),x=C.x+dx*R1*k,z=C.z+dz*R1*k,top=floorAt(x,z,1e5);if(top==null)continue;const low=M.hf?Math.max(lowFloor(x,z),M.hf(x,z)-.3):lowFloor(x,z);
   if(top-low<.9&&!wallHit(x,z,top,.6)&&(pass||clear(x,z,top)))return{x,z,feet:top,yaw:Math.atan2(-(C.x-x),-(C.z-z))}}}
 const top=floorAt(C.x,C.z+R1,1e5);return{x:C.x,z:C.z+R1,feet:top!=null?top:0,yaw:0}}
function lowFloor(x,z){const N=navGrid(),c=N.FL.get(N.key(Math.floor(x/N.CS),Math.floor(z/N.CS)));let lo=floorAt(x,z,1e5);if(lo==null)return 0;let y=lo;for(let k=0;k<40;k++){const n2=floorAt(x,z,y-.05);if(n2==null)break;y=n2}return y}
const PI_=Math.PI;
function navEnter(m,prev){gsap.killTweensOf(pcam.position);gsap.killTweensOf(M.L.building.scale);gsap.killTweensOf(M.L.land.scale);gsap.killTweensOf(M.L.context.position);M.L.building.scale.y=1;M.L.land.scale.y=1;M.L.context.position.y=0;gsap.killTweensOf(cp.target);gsap.killTweensOf(S);S.ex=0;M.floors.forEach(f=>f.position.y=f.userData.y0||0);
 const first=!S.nav;S.nav=m;cp.enabled=false;co.enabled=false;cp.autoRotate=false;if(first){NAV.fov0=pcam.fov;NAV.near0=pcam.near}
 const t0=performance.now();navGrid();NAV.built=performance.now()-t0;
 if(m==='walk'){let st;if(prev==='drone'){const g=floorAt(pcam.position.x,pcam.position.z,pcam.position.y);st=g!=null?{x:pcam.position.x,z:pcam.position.z,feet:g,yaw:NAV.yaw}:walkStart()}else st=walkStart();Object.assign(NAV,{x:st.x,z:st.z,feet:st.feet,yaw:st.yaw,pitch:-.04});pcam.fov=62;pcam.near=.08}
 else{const p=pcam.position,dir=new T.Vector3();if(prev==='walk'){NAV.y=NAV.feet+1.65+6}else{pcam.getWorldDirection(dir);NAV.yaw=Math.atan2(-dir.x,-dir.z);NAV.pitch=Math.max(-1.2,Math.min(.3,Math.asin(dir.y)));NAV.x=p.x;NAV.z=p.z;NAV.y=p.y}NAV.speed=Math.max(8,Math.min(60,M.R1*.14));pcam.fov=58;pcam.near=.2}
 pcam.updateProjectionMatrix();NAV.t=performance.now();NAV.ex=false;navUI(true);NAV.offY=0;if(prev==='explode'&&canExplode())droneExplode(true,true);avatarSync()}
function canExplode(){return !!(M&&M.floors&&M.floors.length&&S.p&&(S.p.d||S.p.cat)==='A')}
/* exploded floors while flying: the floors separate around the drone, the drone stays where it is */
function droneExplode(on,instant){NAV.ex=!!on;lids(!!on);if(instant){gsap.killTweensOf(S);S.ex=on?1:0;M.floors.forEach(f=>f.position.y=(f.userData.y0||0)+f.userData.level*S.ex*M.gap)}else setExplode(on?1:0);
 qa('#s3modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.nav||(on&&b.dataset.m==='explode')));const b=q('#s3nav [data-a=explode]');if(b){b.setAttribute('aria-pressed',on);b.textContent=on?'Floors: exploded':'Floors: together'}ctrlPanel()}
/* ---------- third person: an animated character (walk, run, idle cycles) walks ahead of the camera; V switches, the avatar button picks the person ---------- */
const AVURL={m:'assets/avatar_m1.glb.js',f:'assets/avatar_f1.glb.js'},AV={m:null,f:null,cur:null,w:{idle:1,walk:0,run:0}};
function avatarLoad(k){if(AV[k])return Promise.resolve(AV[k]);return preGLB(AVURL[k]).then(sc=>{if(!sc)return null;const anims=sc.userData.anims||[];
  sc.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;const m=o.material;if(m&&m.map){m.map.encoding=T.sRGBEncoding;m.map.anisotropy=4;m.map.needsUpdate=true}if(m){m.roughness=.8;m.metalness=0;m.needsUpdate=true}}});
  const mixer=new T.AnimationMixer(sc),act={};anims.forEach(c=>{const a=mixer.clipAction(c);a.play();a.setEffectiveWeight(c.name==='idle'?1:0);act[c.name]=a});
  return AV[k]={root:sc,mixer,act}})}
function avatarSync(){if(S.nav!=='walk'||!NAV.tp){avatarHide();return}const k=NAV.avk||'m';avatarLoad(k).then(a=>{if(!a||S.nav!=='walk'||!NAV.tp)return;if(AV.cur&&AV.cur!==a)scene.remove(AV.cur.root);AV.cur=a;if(a.root.parent!==scene)scene.add(a.root)});ctrlPanel()}
function avatarHide(){if(AV.cur&&AV.cur.root.parent)AV.cur.root.parent.remove(AV.cur.root);AV.cur=null}
function avatarTick(dt,fy){const a=AV.cur,r=a.root,v=Math.min(9,NAV.vel||0);
 /* blend: standing -> walking (cycle tuned for 1.35 m/s) -> running (3.8 m/s) */
 const wRun=Math.min(1,Math.max(0,(v-2.6)/1.4)),wMove=Math.min(1,v/.35),tw={idle:1-wMove,walk:wMove*(1-wRun),run:wMove*wRun};
 for(const n in tw){AV.w[n]+=(tw[n]-AV.w[n])*Math.min(1,dt*8);if(a.act[n])a.act[n].setEffectiveWeight(AV.w[n])}
 if(a.act.walk)a.act.walk.setEffectiveTimeScale(Math.max(.55,Math.min(2.2,v/1.35)));if(a.act.run)a.act.run.setEffectiveTimeScale(Math.max(.7,Math.min(2.3,v/3.8)));
 a.mixer.update(dt);
 r.position.set(NAV.x,fy,NAV.z);const ty=NAV.yaw+Math.PI;r.rotation.y=ty;
 /* camera behind and a little above, pulled in where a wall would come between */
 const p=NAV.pitch,dx=-Math.sin(NAV.yaw)*Math.cos(p),dy=Math.sin(p),dz=-Math.cos(NAV.yaw)*Math.cos(p),tx=NAV.x,tyy=fy+1.55,tz=NAV.z;let dist=3.4;
 for(let d=.6;d<=3.4;d+=.2){const px=tx-dx*d,pz=tz-dz*d;if(wallHit(px,pz,NAV.feet,.18)){dist=Math.max(.7,d-.3);break}}
 NAV.tpd=(NAV.tpd||dist)+(dist-(NAV.tpd||dist))*Math.min(1,dt*(dist<(NAV.tpd||dist)?14:3));
 pcam.position.set(tx-dx*NAV.tpd,tyy-dy*NAV.tpd+.35,tz-dz*NAV.tpd);pcam.lookAt(tx,tyy+.1,tz)}
function navExit(){if(NAV.ex){NAV.ex=false;setExplode(0)}avatarHide();S.nav=null;NAV.keys.clear();NAV.hold.clear();pcam.fov=NAV.fov0;pcam.near=NAV.near0;pcam.updateProjectionMatrix();cp.enabled=true;navUI(false)}
function navTick(){const now=performance.now(),dt=Math.min(.25,(now-NAV.t)/1000);NAV.t=now;const K2=NAV.keys,H=NAV.hold,on=(...a)=>a.some(k=>K2.has(k)||H.has(k));
 /* arrows: plain = forward/back + turn · Shift+arrows (drone) = up/down + slide left/right · Ctrl/Cmd+arrows = camera: look up/down, turn left/right */
 const SH=on('ShiftLeft','ShiftRight'),MOD=on('ControlLeft','ControlRight','MetaLeft','MetaRight'),aU=on('ArrowUp'),aD=on('ArrowDown'),aL=on('ArrowLeft'),aR=on('ArrowRight'),arrPlain=!SH&&!MOD,arrShD=SH&&!MOD&&S.nav==='drone',arrShW=SH&&!MOD&&S.nav==='walk'&&(aU||aD||aL||aR);
 const f=(on('KeyW','fwd')||(aU&&(arrPlain||arrShW))?1:0)-(on('KeyS','back')||(aD&&(arrPlain||arrShW))?1:0),s=(on('KeyD','right')||(aR&&(arrShD||arrShW))?1:0)-(on('KeyA','left')||(aL&&(arrShD||arrShW))?1:0),turn=(on('KeyE','turnR')||(aR&&(arrPlain||MOD))?1:0)-(on('KeyQ','turnL')||(aL&&(arrPlain||MOD))?1:0);
 const arrUp=arrShD?(aU?1:0)-(aD?1:0):0;
 NAV.yaw-=turn*dt*1.5;const moving=f!==0||s!==0;NAV.moveT=moving?NAV.moveT+dt:0;const pace=S.nav==='walk'?Math.min(1,Math.max(0,(NAV.moveT-.8)/1.2)):0;const turbo=!!NAV.turbo,fast=turbo||(on('ShiftLeft','ShiftRight')&&!(S.nav==='drone'&&(aU||aD||aL||aR)))||(S.nav==='walk'&&pace>=1),fx=-Math.sin(NAV.yaw),fz=-Math.cos(NAV.yaw),rx=Math.cos(NAV.yaw),rz=-Math.sin(NAV.yaw);
 const look=(on('PageUp','lookU')||(MOD&&aU)?1:0)-(on('PageDown','lookD')||(MOD&&aD)?1:0);NAV.pitch=Math.max(-1.45,Math.min(1.3,NAV.pitch+look*dt*.9));
 if(S.nav==='walk'){const v=((turbo||(SH&&!arrShW))?8:2.2+3.2*pace)*dt;let mx=(fx*f+rx*s)*v,mz=(fz*f+rz*s)*v;const L2=Math.hypot(mx,mz);if(L2>v){mx*=v/L2;mz*=v/L2}
  const tryMove=(dx,dz)=>{if(!dx&&!dz)return false;const nx=NAV.x+dx,nz=NAV.z+dz,g=navGround(nx,nz,NAV.feet+STEP);if(!g||g.water)return false;if(NAV.solid&&wallHit(nx,nz,Math.max(NAV.feet,g.y)))return false;NAV.x=nx;NAV.z=nz;return true};
  const nS=Math.max(1,Math.ceil(Math.hypot(mx,mz)/.18));for(let k=0;k<nS;k++){if(!tryMove(mx/nS,mz/nS)){if(!tryMove(mx/nS,0))tryMove(0,mz/nS)}}
  const g=navGround(NAV.x,NAV.z,NAV.feet+STEP);if(g&&!g.water){if(g.y>=NAV.feet)NAV.feet=Math.min(g.y,NAV.feet+Math.max(.06,7*dt));else NAV.feet=Math.max(g.y,NAV.feet-9*dt)}
  {floorAt(NAV.x,NAV.z,NAV.feet+.05);const tgt=S.ex>0?FLV*M.gap*S.ex:0;NAV.offY=(NAV.offY||0)+(tgt-(NAV.offY||0))*Math.min(1,dt*7)}
  const fy=NAV.feet+(NAV.offY||0);NAV.vel=L2/Math.max(dt,1e-3);
  if(NAV.tp&&AV.cur){avatarTick(dt,fy);NAV.tpCam=true}else{NAV.tpCam=false;pcam.position.set(NAV.x,fy+1.65+(L2>1e-4?Math.sin(now/(fast?140:230))*.025:0),NAV.z)}}
 else{const v=NAV.speed*(fast?3.5:1)*dt,up=Math.max(-1,Math.min(1,(on('KeyR','Space','up')?1:0)-(on('KeyF','KeyC','down')?1:0)+arrUp));NAV.x+=(fx*f+rx*s)*v;NAV.z+=(fz*f+rz*s)*v;NAV.y+=up*v*.8;
  const g=navGround(NAV.x,NAV.z,NAV.y);const lo=(g?g.y:(S.waterY||0))+1.2,hi=M.R1*5+60;NAV.y=Math.max(lo,Math.min(hi,NAV.y));pcam.position.set(NAV.x,NAV.y,NAV.z);
  const gh=navGround(NAV.x,NAV.z,1e5);NAV.agl=NAV.y-(gh?gh.y:0)}
 if(!(S.nav==='walk'&&NAV.tpCam))pcam.rotation.set(NAV.pitch,NAV.yaw,0,'YXZ');pcam.updateMatrixWorld();
 if(now-(NAV.hudT||0)>200){NAV.hudT=now;const h=q('#s3navhud');if(h)h.textContent=S.nav==='walk'?`${NAV.turbo?'Fast (tap Ctrl/⌘ to stop)':fast?'Running':pace>0?'Speeding up':'Walking'} · ${NAV.solid?'walls solid':'through walls'} · floor +${NAV.feet.toFixed(1)} m`:`Drone · ${Math.round(NAV.y)} m up · ${Math.max(0,Math.round(NAV.agl||0))} m above ground · speed ${Math.round(NAV.speed*(fast?3.5:1))} m/s${NAV.turbo?' · FAST on':''}`}}
function navUI(show){const b=q('#s3nav');if(!b)return;b.hidden=!show;wrap().classList.toggle('navon',!!show);ctrlPanel();if(!show)return;b.dataset.k=S.nav;b.classList.toggle('canx',canExplode());{const x=b.querySelector('[data-a=explode]');if(x){x.setAttribute('aria-pressed',!!NAV.ex);x.textContent=NAV.ex?'Floors: exploded':'Floors: together'}}q('#s3navhelp').innerHTML=S.nav==='walk'?'<b>W A S D</b> or arrows walk · <b>← →</b> or <b>Q E</b> turn · drag to look · keep walking and you speed up · <b>Shift</b> run · tap <b>Ctrl/⌘</b> fast on/off · <b>V</b> third person · <b>X</b> explode floors · stairs climb by themselves · walls let you through · <b>Esc</b> back to 3D':'<b>W A S D</b> fly · <b>← →</b> or <b>Q E</b> turn · <b>R</b> / <b>Space</b> up · <b>F</b> / <b>C</b> down · drag to look · <b>Shift+arrows</b> up/down/slide · <b>Ctrl/⌘+arrows</b> camera · <b>Shift</b> or tap <b>Ctrl/⌘</b> fast · <b>X</b> explode floors · wheel or <b>− +</b> speed · <b>Esc</b> back to 3D'}
/* ---------------- the controls card: every way to drive the current view, in a corner of every view; the arrow folds it away (remembered) ---------------- */
function ctrlPanel(){const el=wrap();if(!el)return;let c=q('#s3keys');
 if(!c){c=document.createElement('div');c.id='s3keys';c.innerHTML='<button class="kh mono" aria-expanded="true"><span>Controls</span><i aria-hidden="true">▾</i></button><div class="kb"></div>';el.appendChild(c);
  const min=true;c.classList.toggle('min',min);c.querySelector('.kh').setAttribute('aria-expanded',!min);
  try{const ps=JSON.parse(localStorage.getItem('al.keys.pos')||'null');if(ps){const pr=el.getBoundingClientRect();c.style.left=Math.max(6,Math.min(pr.width-140,ps[0]))+'px';c.style.top=Math.max(6,Math.min(pr.height-60,ps[1]))+'px';c.style.right='auto'}}catch(e){}
  let dg=null,moved=false;
  c.addEventListener('pointerdown',e=>{const onHead=e.target.closest('.kh');if(!onHead&&!e.shiftKey)return;const r=c.getBoundingClientRect(),pr=el.getBoundingClientRect();dg={x:e.clientX,y:e.clientY,l:r.left-pr.left,t:r.top-pr.top,id:e.pointerId};moved=false;c.setPointerCapture(e.pointerId);e.stopPropagation()});
  c.addEventListener('pointermove',e=>{if(!dg||dg.id!==e.pointerId)return;const dx=e.clientX-dg.x,dy=e.clientY-dg.y;if(!moved&&Math.hypot(dx,dy)<5)return;moved=true;const pr=el.getBoundingClientRect(),w=c.offsetWidth,h=c.offsetHeight;
   const l=Math.max(6,Math.min(pr.width-w-6,dg.l+dx)),t=Math.max(6,Math.min(pr.height-h-6,dg.t+dy));c.style.left=l+'px';c.style.top=t+'px';c.style.right='auto';c.classList.add('drag')});
  const up=e=>{if(!dg||dg.id!==e.pointerId)return;dg=null;c.classList.remove('drag');if(moved){try{localStorage.setItem('al.keys.pos',JSON.stringify([parseFloat(c.style.left),parseFloat(c.style.top)]))}catch(e){}}};
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.querySelector('.kh').addEventListener('click',e=>{if(moved){moved=false;e.preventDefault();return}const m=!c.classList.contains('min');c.classList.toggle('min',m);c.querySelector('.kh').setAttribute('aria-expanded',!m);})}
 const k=s=>'<kbd>'+s+'</kbd>',row=(a,b)=>'<div class="kr"><span>'+a+'</span><em>'+b+'</em></div>',mac=/Mac|iPhone|iPad/.test(navigator.platform||''),cm=mac?'⌘':'Ctrl';let h='';
 if(S.nav==='drone')h=row(k('W')+k('A')+k('S')+k('D'),'fly forward, left, back, right')+row(k('↑')+k('↓'),'fly forward / back')+row(k('←')+k('→')+' '+k('Q')+k('E'),'turn')
  +row(k('Shift')+'+'+k('↑')+k('↓'),'drone up / down')+row(k('Shift')+'+'+k('←')+k('→'),'slide left / right')+row(k(cm)+'+'+k('↑')+k('↓'),'camera looks up / down')+row(k(cm)+'+'+k('←')+k('→'),'camera turns left / right')
  +row(k('R')+k('Space')+' / '+k('F')+k('C'),'up / down')+row('drag','look around')+row(k('Shift')+'+drag','move the drone sideways and up')+row(k('Shift')+' + '+k('W')+k('A')+k('S')+k('D'),'fast while held')+row('tap '+k(cm),'fast on / off'+(NAV.turbo?' · <b>on</b>':''))+row('wheel · '+k('−')+k('+'),'drone speed')
  +(canExplode()?row(k('X')+' or '+k('2'),'explode the floors and keep flying'):'')+row(k('Esc'),'back to the 3D view');
 else if(S.nav==='walk')h=row(k('W')+k('A')+k('S')+k('D'),'walk, step sideways')+row(k('↑')+k('↓'),'walk forward / back')+row(k('←')+k('→')+' '+k('Q')+k('E'),'turn')+row(k('Shift')+'+'+k('←')+k('→'),'step sideways')
  +row(k(cm)+'+'+k('↑')+k('↓'),'look up / down')+row(k(cm)+'+'+k('←')+k('→'),'turn left / right')+row('drag','look around')+row('keep walking','you speed up into a run')+row(k('Shift'),'run while held')+row('tap '+k(cm),'fast on / off'+(NAV.turbo?' · <b>on</b>':''))+row(k('V'),'third person: follow yourself from behind'+(NAV.tp?' · <b>on</b>':''))+(NAV.tp?row(k('B'),'switch the walker (man / woman)'):'')+(canExplode()?row(k('X')+' or '+k('2'),'explode the floors and keep walking'):'')+row('stairs','climb by themselves')+row(k('Esc'),'back to the 3D view');
 else h=row('drag','rotate around the model')+row(k('Shift')+'+drag · right-drag','pan')+row('wheel · pinch','zoom')+row(k('1')+'–'+k('7'),'change view (walk and drone last)')+row(k('Shift')+'+drag this card','move it anywhere')+row(k('←')+k('→'),'previous / next project')
  +(S.mode==='explode'?row('slider','spread the floors'):'')+(S.mode==='section'?row('slider','move the cut'):'')+row('Drone, then '+k('X'),'fly through the exploded floors');
 c.querySelector('.kb').innerHTML=h}
/* ---------------- full screen: the real browser full screen where it is allowed, otherwise the panel folds away and the model fills the window; every view, walk and drone included, works the same ---------------- */
function fsOn(){return wrap().classList.contains('fs')}
function fsSet(on){const el=wrap(),b=q('#s3fs');el.classList.toggle('fs',on);el.classList.remove('fspan');{const pb=q('#s3fspan');if(pb)pb.setAttribute('aria-pressed',false)}if(b){b.setAttribute('aria-pressed',on?'true':'false');b.textContent=on?'Exit full screen':'⛶ Full screen'}
 const real=document.fullscreenElement||document.webkitFullscreenElement;try{if(on&&!real){const r=el.requestFullscreen?el.requestFullscreen({navigationUI:'hide'}):el.webkitRequestFullscreen?el.webkitRequestFullscreen():null;if(r&&r.catch)r.catch(()=>{})}else if(!on&&real){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}}catch(e){}
 setTimeout(()=>{if(S.on)resize()},60);setTimeout(()=>{if(S.on)resize()},400)}
function fsWire(){const b=q('#s3fs'),pb=q('#s3fspan');if(b)b.addEventListener('click',()=>fsSet(!fsOn()));if(pb)pb.addEventListener('click',()=>{const o=wrap().classList.toggle('fspan');pb.setAttribute('aria-pressed',o);resize()});
 const sync=()=>{const real=document.fullscreenElement||document.webkitFullscreenElement;if(!real&&fsOn()&&wrap().dataset.fsreal==='1'){wrap().dataset.fsreal='';fsSet(false)}else if(real)wrap().dataset.fsreal='1';if(S.on)resize()};
 document.addEventListener('fullscreenchange',sync);document.addEventListener('webkitfullscreenchange',sync);
 addEventListener('keydown',e=>{if(S.cine||S.photo)return;if(!S.on||e.target.closest&&e.target.closest('input,select,textarea'))return;if(e.key==='Escape'&&fsOn()&&!S.nav){fsSet(false);e.stopPropagation()}},true)}
function tpToggle(){NAV.tp=!NAV.tp;const b=q('#s3nav [data-a=tp]');if(b){b.setAttribute('aria-pressed',NAV.tp);b.textContent=NAV.tp?'View: third person':'View: first person'}q('#s3nav').classList.toggle('tp',!!NAV.tp);avatarSync()}
function avToggle(){NAV.avk=(NAV.avk||'m')==='m'?'f':'m';const b=q('#s3nav [data-a=av]');if(b)b.textContent=NAV.avk==='m'?'Avatar: man':'Avatar: woman';avatarSync()}
function navWire(){const cv=q('#s3c'),el=wrap(),d=document.createElement('div');d.id='s3nav';d.hidden=true;
 d.innerHTML=`<div id="s3navhud" class="mono"></div><div id="s3navhelp"></div>
 <div class="nvpad nvL"><button data-h="fwd" aria-label="Forward">▲</button><button data-h="left" aria-label="Step left">◀</button><button data-h="back" aria-label="Back">▼</button><button data-h="right" aria-label="Step right">▶</button></div>
 <div class="nvpad nvR"><button data-h="turnL" aria-label="Turn left">⟲</button><button data-h="turnR" aria-label="Turn right">⟳</button><button data-h="lookU" aria-label="Look up">⤴</button><button data-h="lookD" aria-label="Look down">⤵</button><button data-h="up" class="nvD" aria-label="Fly up">⇧</button><button data-h="down" class="nvD" aria-label="Fly down">⇩</button></div>
 <div class="nvbar"><button data-a="solid" class="nvW" aria-pressed="false" title="Walk through walls, or let them stop you">Walls: pass through</button><button data-a="tp" class="nvW" aria-pressed="false" title="Follow your walker from behind (V)">View: first person</button><button data-a="av" class="nvW nvT" title="Choose who walks (B)">Avatar: man</button><button data-a="explode" class="nvX" aria-pressed="false" title="Separate the floors, then keep walking or flying (X)">Floors: together</button><button data-a="slow" class="nvD">−</button><button data-a="fast" class="nvD">+</button><button data-a="walk">Walk</button><button data-a="drone">Drone</button><button data-a="exit">✕ 3D view</button></div>`;
 el.appendChild(d);
 d.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-h]');if(!b)return;e.preventDefault();b.setPointerCapture(e.pointerId);NAV.hold.add(b.dataset.h);b.classList.add('on')});
 const up=e=>{const b=e.target.closest('[data-h]');if(!b)return;NAV.hold.delete(b.dataset.h);b.classList.remove('on')};['pointerup','pointercancel','lostpointercapture'].forEach(t=>d.addEventListener(t,up));
 d.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a==='exit')setMode('persp');else if(a==='walk'||a==='drone'){if(S.nav!==a)setMode(a)}else if(a==='explode'){if(canExplode())droneExplode(!NAV.ex)}else if(a==='tp')tpToggle();else if(a==='av')avToggle();else if(a==='solid'){NAV.solid=!NAV.solid;b.setAttribute('aria-pressed',NAV.solid);b.textContent=NAV.solid?'Walls: solid':'Walls: pass through'}else NAV.speed=Math.max(2,Math.min(120,NAV.speed*(a==='fast'?1.35:1/1.35)))});
 d.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('pointerdown',e=>{if(!S.nav)return;NAV.drag={x:e.clientX,y:e.clientY,id:e.pointerId};cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!S.nav||!NAV.drag||NAV.drag.id!==e.pointerId)return;const k=.0042*(pcam.fov/60);
  if(e.shiftKey&&S.nav==='drone'){const dx=e.clientX-NAV.drag.x,dy=e.clientY-NAV.drag.y,m=Math.max(.04,(NAV.agl||20)*.0022);NAV.x-=Math.cos(NAV.yaw)*dx*m;NAV.z+=Math.sin(NAV.yaw)*dx*m;NAV.y+=dy*m;NAV.drag.x=e.clientX;NAV.drag.y=e.clientY;return}NAV.yaw-=(e.clientX-NAV.drag.x)*k;NAV.pitch=Math.max(-1.45,Math.min(1.3,NAV.pitch-(e.clientY-NAV.drag.y)*k));NAV.drag.x=e.clientX;NAV.drag.y=e.clientY});
 const end=e=>{if(NAV.drag&&NAV.drag.id===e.pointerId)NAV.drag=null};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 cv.addEventListener('wheel',e=>{if(!S.nav)return;e.preventDefault();e.stopImmediatePropagation();if(S.nav==='drone')NAV.speed=Math.max(2,Math.min(120,NAV.speed*(e.deltaY>0?1/1.15:1.15)))},{passive:false,capture:true});
 addEventListener('keydown',e=>{if(S.cine||S.photo)return;if(!S.on||!S.nav)return;const tg=e.target.tagName;if(tg==='SELECT'||tg==='INPUT')return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();setMode('persp');return}
  if(S.nav&&!e.ctrlKey&&!e.metaKey&&(e.key==='x'||e.key==='X'||e.key==='2')&&canExplode()){e.preventDefault();e.stopImmediatePropagation();droneExplode(!NAV.ex);return}
  if(S.nav==='walk'&&!e.ctrlKey&&!e.metaKey&&(e.key==='v'||e.key==='V')){e.preventDefault();e.stopImmediatePropagation();tpToggle();return}
  if(S.nav==='walk'&&NAV.tp&&!e.ctrlKey&&!e.metaKey&&(e.key==='b'||e.key==='B')){e.preventDefault();e.stopImmediatePropagation();avToggle();return}
  if(e.key==='+'||e.key==='='){NAV.speed=Math.min(120,NAV.speed*1.35);e.stopImmediatePropagation();return}if(e.key==='-'||e.key==='_'){NAV.speed=Math.max(2,NAV.speed/1.35);e.stopImmediatePropagation();return}
  if(/^(Control|Meta)/.test(e.code)){if(!e.repeat)NAV.tap=performance.now()}else NAV.tap=0;
  if(NAV_KEYS.has(e.code)){e.preventDefault();e.stopImmediatePropagation();NAV.keys.add(e.code)}},true);
 addEventListener('keyup',e=>{if(/^Meta/.test(e.code)){NAV.keys.clear()}if(S.nav&&/^(Control|Meta)/.test(e.code)&&NAV.tap&&performance.now()-NAV.tap<350){NAV.turbo=!NAV.turbo;NAV.tap=0;ctrlPanel()}NAV.keys.delete(e.code);if(/^(Meta|Control)/.test(e.code))['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].forEach(k=>NAV.keys.delete(k))},true);addEventListener('blur',()=>{NAV.keys.clear();NAV.hold.clear()})}

/* ---------- DOM wiring ---------- */
function wire(){const el=wrap();S.wake=0;['pointerdown','wheel','click','input','change','resize'].forEach(t=>addEventListener(t,()=>{S.wake=performance.now()+350},{passive:true,capture:true}));
 q('#s3floors').addEventListener('click',e=>{const b=e.target.closest('[data-fl]');if(!b)return;if(S.mode!=='explode')setMode('explode');focusFloor(M.floorList[+b.dataset.fl],true)});
 q('#s3floors').addEventListener('pointerover',e=>{const b=e.target.closest('[data-fl]');if(b)hlBox(boxOf(M.floorList[+b.dataset.fl]))});
 q('#s3floors').addEventListener('pointerleave',()=>{if(S.focus)hlBox(boxOf(S.focus));else S.hl.visible=false});
 q('#s3sel').innerHTML=Object.keys(DISC).map(d=>`<optgroup label="${DISC[d].n}">${P.filter(p=>p.d===d).map(p=>`<option value="${p.s}">${esc(p.t)} · ${esc(p.l)}</option>`).join('')}</optgroup>`).join('');
 q('#s3sel').addEventListener('change',e=>load(e.target.value));q('#s3prev').addEventListener('click',()=>step(-1));q('#s3next').addEventListener('click',()=>step(1));q('#s3close').addEventListener('click',close);
 q('#s3modes').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b)setMode(b.dataset.m)});
 q('#s3sun').addEventListener('input',e=>setSun(+e.target.value));q('#s3sec').addEventListener('input',e=>{S.secV=+e.target.value;updSection();const o=q('#s3sec2');if(o)o.value=S.secV});{const o=q('#s3sec2');if(o){o.addEventListener('input',e=>{S.secV=+e.target.value;updSection();q('#s3sec').value=S.secV});['pointerdown','wheel'].forEach(t=>o.addEventListener(t,e=>e.stopPropagation()))}}
 q('#s3ex').addEventListener('input',e=>{S.ex=+e.target.value;M.floors.forEach(f=>f.position.y=f.userData.level*S.ex*M.gap)});
 q('#s3lay').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;S.layers[b.dataset.l]=!S.layers[b.dataset.l];b.setAttribute('aria-pressed',S.layers[b.dataset.l]);applyLayers()});
 q('#s3view').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b||b.dataset.v===S.view)return;S.view=b.dataset.v;qa('#s3view button').forEach(x=>x.setAttribute('aria-pressed',x===b));applyMats();fit();if(S.mode!=='persp')setMode(S.mode,true)});
 q('#s3auto').addEventListener('click',()=>{S.autoOn=!S.autoOn;clearTimeout(S.idleT);S.idleT=0;syncAuto()});
 q('#s3reset').addEventListener('click',()=>setMode(ORTHO(S.mode)?S.mode:'persp'));
 q('#s3case').addEventListener('click',()=>{const s=S.p.s;close();setTimeout(()=>act('p:'+s),300)});
 q('#s3draw').addEventListener('click',e=>{if(typeof openLB==='function')openLB(S.p.s,'site',e)});
 q('#s3cta').addEventListener('click',()=>{const s=S.p;close();setTimeout(()=>act('c:'+({A:'New building',U:'Masterplan or urban strategy',L:'Landscape or park'})[s.d]),300)});
 addEventListener('keydown',e=>{if(S.cine||S.photo)return;if(!S.on||(typeof LB!=='undefined'&&LB.on))return;const tg=e.target.tagName;if(tg==='SELECT'||tg==='INPUT')return;if(S.nav&&(e.key==='Escape'||NAV_KEYS.has(e.code)||'+=-_'.includes(e.key)))return;
  if(e.key==='Escape'){e.stopImmediatePropagation();close()}else if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1);else if(/^[1-8]$/.test(e.key)){const m=MODES[S.p.d][+e.key-1];if(m)setMode(m[0])}},true);navWire();fsWire()}
wire();
function shot(slug,W=720,H=480){if(!S.inited)init();const el=wrap();el.classList.add('on');el.style.clipPath='none';S.on=true;cancelAnimationFrame(S.raf);S.p=BY[slug];S.mode='persp';S.ex=0;build(S.p);
 R3.setPixelRatio(1);R3.setSize(W,H,false);pcam.aspect=W/H;pcam.clearViewOffset();const pos=S.home.clone().sub(S.C).multiplyScalar(.82).add(S.C);pcam.position.copy(pos);pcam.lookAt(S.C);pcam.updateProjectionMatrix();pcam.updateMatrixWorld();
 M.L.building.scale.y=1;M.L.land.scale.y=1;M.L.context.position.y=0;setSun(17.2);labLayer.innerHTML='';S.wU.time.value=2;R3.shadowMap.needsUpdate=true;renderReflection(pcam);S.sky.scale.setScalar(M.R1*30);draw(pcam);return R3.domElement.toDataURL('image/jpeg',.84)}
/* ---------- drawing sheets made from the model itself (plans, sections, elevations, diagrams, renders) ---------- */
const DSHEETS={A:['render','site','plan','section','elev','axo','render2','concept'],U:['render','master','landuse','heights','figure','streetsec','render2','rules'],L:['render','siteplan','planting','topo','lsec','axo','render2','concept']};
function drawings(slug,W=800,H=560,only){if(!S.inited)init();const el=wrap();el.classList.add('on');el.style.clipPath='none';S.on=true;cancelAnimationFrame(S.raf);const p=BY[slug],v0=S.view,out={};S.p=p;
 R3.setPixelRatio(1);R3.setSize(W,H,false);const asp=W/H,CV=document.createElement('canvas');CV.width=W;CV.height=H;const g=CV.getContext('2d');
 const prep=(view,mode)=>{S.view=view;S.mode=mode||'persp';S.ex=0;build(p);labLayer.innerHTML='';M.L.building.scale.y=1;M.L.land.scale.y=1;M.L.context.position.y=0;applyLayers();applyMats();scene.fog=null};
 const C=()=>S.C,R1=()=>M.R1;
 const ortho=(kind,f=1)=>{const c=C(),r=R1();ocam.clearViewOffset();ocam.zoom=1;let hh=r*f;ocam.left=-hh*asp;ocam.right=hh*asp;ocam.top=hh;ocam.bottom=-hh;
  if(kind==='top'){ocam.up.set(0,0,-1);ocam.position.set(c.x,c.y+r*6,c.z+.01);ocam.lookAt(c)}
  else if(kind==='side'){ocam.up.set(0,1,0);const top=Math.max(...M.fps.map(q=>q.top||0),r*.3);hh=Math.max(r*.42*f,top*.62);ocam.top=hh*1.15;ocam.bottom=-hh*.35;ocam.left=-hh*asp*.75;ocam.right=hh*asp*.75;ocam.position.set(c.x,hh*.4,c.z+r*6);ocam.lookAt(new T.Vector3(c.x,hh*.4,c.z))}
  else{ocam.up.set(0,1,0);ocam.position.set(c.x+r*4,c.y+r*3.4,c.z+r*4);ocam.lookAt(c)}
  ocam.updateProjectionMatrix();ocam.updateMatrixWorld();return ocam};
 const persp=(k,low)=>{pcam.aspect=asp;pcam.clearViewOffset();const c=C();let pos=S.home.clone().sub(c).multiplyScalar(low?.55:.82);if(low){pos.y*=.32;pos.applyAxisAngle(new T.Vector3(0,1,0),.6)}if(k==='render2')pos.applyAxisAngle(new T.Vector3(0,1,0),-1.1);pcam.position.copy(pos.add(c));pcam.lookAt(low?new T.Vector3(c.x,c.y*.4,c.z):c);pcam.updateProjectionMatrix();pcam.updateMatrixWorld();return pcam};
 const shotTo=(cam,hour)=>{setSun(hour);R3.shadowMap.needsUpdate=true;S.wU.time.value=2;if(S.view==='real'){renderReflection(cam);S.sky.position.copy(cam.position);S.sky.scale.setScalar(M.R1*30)}draw(cam);g.drawImage(R3.domElement,0,0)};
 const blue=(bgFill)=>{const src=g.getImageData(0,0,W,H),d=src.data,L=new Float32Array(W*H);for(let i=0;i<W*H;i++)L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
  const o=g.createImageData(W,H),q=o.data;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,k=i*4;let ink=0;if(x>0&&y>0&&x<W-1&&y<H-1){const gx=L[i-W+1]+2*L[i+1]+L[i+W+1]-L[i-W-1]-2*L[i-1]-L[i+W-1],gy=L[i+W-1]+2*L[i+W]+L[i+W+1]-L[i-W-1]-2*L[i-W]-L[i-W+1];ink=Math.min(1,Math.max(0,(Math.hypot(gx,gy)-.07)*3.4))}
   const grid=(x%40===0||y%40===0)?.05:0,fill=bgFill?Math.max(0,(.97-L[i]))*.22:0,a=Math.min(1,ink+fill+grid);q[k]=7+(143-7)*a;q[k+1]=16+(210-16)*a;q[k+2]=26+(255-26)*a;q[k+3]=255}g.putImageData(o,0,0)};
 const pencil=()=>{const src=g.getImageData(0,0,W,H),d=src.data,L=new Float32Array(W*H);for(let i=0;i<W*H;i++)L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;const o=g.createImageData(W,H),q=o.data,rnd=mb(W*7+H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,k=i*4;let ink=0;if(x>0&&y>0&&x<W-1&&y<H-1){const gx=L[i-W+1]+2*L[i+1]+L[i+W+1]-L[i-W-1]-2*L[i-1]-L[i+W-1],gy=L[i+W-1]+2*L[i+W]+L[i+W+1]-L[i-W-1]-2*L[i-W]-L[i-W+1];ink=Math.min(1,Math.max(0,(Math.hypot(gx,gy)-.1)*3.2))}
   const l=L[i];if(l<.8&&((x+y)%7)<1.2)ink=Math.max(ink,(.8-l)*1.25);if(l<.58&&((x-y+700)%6)<1.1)ink=Math.max(ink,(.58-l)*1.5);const n=(rnd()-.5)*10;q[k]=244+n-(202+n)*ink;q[k+1]=239+n-(197+n)*ink;q[k+2]=228+n-(180+n)*ink;q[k+3]=255}g.putImageData(o,0,0)};
 const fin=k=>{out[k]=CV.toDataURL('image/jpeg',.82)};
 const clip=pl=>{R3.clippingPlanes=pl?[pl]:[]};
 const sheets=(only||DSHEETS[p.d]);const sh0=R3.shadowMap.enabled;
 try{for(const k of sheets){clip(null);R3.shadowMap.enabled=true;scene.background=null;S.sky.visible=true;
  if(k==='render'||k==='render2'){prep('real','persp');shotTo(persp(k,p.d==='U'&&k==='render'),k==='render2'?(p.d==='L'?16.2:20.2):15.8);fin(k);continue}
  if(k==='landuse'||k==='heights'||k==='rules'||k==='figure'||k==='topo'||k==='planting'){const mode=k==='topo'?'levels':k==='planting'?'persp':k;prep(k==='planting'?'real':'model',mode);if(k==='heights'||k==='rules')shotTo(ortho('axo',.9),14.5);else{S.sky.visible=false;scene.background=new T.Color(k==='figure'?0xf6f5f1:0xeceae4);R3.shadowMap.enabled=k!=='figure';shotTo(ortho('top',1.02),13)}fin(k);continue}
  if(k==='concept'){prep('model','persp');S.sky.visible=false;scene.background=new T.Color(0xffffff);shotTo(ortho('axo',.95),15.5);pencil();fin(k);continue}
  /* blueprint drawings */prep('model','persp');S.sky.visible=false;scene.background=new T.Color(0xffffff);R3.shadowMap.enabled=false;hemi.intensity=1.1*PI;
  if(k==='site'||k==='master'||k==='siteplan'){shotTo(ortho('top',1.02),13);blue(true)}
  else if(k==='plan'){clip(new T.Plane(new T.Vector3(0,-1,0),1.3));M.interiors.forEach(q=>q.visible=true);M.L.context.visible=false;shotTo(ortho('top',.62),13);blue(true)}
  else if(k==='section'||k==='streetsec'||k==='lsec'){const c=S.C;clip(new T.Plane(new T.Vector3(0,0,-1),c.z));M.interiors.forEach(q=>q.visible=true);M.L.context.visible=false;shotTo(ortho('side',p.d==='U'?.55:.8),13);blue(true)}
  else if(k==='elev'){M.L.context.visible=false;shotTo(ortho('side',.8),13);blue(true)}
  else if(k==='axo'){if(p.d==='A'&&M.floors.length){M.floors.forEach(f=>f.position.y=(f.userData.y0||0)+f.userData.level*M.gap);M.skins.forEach(o=>o.visible=false);M.interiors.forEach(q=>q.visible=true)}M.L.context.visible=false;shotTo(ortho('axo',p.d==='A'?1.15:.95),13);blue(true)}
  fin(k)}}
 finally{clip(null);R3.shadowMap.enabled=sh0;S.view=v0;S.mode='persp';scene.background=null;S.sky.visible=true;ocam.up.set(0,1,0)}
 return out}
/* ---------- concept sketches: the model drawn as a graphite sketch on paper (for the design story) ---------- */
function sketch(slug,kind='axo',W=900,H=600,opt={}){if(!S.inited)init();const el=wrap();el.classList.add('on');el.style.clipPath='none';S.on=true;cancelAnimationFrame(S.raf);const v0=S.view;S.view='model';S.p=BY[slug];S.mode='persp';S.ex=0;build(S.p);
 M.L.context.visible=kind!=='plan'&&!opt.noCtx;M.L.land.visible=!opt.noLand;if(opt.noSkin)M.skins.forEach(o=>o.visible=false);labLayer.innerHTML='';scene.fog=null;R3.setPixelRatio(1);R3.setSize(W,H,false);M.L.building.scale.y=1;M.L.land.scale.y=1;M.L.context.position.y=0;
 const C=opt.cx!=null?new T.Vector3(opt.cx,opt.cy??S.C.y,opt.cz??S.C.z):S.C,R1=opt.r||M.R1,asp=W/H;let cam;
 if(kind==='persp'){cam=pcam;pcam.aspect=asp;pcam.clearViewOffset();const pos=S.home.clone().sub(C).multiplyScalar(.7).add(C);pcam.position.copy(pos);pcam.lookAt(C);pcam.updateProjectionMatrix()}
 else{cam=ocam;ocam.clearViewOffset();const hh=R1*(kind==='plan'?1.05:kind==='elev'?.62:.95);ocam.left=-hh*asp;ocam.right=hh*asp;ocam.top=hh;ocam.bottom=-hh;ocam.zoom=1;
  if(kind==='plan'){ocam.position.set(C.x,C.y+R1*6,C.z+.01);ocam.up.set(0,0,-1)}else if(kind==='elev'){if(opt.side==='w')ocam.position.set(C.x-R1*6,C.y+R1*.12,C.z+R1*.15);else ocam.position.set(C.x+R1*.15,C.y+R1*.12,C.z+R1*6);ocam.top=hh*1.25;ocam.bottom=-hh*.75}else ocam.position.set(C.x+R1*4,C.y+R1*3.4,C.z+R1*4);
  ocam.lookAt(kind==='elev'?new T.Vector3(C.x,C.y+R1*.12,C.z):C);ocam.updateProjectionMatrix()}
 cam.updateMatrixWorld();setSun(15.5);hemi.intensity=1.05*PI;sun.intensity=2.2*PI*.8;const sh0=R3.shadowMap.enabled;R3.shadowMap.enabled=kind==='axo'||kind==='persp';scene.traverse(o=>{if(o.material&&o.material.needsUpdate!==undefined)o.material.needsUpdate=true});scene.background=new T.Color(0xffffff);S.sky.visible=false;R3.shadowMap.needsUpdate=true;R3.render(scene,cam);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.drawImage(R3.domElement,0,0);const src=g.getImageData(0,0,W,H),d=src.data,L=new Float32Array(W*H);
 for(let i=0;i<W*H;i++)L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
 const out=g.createImageData(W,H),o=out.data,rnd=mb(((t)=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0})(slug+kind));
 for(let y=1;y<H-1;y++){const wob=Math.round(Math.sin(y*.045+kind.length)*1.1);for(let x=1;x<W-1;x++){const i=y*W+x,j=y*W+Math.min(W-2,Math.max(1,x+wob));
   const gx=L[j-W+1]+2*L[j+1]+L[j+W+1]-L[j-W-1]-2*L[j-1]-L[j+W-1],gy=L[j+W-1]+2*L[j+W]+L[j+W+1]-L[j-W-1]-2*L[j-W]-L[j-W+1],mg=Math.hypot(gx,gy);
   let ink=Math.min(1,Math.max(0,(mg-.10)*3.2));const l=L[i];
   if(l<.80&&((x+y)%7)<1.2)ink=Math.max(ink,(.80-l)*1.25);if(l<.58&&((x-y+700)%6)<1.1)ink=Math.max(ink,(.58-l)*1.5);if(l<.35&&(x%4)<1)ink=Math.max(ink,(.35-l)*1.6);
   ink*=.82+rnd()*.3;const n=(rnd()-.5)*10,pr=244+n,pg=239+n,pb=228+n;const k=i*4;o[k]=pr-(pr-42)*ink;o[k+1]=pg-(pg-42)*ink;o[k+2]=pb-(pb-48)*ink;o[k+3]=255}}
 g.putImageData(out,0,0);g.strokeStyle='rgba(40,40,46,.55)';g.lineWidth=1.2;g.beginPath();g.moveTo(18,H-26);g.lineTo(W-18+rnd()*6,H-24+rnd()*3);g.stroke();
 S.view=v0;scene.background=null;S.sky.visible=true;R3.shadowMap.enabled=sh0;ocam.up.set(0,1,0);return cv.toDataURL('image/jpeg',.8)}
/* ---------- drawing sheets made from the model itself: plans and sections are real cuts, elevations are true orthographic views ---------- */
function drawing(slug,k,W=1600,H=1120,opt={}){if(!S.inited)init();const el=wrap();el.classList.add('on');el.style.clipPath='none';S.on=true;cancelAnimationFrame(S.raf);const v0=S.view,real=k==='render'||k==='render2';
 S.view=real?'real':'model';S.p=BY[slug];S.mode='persp';S.ex=0;build(S.p);labLayer.innerHTML='';R3.setPixelRatio(1);R3.setSize(W,H,false);M.L.building.scale.y=1;M.L.land.scale.y=1;M.L.context.position.y=0;
 const C=S.C,R1=M.R1,asp=W/H,tops=M.fps.filter(f=>f.kind==='vol'||f.kind==='block').map(f=>f.top||0),Htop=Math.max(10,...tops);let cam=ocam,clip=null,cut=null;
 if(real){cam=pcam;pcam.aspect=asp;pcam.clearViewOffset();const pos=(k==='render2'?S.home.clone().sub(C).applyAxisAngle(new T.Vector3(0,1,0),opt.rot??2.2).multiplyScalar(opt.dist||.78):S.home.clone().sub(C).applyAxisAngle(new T.Vector3(0,1,0),opt.rot0||0).multiplyScalar(opt.dist||.8)).add(C);pcam.position.copy(pos);pcam.lookAt(C);pcam.updateProjectionMatrix();setSun(k==='render2'?19.6:16.4)}
 else{scene.fog=null;if(opt.noLand)M.L.land.visible=false;if(opt.noCtx)M.L.context.visible=false;const set=(hh,px,py,pz,tx,ty,tz,up)=>{ocam.left=-hh*asp;ocam.right=hh*asp;ocam.top=hh;ocam.bottom=-hh;ocam.zoom=1;ocam.up.copy(up||new T.Vector3(0,1,0));ocam.position.set(px,py,pz);ocam.lookAt(tx,ty,tz);ocam.clearViewOffset();ocam.updateProjectionMatrix()};
  const fp=M.fps.filter(f=>f.kind==='vol'),bx=fp.length?Math.max(...fp.map(f=>Math.abs(f.x)+Math.max(f.w,f.d)/2)):R1*.5;
  if(k==='site')set(opt.zoom||R1*1.05,opt.cx??C.x,R1*8,(opt.cz??C.z)+.01,opt.cx??C.x,0,opt.cz??C.z,new T.Vector3(0,0,-1));
  else if(k==='plan'){const F=opt.level!=null?M.floorList.map(f=>f.userData.fl).find(f=>f.lv===opt.level):null;cut=(F?F.y:0)+1.6;clip=new T.Plane(new T.Vector3(0,-1,0),cut);if(F)M.L.land.visible=false;const zx=opt.cx||0,zz=opt.cz||0;set(opt.zoom||bx*1.35+8,zx,R1*8,zz+.01,zx,0,zz,new T.Vector3(0,0,-1));M.L.context.visible=false}
  else if(k==='section'){const hh=Htop*.62+6;if(opt.plane){const [nx,nz,c]=opt.plane,tx=opt.cx||0,tz=opt.cz||0,ty=opt.cy??Htop*.5;clip=new T.Plane(new T.Vector3(nx,0,nz),c);set(opt.zoom||Math.max(hh,(bx*1.3+10)/asp),tx-nx*R1*6,ty,tz-nz*R1*6,tx,ty,tz)}else{clip=new T.Plane(new T.Vector3(0,0,-1),0);set(opt.zoom||Math.max(hh,(bx*1.3+10)/asp),opt.cx||0,opt.cy??Htop*.5,R1*6,opt.cx||0,opt.cy??Htop*.5,0)}}
  else if(k==='elev'){const hh=Htop*.62+6;if(opt.side==='w')set(opt.zoom||Math.max(hh,(bx*1.3+10)/asp),-R1*6,opt.cy??Htop*.5,opt.cz||0,0,opt.cy??Htop*.5,opt.cz||0);else set(opt.zoom||Math.max(hh,(bx*1.3+10)/asp),opt.cx||0,opt.cy??Htop*.5,R1*6,opt.cx||0,opt.cy??Htop*.5,0)}
  else if(k==='axo'||k==='concept'){const ex=k==='axo',nl=Math.max(1,...M.floors.map(f=>f.userData.level)),eg=Math.min(M.gap*.9,Htop*.9/nl+1.2);if(ex&&M.floors.length){M.floors.forEach(f=>f.position.y=(f.userData.y0||0)+f.userData.level*eg);M.skins.forEach(o=>o.visible=false);M.interiors.forEach(g=>g.visible=true)}
   const top=ex?Htop+nl*eg:Htop;set(opt.zoom||Math.max(R1*.9,top*.62),C.x+R1*4,top*.5+R1*3.4,C.z+R1*4,C.x,top*.42,C.z)}
  if(clip){M.interiors.forEach(g=>g.visible=true);R3.clippingPlanes=[clip]}
  setSun(15);hemi.intensity=1.1*PI;sun.intensity=2*PI*.8;scene.background=new T.Color(0xffffff);S.sky.visible=false;R3.shadowMap.enabled=k==='axo'||k==='concept'}
 cam.updateMatrixWorld();R3.shadowMap.needsUpdate=true;if(real){S.wU.time.value=2;renderReflection(cam);S.sky.position.copy(cam.position);S.sky.scale.setScalar(R1*30)}draw(cam);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.drawImage(R3.domElement,0,0);let PO=null;
 if(clip){/* poché pass: back faces seen through the cut are the cut walls and slabs */if(!S.poche){S.poche=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide});S.poche.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n if(!gl_FrontFacing)gl_FragColor=vec4(0.,0.,0.,1.);')}}
  const bg0=scene.background;scene.overrideMaterial=S.poche;const lv=M.L.land.visible;M.L.land.visible=false;R3.render(scene,cam);scene.overrideMaterial=null;M.L.land.visible=lv;scene.background=bg0;
  const c2=document.createElement('canvas');c2.width=W;c2.height=H;const g2=c2.getContext('2d');g2.drawImage(R3.domElement,0,0);const pd=g2.getImageData(0,0,W,H).data;PO=new Float32Array(W*H);for(let i=0;i<W*H;i++)PO[i]=pd[i*4]/255}
 if(!real){const src=g.getImageData(0,0,W,H),d=src.data,L=new Float32Array(W*H);for(let i=0;i<W*H;i++)L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
  const out=g.createImageData(W,H),o=out.data,hot=k==='concept';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,k4=i*4;let ink=0;if(x>0&&y>0&&x<W-1&&y<H-1){const gx=L[i-W+1]+2*L[i+1]+L[i+W+1]-L[i-W-1]-2*L[i-1]-L[i+W-1],gy=L[i+W-1]+2*L[i+W]+L[i+W+1]-L[i-W-1]-2*L[i-W]-L[i-W+1];ink=Math.min(1,Math.max(0,(Math.hypot(gx,gy)-.08)*3))}
   if(PO&&x>0&&y>0&&x<W-1&&y<H-1){const gp=Math.abs(PO[i+1]-PO[i-1])+Math.abs(PO[i+W]-PO[i-W]);ink=Math.max(ink,Math.min(1,gp*1.2));if(PO[i]<.5)ink=Math.max(ink,.62)}
   const fill=Math.min(.55,Math.max(0,(.97-L[i])*.7)),bg=[7,16,26],ln=hot?[255,140,100]:[143,210,255];
   o[k4]=bg[0]+(ln[0]-bg[0])*Math.max(ink,fill*.28);o[k4+1]=bg[1]+(ln[1]-bg[1])*Math.max(ink,fill*.28);o[k4+2]=bg[2]+(ln[2]-bg[2])*Math.max(ink,fill*.28);o[k4+3]=255}
  g.putImageData(out,0,0)}
 R3.clippingPlanes=[];R3.shadowMap.enabled=true;S.view=v0;scene.background=null;S.sky.visible=true;ocam.up.set(0,1,0);return cv.toDataURL('image/jpeg',.86)}
/* ---------- urban typology kit: varied buildings and blocks ---------- */
const CITY={Denmark:{brick:[0xa65a3f,0xc9a46a,0x6b4a3d,0xd9cfbf,0x8c3f2f,0xb07a55],render:[0xe9e2d4,0xd8cfbf,0xf1ece2,0xc9b79c,0xe4d6bd],timber:[0x6b5a48,0x3a3a38,0xb37b4a,0x9a8a74],zinc:[0x6f7478,0x4a4e52,0x8a8f93]},
 Netherlands:{brick:[0x7a3b2a,0x5a3a2e,0xa0583f,0x3e3a36,0xc7b18c,0x8e4a32],render:[0xeae6dc,0xd8d2c4,0xc8c0b0],timber:[0x4a4038,0x8a6a4a],zinc:[0x5a5f63,0x7d8286]},
 Sweden:{brick:[0xa65a3f,0x8c3f2f,0xc9a46a],render:[0xe8d9b5,0xd9a27a,0xc77d5a,0xeae6dc,0x9fb3b8,0xe3c48c],timber:[0x7a2e22,0xb37b4a,0x4a4a48],zinc:[0x6f7478]},
 Portugal:{brick:[0xc9a46a],render:[0xf2d7a6,0xe8b4a0,0xcfe0e3,0xf4efe4,0xe7c97a,0xb9d0b2,0xfafafa,0xd9e4ea],timber:[0x8a6a4a],zinc:[0x8a8f93]}};
const cityOf=()=>CITY[(M.p&&M.p.c)]||CITY.Denmark;
const XF=(cx,cz,ry)=>{const c=Math.cos(ry),s=Math.sin(ry);return(a,b)=>[cx+a*c+b*s,cz-a*s+b*c]};
function bldg(o){const fid=M.fps.length,fx=M.fix&&M.fix[fid],R=mb((fid+1)*7919+((M.p&&M.p.h)||7)*31),P=o.parent||M.L.building,pal=cityOf(),ry=o.ry||0,ox=o.x+(fx&&fx.su?Math.cos(o.ry||0)*fx.su:0)+(fx&&fx.sv?Math.sin(o.ry||0)*fx.sv:0),oz=o.z+(fx&&fx.su?-Math.sin(o.ry||0)*fx.su:0)+(fx&&fx.sv?Math.cos(o.ry||0)*fx.sv:0),w=o.w-(fx?fx.sw:0),d=o.d-(fx?fx.sd:0),fl=Math.max(1,Math.min(o.fl|0,fx&&fx.fl?fx.fl:99)),fh=o.fh||3.1,shop=!!o.shop,gf=shop?4.4:fh,cat0=catOf(o),cat=shop&&cat0==='housing'?'mixed':cat0,use=CAT[cat][1],c0=P.children.length;
 const kind=o.mat||pickA(R,['brick','brick','render','render','timber','zinc']),role=kind==='brick'?'fbrick':kind==='timber'?'ftimber':kind==='concrete'?'concrete':'facade';
 const col=o.col!=null?o.col:(kind==='zinc'&&fl>8)?0x8a8f93:(kind==='glass'?pickA(R,[0x8fa7b3,0x7f949e,0xa9b8be]):kind==='zinc'?pickA(R,pal.zinc):pickA(R,pal[kind==='timber'?'timber':kind==='brick'?'brick':'render']||pal.render)),U=use+':'+col;
 const sb=Math.min(o.setback|0,fl-1),body=fl-sb,H=gf+(body-1)*fh,top=gf+(fl-1)*fh,at=XF(ox,oz,ry),y0=o.y0||0;
 const m=box(P,role,ox,y0+H/2,oz,w,H,d,{ry,use:U});const blk=/^Block /.test(o.name||'');m.userData.unit={t:blk||!o.name?CAT[cat][0]:o.name,k:CAT[cat][0]+' · '+LU_N[use],c:LU[use],s:`${blk?o.name+' · ':''}${fl} floor${fl>1?'s':''} · ${(top+.4).toFixed(1)} m high · ${fmt(w*d*fl)} m² GFA${shop?' · shops at street level':''}`};
 if(shop){const [sx,sz]=at(0,0);box(P,'concrete',sx,y0+gf/2,sz,w+.06,gf,d+.06,{ry}).userData.unit=m.userData.unit}
 if(sb>0){const [tx,tz]=at(0,-1.4);box(P,role,tx,y0+H+sb*fh/2,tz,w-2.4,sb*fh,d-2.8,{ry,use:U}).userData.unit=m.userData.unit;
  for(let a=-w/2+.6;a<w/2;a+=1.6){const [bx,bz]=at(a,d/2-.05);inst(P,'balu',bx,y0+H+.55,bz,1.5,1.1,.05,ry)}}
 // windows and balconies on the two long faces, end windows on the short faces
 const ws=o.win||(kind==='glass'?'grid':0)||pickA(R,['punched','punched','tall','strip','grid']),bay=ws==='tall'?2.6:ws==='strip'?w:ws==='grid'?2.0:3.2,wh=ws==='tall'?2.2:ws==='grid'?2.3:1.55,ww=ws==='tall'?1.1:ws==='grid'?1.7:1.35;
 const balc=o.balc??(use==='res'||use==='mixed'?pickA(R,['none','proj','loggia','french','proj']):'none');
 for(let f=0;f<fl;f++){const isTop=f>=body,yb=y0+(f===0?0:gf+(f-1)*fh),ht=f===0?gf:fh,fw=isTop?w-2.4:w,fd=isTop?d-2.8:d,oz=isTop?-1.4:0;
  if(f===0&&shop){for(const s of[1,-1]){if(o.front&&s!==o.front&&!o.both)continue;for(let a=-w/2+2.2;a<w/2-1.4;a+=4.2){const [px,pz]=at(a,s*(d/2+.07));inst(P,'win',px,yb+1.75,pz,3.1,3.0,.12,ry);if(R()<.35){const [ax,az]=at(a,s*(d/2+.7));inst(P,'awning',ax,yb+3.55,az,3.0,.12,1.3,ry,pickA(R,[0x8a3a2a,0x2f4a3a,0x3a4a6a,0xd8cfbf,0x2a2a2a]),s*.2)}}}continue}
  for(const s of[1,-1]){const z0=s*(fd/2+.07)+oz,zs=s*(fd/2+.11)+oz;
   if(ws==='strip'){const [px,pz]=at(0,z0);inst(P,'win',px,yb+ht*.55,pz,fw*.86,1.25,.12,ry);const [qx,qz]=at(0,zs);inst(P,'slab',qx,yb+ht*.55-.7,qz,fw*.88,.12,.22,ry);for(let a=-fw*.43;a<=fw*.43;a+=1.5){const [mx,mz]=at(a,s*(fd/2+.13)+oz);inst(P,'frame',mx,yb+ht*.55,mz,.06,1.25,.06,ry)}}
   else for(let a=-fw/2+bay/2+.6;a<fw/2-.5;a+=bay){const [px,pz]=at(a,z0);inst(P,'win',px,yb+ht*.52,pz,ww,wh,.12,ry);const [qx,qz]=at(a,zs);inst(P,'slab',qx,yb+ht*.52-wh/2-.05,qz,ww+.24,.1,.2,ry);
    if(role==='fbrick')inst(P,'concrete',qx,yb+ht*.52+wh/2+.1,qz,ww+.3,.2,.14,ry);if(ws==='tall'||ws==='grid'){inst(P,'frame',qx,yb+ht*.52,qz,.05,wh,.05,ry);inst(P,'frame',qx,yb+ht*.52+(ws==='tall'?wh*.22:0),qz,ww,.05,.05,ry)}
    if(f>0&&!isTop&&s===1&&balc!=='none'&&((a/bay|0)+f)%2===0){if(balc==='proj'){const [bx,bz]=at(a,fd/2+.75+oz);inst(P,'slab',bx,yb+.08,bz,bay*.85,.16,1.5,ry);inst(P,'balu',bx,yb+.6,bz+0,bay*.85,1.0,.04,ry)}
     else if(balc==='french'){const [bx,bz]=at(a,fd/2+.12+oz);inst(P,'balu',bx,yb+.55,bz,ww+.2,.9,.04,ry)}
     else{const [bx,bz]=at(a,fd/2+.1+oz);inst(P,'balu',bx,yb+.55,bz,bay*.8,1.0,.04,ry)}}}}
  for(const s of[1,-1])for(let b=-fd/2+2.4;b<fd/2-1.5;b+=3.4){const [px,pz]=at(s*(fw/2+.07),b+oz);inst(P,'win',px,yb+ht*.52,pz,.12,wh,ww,ry)}}
 // base course, floor bands and cornice
 {const ys=[y0+.3];if(role==='facade'||kind==='zinc')for(let f=1;f<fl-sb;f++)ys.push(y0+gf+(f-1)*fh);
  for(const yy of ys){const h=yy===y0+.3?.6:.14;for(const s of[1,-1]){const [px,pz]=at(0,s*(d/2+.04));inst(P,yy===y0+.3?'concrete':'slab',px,yy,pz,w+.1,h,.1,ry)}for(const s of[1,-1]){const [px,pz]=at(s*(w/2+.04),0);inst(P,yy===y0+.3?'concrete':'slab',px,yy,pz,.1,h,d+.1,ry)}}
  if(!shop){const [dx,dz]=at(R()*w*.4-w*.2,(o.front||1)*(d/2+.09));inst(P,'frame',dx,y0+1.25,dz,1.4,2.5,.1,ry);const [cx2,cz2]=at(0,0);}
  if(role==='fbrick'||role==='facade'){const yy=y0+H-.25;for(const s of[1,-1]){const [px,pz]=at(0,s*(d/2+.12));inst(P,'slab',px,yy,pz,w+.3,.35,.25,ry)}for(const s of[1,-1]){const [px,pz]=at(s*(w/2+.12),0);inst(P,'slab',px,yy,pz,.25,.35,d+.3,ry)}}}
 // roofs
 let rt=o.roof||pickA(R,['flat','green','pv','flat','gable','terrace']);if((rt==='gable'||rt==='gable_x')&&!o.bigRoof&&(Math.min(w,d)>18||fl>6))rt=fl>6?'flat':'pv';const RH=y0+top;const [rx,rz]=at(0,sb>0?-1.4:0),rw=sb>0?w-2.4:w,rd=sb>0?d-2.8:d;
 if(rt==='gable'||rt==='gable_x'){const g=prism(P,pickA(R,['roofdark','tile','roofdark']),rx,RH,rz,rt==='gable'?rd+.5:rw+.5,Math.min(6,Math.min(rd,rw)*.42),rt==='gable'?rw+.4:rd+.4,{gable:true,ry:ry+(rt==='gable'?Math.PI/2:0)})}
 else if(rt==='saw'){for(let a=-rw/2+2;a<rw/2;a+=4){const [px,pz]=at(a,0);prism(P,'roofdark',px,RH,pz,4,1.8,rd,{ry})}}
 else{box(P,rt==='green'?'lawn':'roof',rx,RH+.2,rz,rw+.3,.4,rd+.3,{ry,edge:false});
  for(const [a,b,l,k] of[[0,rd/2,rw,0],[0,-rd/2,rw,0],[rw/2,0,rd,1],[-rw/2,0,rd,1]]){const [px,pz]=at(a,b);inst(P,'slab',px,RH+.55,pz,k?.25:l+.25,.7,k?l:.25,ry)}
  if(rt==='pv')for(let b=-rd/2+1.6;b<rd/2-1.2;b+=2.3){const [px,pz]=at(0,b);inst(P,'pv',px,RH+.7,pz,rw-2.4,.06,1.6,ry,null,-.28);inst(P,'steel',px,RH+.5,pz,rw-2.6,.3,.08,ry)}
  if(rt==='terrace'){for(let k=0;k<3;k++){const [px,pz]=at(-rw/4+k*rw/4,0);if(ASSETS)asset(pickA(R,['planter_box','cafe_set','bench_timber']),px,RH+.4,pz,ry,1,0x5d8a4c,P)}}
  if(rt==='green'&&ASSETS)for(let k=0;k<Math.min(8,rw*rd/60);k++){const [px,pz]=at((R()-.5)*(rw-2),(R()-.5)*(rd-2));asset('shrub_round',px,RH+.4,pz,R()*6,.7+R()*.5,0x6b9450,P)}
  if(R()<.5&&w*d>300){const [px,pz]=at(rw*.2,0);box(P,'concrete',px,RH+1.3,pz,Math.min(6,rw*.25),2,Math.min(5,rd*.35),{ry})}}
 const units=[];for(let i=c0;i<P.children.length;i++){const ch=P.children[i];if(ch.isMesh){ch.userData.bid=fid;units.push(ch)}}
 M.fps.push({name:o.name||CAT[cat][0],code:o.code,x:ox,z:oz,w,d,ry,floors:fl,top:y0+top+.5,kind:'block',fid,label:!!o.label,use,cat,y0,H:y0+top+.4,unit:m.userData.unit,units,landmark:!!o.landmark,auto:!!o.auto,col,ax:o.ax});return m}
/* ---------- building categories, land use and local planning rules ---------- */
const CAT={housing:['Housing','res'],rowhouse:['Row houses','res'],student:['Student housing','res'],senior:['Senior housing','res'],mixed:['Homes over shops','mixed'],
 office:['Office building','work'],studios:['Workshops & studios','work'],lab:['Research lab','work'],
 shops:['Shops','retail'],mall:['Shopping centre','retail'],market:['Market hall','retail'],supermarket:['Supermarket','retail'],hotel:['Hotel','retail'],cafe:['Café pavilion','retail'],
 school:['School','civic'],kindergarten:['Kindergarten','civic'],university:['University','civic'],community:['Community centre','civic'],townhall:['Town hall','civic'],fire:['Fire station','civic'],
 hospital:['Hospital','health'],clinic:['Health centre','health'],care:['Care home','health'],
 library:['Public library','culture'],expo:['Exhibition pavilion','culture'],museum:['Museum','culture'],theatre:['Theatre','culture'],cinema:['Cinema','culture'],sports:['Sports hall','culture'],pool:['Swimming hall','culture'],church:['Church','culture'],
 station:['Station','transport'],parking:['Mobility hub','transport'],ferry:['Ferry terminal','transport'],
 industry:['Light industry','industry'],greenhouse:['Community greenhouse','green'],warehouse:['Warehouse','industry'],depot:['Depot','industry']};
const CAT_RX=[[/hospital/i,'hospital'],[/clinic|health|medical|surgery/i,'clinic'],[/care home|nursing/i,'care'],[/kindergarten|nursery|daycare|vuggestue|børnehave|förskola/i,'kindergarten'],[/school|skole|escola|skola|gymnas/i,'school'],[/universit|campus|faculty|college/i,'university'],
 [/librar|bibliotek|biblioteca/i,'library'],[/museum|gallery|museu/i,'museum'],[/theatre|theater|concert|opera/i,'theatre'],[/cinema/i,'cinema'],[/sports|arena|\bgym/i,'sports'],[/swim/i,'pool'],[/church|chapel/i,'church'],[/town hall|city hall|rådhus/i,'townhall'],[/fire station/i,'fire'],
 [/hotel/i,'hotel'],[/mall|shopping/i,'mall'],[/supermarket/i,'supermarket'],[/market/i,'market'],[/station/i,'station'],[/ferry|terminal/i,'ferry'],[/parking|mobility|garage/i,'parking'],[/office|workplace|\bhq\b|headquarters/i,'office'],
 [/studio|workshop|maker/i,'studios'],[/\blab|research/i,'lab'],[/warehouse/i,'warehouse'],[/greenhouse/i,'greenhouse'],[/depot/i,'depot'],[/exhibition|temporary pavilion|cultural · .*pavilion/i,'expo'],[/café|cafe|pavilion|kiosk/i,'cafe'],[/community|culture house|kulturhus/i,'community'],[/row house/i,'rowhouse'],[/student/i,'student'],[/senior/i,'senior']];
function catOf(o){if(o.cat&&CAT[o.cat])return o.cat;const n=o.name||'';for(const [rx,c] of CAT_RX)if(rx.test(n))return c;const u=o.use||'res';
 return ({work:'office',civic:'community',mixed:'mixed',retail:'shops',health:'clinic',culture:'museum',industry:'industry',transport:'parking'})[u]||'housing'}
/* Simplified local rules (illustrative, not legal advice): front setback from the street line, minimum gap between separate
   buildings (fire spread), and the daylight rule: facing facades at least k × the taller building's height apart. */
const RULES={Denmark:{n:'Denmark · BR18 and local plan',front:2.5,gap:5,k:1/1.4,kt:'H ÷ 1.4',fmin:6},
 Netherlands:{n:'Netherlands · Bbl and zoning plan',front:2,gap:5,k:.75,kt:'0.75 × H',fmin:6},
 Sweden:{n:'Sweden · BBR and detailed plan',front:3,gap:8,k:.8,kt:'0.8 × H',fmin:8},
 Portugal:{n:'Portugal · RGEU art. 59–60 and PDM',front:3,gap:6,k:1,kt:'1 × H (45°)',fmin:10}};
const rulesOf=()=>RULES[M.p&&M.p.c]||RULES.Denmark;
const capFl=(clear,shop)=>Math.max(1,Math.floor((clear/rulesOf().k-(shop?1.3:0)+.01)/3.1));
/* a city block assembled from separate buildings: perimeter | open | rows | towers | slabs | mixed — sized to the local rules */
function ublock(o){const R=M.R,RU=rulesOf(),ry=o.ry||0,at0=XF(o.cx,o.cz,ry),use=o.use||'res',code=o.code,g=Math.max(RU.gap,o.gap||0),t0=o.type||'perimeter',shopSides=o.shops||[];
 const sb=k=>shopSides.includes(k)?0:(o.front??RU.front),sN=sb('n'),sS=sb('s'),sE=sb('e'),sW=sb('w');
 const w=o.w-sE-sW,d=o.d-sN-sS,a0=(sW-sE)/2,b0=(sS-sN)/2,at=(a,b)=>at0(a+a0,b+b0),[cx,cz]=at(0,0);let dp=o.depth||12;
 /* front gardens / forecourts in the setback strips */
 for(const [k,sv,isX,off,L] of[['n',sN,true,d/2+sN/2,w],['s',sS,true,-d/2-sS/2,w],['e',sE,false,w/2+sE/2,d],['w',sW,false,-w/2-sW/2,d]])if(sv>.5){const [x,z]=isX?at(0,off):at(off,0);
  box(M.L.ground,use==='res'?'lawn':'site',x,.15,z,isX?L:sv,.1,isX?sv:L,{ry,edge:false});if(ASSETS&&use==='res')for(let a=-L/2+3;a<L/2-2;a+=4.2){const [hx,hz]=isX?at(a,off+(off>0?sv/2-.3:-sv/2+.3)):at(off+(off>0?sv/2-.3:-sv/2+.3),a);asset('hedge_unit',hx,.1,hz,ry+(isX?0:Math.PI/2),1,0x4f7a45)}}
 M.setb.push({cx:o.cx,cz:o.cz,ry,W:o.w,D:o.d,a0,b0,w,d});
 let lo=o.fl?o.fl[0]:4,hi=o.fl?o.fl[1]:7;let t=t0;
 const groups=(L,max=42)=>{const n=Math.max(1,Math.round((L+g)/(max+g))),gl=(L-(n-1)*g)/n,out=[];for(let i=0;i<n;i++)out.push([-L/2+i*(gl+g)+gl/2,gl]);return out};
 const plots=(L)=>{const out=[];if(L<7)return out;let a=-L/2;while(a<L/2-1){let pw=Math.min(L/2-a,9+R()*13);if(L/2-a-pw<9)pw=L/2-a;out.push([a+pw/2,pw]);a+=pw}return out};
 const B=(x)=>bldg(Object.assign({auto:true,code,roof:o.roof},x)),gc=Math.max(g,RU.fmin);
 if(t==='perimeter'||t==='open'||t==='mixed'){
  /* courtyard must satisfy the daylight rule: cap the height, or thin the wings, or fall back to slabs */
  let cw=w-2*dp,cd=t==='open'?d-dp:d-2*dp;if(Math.min(cw,cd)/RU.k/3.1<Math.min(lo,3)&&dp>10){dp=10;cw=w-2*dp;cd=t==='open'?d-dp:d-2*dp}
  const cap=capFl(Math.min(cw,cd));if(cw<RU.fmin||cd<RU.fmin||cap<2){t='slabs'}else{hi=Math.min(hi,cap);lo=Math.min(lo,hi)}}
 const F=()=>lo+((R()*(hi-lo+1))|0);
 const edge=(side,a1,a2,off,isX)=>{const L=a2-a1,mid=(a1+a2)/2;for(const [ga,gl] of groups(L))for(const [a,pw] of plots(gl)){const pa=mid+ga+a,corner=isX&&Math.abs(pa)+pw/2>w/2-.6;let fl=F()+(corner&&o.accent!==false&&R()<.6?1:0);fl=Math.min(fl,hi);
   const [x,z]=isX?at(pa,off):at(off,pa);B({x,z,w:isX?pw-.2:dp,d:isX?dp:pw-.2,ry,fl,ax:isX?'v':'u',use:R()<.15&&use==='res'?'mixed':use,shop:shopSides.includes(side),front:side==='s'||side==='w'?-1:1,name:code?`Block ${code}`:undefined,setback:fl>5&&R()<.4?1:0})}};
 if(t==='perimeter'||t==='open'||t==='mixed'){const TW=t==='mixed'?15:0,eTop=d/2-dp-gc,eBot=t==='open'?-d/2:-(d/2-dp-gc);
  edge('n',-w/2,w/2-(TW?TW+gc:0),d/2-dp/2,true);if(t!=='open')edge('s',-w/2,w/2,-d/2+dp/2,true);
  edge('e',eBot,TW?d/2-TW-gc:eTop,w/2-dp/2,false);edge('w',eBot,eTop,-w/2+dp/2,false);
  if(t==='open'){const pw=Math.min(w*.35,w-2*dp-2*g);if(pw>8){const [x,z]=at(0,-d/2+4);B({x,z,w:pw,d:7,ry,fl:1,cat:'cafe',name:'Courtyard pavilion',roof:'green',auto:false})}}
  if(TW){const [x,z]=at(w/2-TW/2,d/2-TW/2);B({x,z,w:TW,d:TW,ry,fl:hi+8+((R()*6)|0),use:'mixed',mat:'glass',name:code?`Tower ${code}`:'Tower',roof:'flat',label:true,landmark:true,auto:false})}
  const [qx,qz]=at(0,t==='open'?-dp/2:0);court(qx,qz,w-2*dp-2,(t==='open'?d-dp:d-2*dp)-2,ry)}
 else if(t==='rows'){const hR=3,need=Math.max(RU.fmin,RU.k*(hR*3.1+3)),n=Math.max(1,Math.floor((d-9)/(9+need))+1),pitch=n>1?(d-9)/(n-1):0;
  for(let i=0;i<n;i++){const b=-d/2+4.5+i*pitch;for(const [ga,gl] of groups(w-1,44)){let a=ga-gl/2;while(a<ga+gl/2-5){const hw=Math.min(5.5+R()*2.5,ga+gl/2-a);const [x,z]=at(a+hw/2,b);
    B({x,z,w:hw-.1,d:9,ry,ax:'v',fl:2+((R()*2)|0),use:'res',cat:'rowhouse',mat:o.mat||pickA(R,['brick','render','timber']),roof:'gable_x',balc:'none',win:'punched',name:'Row house'});a+=hw}}
   if(i<n-1||n===1){const gd=n>1?pitch-9:Math.min(10,d/2-4.5);const [gx,gz]=at(0,b+4.5+gd/2);box(M.L.ground,'lawn',gx,.16,gz,w-1,.1,gd-.6,{ry,edge:false});for(let a=-w/2+3;a<w/2;a+=6){const [hx,hz]=at(a,b+4.5+gd/2);if(ASSETS)asset('hedge_unit',hx,.1,hz,ry+Math.PI/2,1,0x4f7a45)}}}}
 else if(t==='towers'){const [px,pz]=at(0,0);B({x:px,z:pz,w:w,d:d,ry,fl:2,use:'mixed',shop:true,both:true,roof:'green',name:code?`Podium ${code}`:'Podium',balc:'none',win:'strip'});
  const tw=16,flT=hi+6+((R()*6)|0),sp=Math.max(RU.gap,RU.k*(flT*3.1)),n=Math.max(1,Math.min(o.towers||2,Math.floor((w-tw)/(tw+sp))+1));
  for(let i=0;i<n;i++){const a=(i-(n-1)/2)*(tw+sp),[tx,tz]=at(a,(i%2?1:-1)*Math.min(d*.15,(d-tw)/2-1));B({x:tx,z:tz,w:tw,d:tw,ry,fl:flT-((R()*3)|0),y0:7.5,use:'res',mat:pickA(R,['render','brick','glass']),name:code?`Tower ${code}${i+1}`:'Tower',label:i===0,balc:'proj',setback:1,landmark:true,auto:false})}}
 else if(t==='slabs'){let n=o.n||3;const fmax=hi;let fl0;for(;n>=1;n--){const pitch=n>1?(d-dp)/(n-1):d,clear=pitch-dp;fl0=n>1?Math.min(fmax,capFl(clear)):fmax;if(n===1||(clear>=RU.fmin&&fl0>=Math.min(lo,3)))break}
  const pitch=n>1?(d-dp)/(n-1):0;for(let i=0;i<n;i++){const b=n>1?-d/2+dp/2+i*pitch:0;for(const [ga,gl] of groups(w-4,60)){const [x,z]=at(ga,b);B({x,z,w:gl,d:dp,ry,ax:'v',fl:Math.max(2,Math.min(fl0,lo+((R()*(fl0-lo+1))|0))),use,balc:'proj',roof:pickA(R,['green','pv'])})}
   if(i<n-1){const [gx,gz]=at(0,b+pitch/2);court(gx,gz,w-6,pitch-dp-2,ry,true)}}}
 if(code)M.fps.push({name:`Block ${code}`,code,x:o.cx,z:o.cz,w:o.w,d:o.d,ry,floors:0,top:2,kind:'zone',area:o.w*o.d,label:false})}
/* oriented-rectangle helpers for the planning check */
function obb(f){const c=Math.cos(f.ry||0),s=Math.sin(f.ry||0),u=[c,-s],v=[s,c],hw=f.w/2,hd=f.d/2;return{c:[f.x,f.z],u,v,hw,hd,pts:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[f.x+u[0]*hw*i+v[0]*hd*j,f.z+u[1]*hw*i+v[1]*hd*j])}}
function segPt(p,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1;let t=((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L;t=Math.max(0,Math.min(1,t));return[a[0]+dx*t,a[1]+dz*t]}
function rectGap(A,B){/* SAT overlap test, then nearest points */let over=Infinity;for(const ax of[A.u,A.v,B.u,B.v]){const pa=A.pts.map(p=>p[0]*ax[0]+p[1]*ax[1]),pb=B.pts.map(p=>p[0]*ax[0]+p[1]*ax[1]);const o=Math.min(Math.max(...pa),Math.max(...pb))-Math.max(Math.min(...pa),Math.min(...pb));if(o<=0){over=-1;break}over=Math.min(over,o)}
 if(over>0)return{gap:0,over};let best=Infinity,P=null,Q=null;const tst=(X,Y,sw)=>{for(const p of X.pts)for(let i=0;i<4;i++){const q=segPt(p,Y.pts[i],Y.pts[(i+1)%4]),dd=Math.hypot(p[0]-q[0],p[1]-q[1]);if(dd<best){best=dd;P=sw?q:p;Q=sw?p:q}}};tst(A,B,false);tst(B,A,true);
 const n=[(Q[0]-P[0])/(best||1),(Q[1]-P[1])/(best||1)],tg=[-n[1],n[0]],pa=A.pts.map(p=>p[0]*tg[0]+p[1]*tg[1]),pb=B.pts.map(p=>p[0]*tg[0]+p[1]*tg[1]);
 return{gap:best,P,Q,n,ov:Math.min(Math.max(...pa),Math.max(...pb))-Math.max(Math.min(...pa),Math.min(...pb))}}
function mainFace(f,n){const du=Math.abs(n[0]*f.ob.u[0]+n[1]*f.ob.u[1]),dv=Math.abs(n[0]*f.ob.v[0]+n[1]*f.ob.v[1]);if(du<.8&&dv<.8)return false;if(f.ax)return(f.ax==='u'?du:dv)>=.8;const L=du>=.8?f.d:f.w,O=du>=.8?f.w:f.d;return L>=O-.01}
function inOB(o,x,z){const dx=x-o.c[0],dz=z-o.c[1];return Math.abs(dx*o.u[0]+dz*o.u[1])<=o.hw+.05&&Math.abs(dx*o.v[0]+dz*o.v[1])<=o.hd+.05}
function planCheck(){const RU=rulesOf(),B=M.fps.filter(f=>f.kind==='block'&&f.unit);M.viol=[];M.vp=[];if(!B.length){M.plan=null;return}
 const cell=40,grid=new Map();B.forEach((f,i)=>{f.iss=[];f.ob=obb(f);const r=Math.hypot(f.w,f.d)/2;f.rr=r;const x0=Math.floor((f.x-r-12)/cell),x1=Math.floor((f.x+r+12)/cell),z0=Math.floor((f.z-r-12)/cell),z1=Math.floor((f.z+r+12)/cell);for(let a=x0;a<=x1;a++)for(let b=z0;b<=z1;b++){const k=a+','+b;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(i)}});
 const seen=new Set();for(const arr of grid.values())for(let x=0;x<arr.length;x++)for(let y=x+1;y<arr.length;y++){const i=Math.min(arr[x],arr[y]),j=Math.max(arr[x],arr[y]),key=i*100000+j;if(seen.has(key))continue;seen.add(key);const A=B[i],C=B[j];
  if(Math.hypot(A.x-C.x,A.z-C.z)>A.rr+C.rr+Math.max(RU.fmin,RU.k*Math.max(A.H,C.H))+2)continue;
  if(A.y0>=C.H-1.5||C.y0>=A.H-1.5)continue; /* stacked: tower on a podium */
  const r=rectGap(A.ob,C.ob),Hm=Math.max(A.H,C.H)-Math.min(A.y0||0,C.y0||0);let msg=null;
  if(r.P&&r.gap>.6){const mx=(r.P[0]+r.Q[0])/2,mz=(r.P[1]+r.Q[1])/2,k=Math.floor(mx/cell)+','+Math.floor(mz/cell);if((grid.get(k)||[]).some(q=>q!==i&&q!==j&&inOB(B[q].ob,mx,mz)&&!(B[q].y0>=Math.min(A.H,C.H)-1.5)))continue}
  if(r.gap===0){if(r.over>1.2)msg=`Overlaps a neighbouring building`}
  else if(r.gap<.6){}
  else if(r.gap<RU.gap-.05)msg=`Only ${r.gap.toFixed(1)} m to the next building (fire gap ≥ ${RU.gap} m)`;
  else if(r.ov>3&&!(A.landmark||C.landmark)&&mainFace(A,r.n)&&mainFace(C,r.n)){const req=Math.max(RU.fmin,RU.k*Hm);if(r.gap<req-.25)msg=`Facing facades ${r.gap.toFixed(1)} m apart (daylight needs ${req.toFixed(1)} m)`}
  if(msg){A.iss.push(msg);C.iss.push(msg);if(r.P)M.viol.push([r.P,r.Q,Math.min(A.H,C.H)]);M.vp.push({A,C,r,fire:/fire/.test(msg),need:/fire/.test(msg)?RU.gap:Math.max(RU.fmin,RU.k*Hm)})}}
 let ok=0,ex=0;B.forEach(f=>{const u=f.unit;f.ok=!f.iss.length;if(f.ok)ok++;if(f.landmark&&f.ok)ex++;u.ok=f.ok;u.ex=f.landmark;u.r=f.ok?(f.landmark?'✓ Landmark height · set by the local plan':'✓ Meets local rules · setbacks, spacing, daylight'):'⚠ '+f.iss[0]});
 M.plan={RU,n:B.length,ok,ex}}
/* auto-compliance: shrink buildings that sit too close, lower buildings that block daylight; then rebuild once */
function planFix(prev){if(!M.vp||!M.vp.length)return null;const RU=rulesOf(),F=JSON.parse(JSON.stringify(prev||{}));let ch=false;const fc=(f,gap)=>Math.max(1,Math.floor((gap/RU.k-(f.H-(f.y0||0)-f.floors*3.1)-.05)/3.1));
 const get=f=>{ch=true;return F[f.fid]||(F[f.fid]={sw:0,sd:0,fl:0,s:{}})};
 /* shrink only the face that looks at the neighbour, so party walls on the far side stay closed */
 const shr=(f,n,dg)=>{const du=n[0]*f.ob.u[0]+n[1]*f.ob.u[1],dv=n[0]*f.ob.v[0]+n[1]*f.ob.v[1],x=get(f);x.s=x.s||{};const add=(k,a,lim)=>{const v=Math.min(lim,Math.max(x.s[k]||0,a));x.s[k]=v;return v};let got=0;
  if(Math.abs(du)>=.8)got=add(du>0?'u+':'u-',dg,f.w*.4);else if(Math.abs(dv)>=.8)got=add(dv>0?'v+':'v-',dg,f.d*.4);else{got=Math.min(add(du>0?'u+':'u-',dg*.75,f.w*.3),add(dv>0?'v+':'v-',dg*.75,f.d*.3))}
  x.sw=(x.s['u+']||0)+(x.s['u-']||0);x.sd=(x.s['v+']||0)+(x.s['v-']||0);x.su=((x.s['u-']||0)-(x.s['u+']||0))/2;x.sv=((x.s['v-']||0)-(x.s['v+']||0))/2;return got};
 for(const v of M.vp){const {A,C,r}=v;if(!r.n)continue;const nA=r.n,nC=[-r.n[0],-r.n[1]];
  if(v.fire){const dg=RU.gap-r.gap+.35;shr(A,nA,dg/2+.2);shr(C,nC,dg/2+.2)}
  else{let gap=r.gap;if(gap<RU.fmin){const dg=RU.fmin-gap+.3;gap+=shr(A,nA,dg/2+.2)+shr(C,nC,dg/2+.2)}
   for(const [f,nn] of[[A,nA],[C,nC]])if(!f.landmark&&f.H-(f.y0||0)>gap/RU.k-.05){let cap=fc(f,gap);if(cap<Math.max(2,f.floors-3)){const dg=Math.max(0,RU.k*Math.max(2,f.floors-3)*3.1-gap)+.3;gap+=shr(f,nn,dg);cap=fc(f,gap)}if(cap>=f.floors)cap=f.floors-1;const x=get(f);x.fl=Math.max(1,x.fl?Math.min(x.fl,cap):cap)}}}
 return ch?F:null}
/* social infrastructure: designate homes buildings as schools, clinics, libraries… according to the population they serve */
function planAmenities(){const B=M.fps.filter(f=>f.kind==='block'&&f.unit);if(!B.length)return;const resi=B.filter(f=>f.use==='res'||f.use==='mixed');
 const gfa=resi.reduce((a,f)=>a+f.w*f.d*f.floors*(f.use==='mixed'?.75:1),0),homes=Math.round(gfa*.82/80),pop=Math.round(homes*2.1);M.amen={homes,pop,list:[]};
 const NEED=[['kindergarten',1600,1,250,4,'Kindergarten · 6 groups'],['school',5000,1,900,4,'Primary school · 450 pupils'],['clinic',6000,1,300,6,'Health centre · GP and dentist'],['supermarket',3500,1,500,6,'Supermarket with homes above'],
  ['community',7000,0,300,4,'Community centre'],['library',11000,0,400,5,'Public library'],['sports',9000,0,800,3,'Sports hall'],['care',9000,0,500,6,'Care home · 60 rooms'],['office',3500,0,600,8,'Office building'],['hotel',16000,0,600,8,'Hotel · 140 rooms'],['museum',30000,0,900,5,'Museum'],['hospital',60000,0,2500,9,'Hospital']];
 const placed=B.filter(f=>!f.auto&&f.cat!=='housing'&&f.cat!=='mixed');
 for(const [cat,per,min,area,mxf,nm] of NEED){const have=B.filter(f=>f.cat===cat).length,need=Math.min(6,Math.max(min,Math.floor(pop/per)))-have;
  for(let k=0;k<need;k++){let best=null,bs=-1;for(const f of B){if(!f.auto||f.desig||f.y0>0||f.w*f.d<area||f.floors>mxf)continue;let dmin=1e9;for(const q of placed)dmin=Math.min(dmin,Math.hypot(q.x-f.x,q.z-f.z)*(q.cat===cat?1:3));const sc=dmin+M.R()*8;if(sc>bs){bs=sc;best=f}}
   if(!best)break;const lu=CAT[cat][1];best.cat=cat;best.use=lu;best.desig=true;best.name=nm;placed.push(best);M.amen.list.push(cat);
   best.units.forEach(m=>{const uu=m.userData.use;if(uu&&uu.indexOf(':')>0)m.userData.use=lu+':'+uu.split(':')[1]});const u=best.unit;u.t=nm;u.k=CAT[cat][0]+' · '+LU_N[lu];u.c=LU[lu]}}}
/* rules overlay: plot lines, setback lines and the conflicts found */
function drawRules(){const Lr=M.L.rules,plot=[],setb=[],bad=[];for(const b of M.setb){const at0=XF(b.cx,b.cz,b.ry),rect=(a,c,w,d,arr,y)=>{const P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>at0(a+i*w/2,c+j*d/2));for(let i=0;i<4;i++){const p=P[i],q=P[(i+1)%4];arr.push(p[0],y,p[1],q[0],y,q[1])}};
  rect(0,0,b.W,b.D,plot,.35);rect(b.a0,b.b0,b.w,b.d,setb,.4)}
 for(const [p,q,h] of M.viol){const y=Math.min(h,12)*.5;bad.push(p[0],y,p[1],q[0],y,q[1],p[0],.4,p[1],p[0],y,p[1],q[0],.4,q[1],q[0],y,q[1])}
 {const fm=new T.MeshBasicMaterial({color:new T.Color(0xff6a3d).convertSRGBToLinear(),transparent:true,opacity:.35,depthWrite:false});for(const b of M.setb){const at0=XF(b.cx,b.cz,b.ry),sN=(b.D-b.d)/2-b.b0,sS=(b.D-b.d)/2+b.b0,sE=(b.W-b.w)/2-b.a0,sW=(b.W-b.w)/2+b.a0;
  for(const [a,c,w,d] of[[0,b.D/2-sN/2,b.W,sN],[0,-b.D/2+sS/2,b.W,sS],[b.W/2-sE/2,0,sE,b.D],[-b.W/2+sW/2,0,sW,b.D]])if(w>.3&&d>.3){const [x,z]=at0(a,c),m=new T.Mesh(G.box,fm);m.position.set(x,.3,z);m.scale.set(w,.06,d);m.rotation.y=b.ry;Lr.add(m)}}}
 if(plot.length)lines(Lr,plot,new T.LineBasicMaterial({color:0x3a3f45,transparent:true,opacity:.55}));
 if(setb.length){const l=lines(Lr,setb,new T.LineDashedMaterial({color:0xff6a3d,dashSize:1.6,gapSize:1.1}));l.computeLineDistances()}
 if(bad.length)lines(Lr,bad,new T.LineBasicMaterial({color:0xd62d20,depthTest:false,transparent:true}))}
/* analytic colourings: heights, rules, figure-ground, land use */
const ANM={};function anMat(hex,basic){const k=hex+(basic?'b':'');if(ANM[k])return ANM[k];const c=new T.Color(hex).convertSRGBToLinear();return ANM[k]=basic?new T.MeshBasicMaterial({color:c,fog:false,toneMapped:false}):new T.MeshStandardMaterial({color:c,roughness:.95,metalness:0})}
const HB=[[10,0xf4ecd0],[16,0xf2c46d],[22,0xec8f43],[30,0xd65a3a],[45,0x9e2f45],[1e9,0x4a1d4f]],hCol=h=>{for(const [m,c] of HB)if(h<=m)return c;return HB[HB.length-1][1]};
function anMats(){const m=S.mode,hide=[];M.anHidden=hide;const hb=o=>{if(o.userData.ht==null){_b.setFromObject(o);o.userData.ht=_b.isEmpty()?0:_b.max.y}return o.userData.ht};
 const paint=(L,fn)=>L.traverse(o=>{if(o.isInstancedMesh){if(o.visible){o.visible=false;hide.push(o)}return}if(o.isMesh&&o.userData.role){const c=fn(o);if(c!=null)o.material=c}});
 M.L.water.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&(o.userData.role==='water'||o.userData.role==='pool'))o.material=anMat(m==='figure'?0xd9e3e8:0xb7cdd8,m==='figure')});
 if(m==='landuse'){paint(M.L.building,o=>{const f=M.fps[o.userData.bid];if(f&&!o.userData.use)return anMat(LU[f.use]||0xe9e7e1);return o.userData.bid==null&&!/^(lawn|path|road|water)$/.test(o.userData.role)?anMat(0xe9e7e1):null});return}
 if(m==='heights'){paint(M.L.building,o=>{const f=M.fps[o.userData.bid];return anMat(hCol(f&&f.H!=null?f.H:hb(o)))});paint(M.L.context,o=>anMat(hCol(hb(o))));return}
 if(m==='rules'){paint(M.L.building,o=>{const f=M.fps[o.userData.bid];return anMat(!f||f.ok==null?0xdedbd4:!f.ok?0xe0453a:f.landmark?0xe8b24a:0x7cc49a)});paint(M.L.context,()=>anMat(0xdedbd4));return}
 if(m==='figure'){const ink=anMat(0x17191c,true),pap=anMat(0xf6f5f1,true),wat=anMat(0xd9e3e8,true);paint(M.L.building,o=>o.userData.bid!=null||!/^(lawn|path|water|timber)$/.test(o.userData.role)?ink:pap);paint(M.L.context,()=>ink);
  for(const L of[M.L.ground,M.L.water])L.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.userData.role)o.material=o.userData.role==='water'||o.userData.role==='pool'?wat:pap;else if(o.isInstancedMesh&&o.visible){o.visible=false;hide.push(o)}})}}
function legend(m){const el=q('#s3leg');if(!el||!M)return;const chip=(c,n)=>`<span><i style="background:#${c.toString(16).padStart(6,'0')}"></i>${n}</span>`;let h='';
 if(m==='landuse'){const used=new Set(M.fps.filter(f=>f.kind==='block').map(f=>f.use||'res'));if(M.fps.some(f=>f.kind==='zone'))used.add('green');h=Object.entries(LU_N).filter(([k])=>used.has(k)||!M.fps.some(f=>f.cat)).map(([k,n])=>chip(LU[k],n)).join('')}
 else if(m==='heights'){let a=0;h=HB.map(([mx,c])=>{const t=mx>1e8?`over ${a} m`:`${a}–${mx} m`;a=mx;return chip(c,t)}).join('')}
 else if(m==='rules'){const P=M.plan;h=chip(0x7cc49a,'Meets the rules')+chip(0xe8b24a,'Landmark · local-plan height')+chip(0xe0453a,'Conflict')+chip(0xff6a3d,'Setback line')+chip(0x3a3f45,'Plot line');
  if(P){const R=P.RU;h+=`<p class="mono s3rule"><b>${esc(R.n)}</b> (simplified)<br>Front setback ${R.front} m · gap between buildings ≥ ${R.gap} m · facing facades ≥ ${R.kt}, min ${R.fmin} m<br>${P.ok} of ${P.n} buildings comply (${Math.round(P.ok/P.n*100)}%)</p>`}}
 else if(m==='figure')h=chip(0x17191c,'Built')+chip(0xf6f5f1,'Open space')+chip(0xd9e3e8,'Water');
 else if(m==='levels'&&M.terr){const {mn,mx}=M.terr,st=[0,.25,.5,.75,1];h=st.map(t=>{const c=new T.Color().setHSL(.33-.28*t,.45,.32+.28*t);return chip(c.getHex(),`${(mn+(mx-mn)*t).toFixed(0)} m`)}).join('')}
 const ttl={landuse:'Land use',heights:'Building heights',rules:'Planning rules',figure:'Figure-ground',levels:'Ground levels'}[m]||'';el.innerHTML=`<p class="mono s3legt">${ttl}</p><div class="s3legc">${h}</div>`;if(!RM&&typeof gsap!=='undefined'){gsap.fromTo(el,{opacity:0,y:14,scale:.96},{opacity:1,y:0,scale:1,duration:.6,ease:'power3.out',overwrite:'auto'});if(el.querySelector('.s3legc>span,.s3rule'))gsap.fromTo(el.querySelectorAll('.s3legc>span,.s3rule'),{opacity:0,y:6},{opacity:1,y:0,duration:.45,stagger:.035,delay:.12,ease:'power2.out'})}}

function court(x,z,w,d,ry=0,strip){if(w<6||d<6)return;const R=M.R,at=XF(x,z,ry);box(M.L.ground,'lawn',x,.16,z,w,.12,d,{ry,edge:false});
 const [a1,b1]=at(0,0);box(M.L.ground,'path',a1,.24,b1,w*.9,.06,2.2,{ry,edge:false});if(!strip)box(M.L.ground,'path',a1,.24,b1,2.2,.06,d*.9,{ry,edge:false});
 const nt=Math.max(2,Math.floor(w*d/220));for(let i=0;i<nt;i++){const [tx,tz]=at((R()-.5)*(w-4),(R()-.5)*(d-4));tree(tx,tz,.75+R()*.3,null,.2)}
 if(ASSETS){const pk=strip?['bench_timber','picnic_table']:['play_swing','play_slide','picnic_table','bench_timber','shrub_flowering'];for(let i=0;i<3;i++){const [px,pz]=at((R()-.5)*(w-6),(R()-.5)*(d-6));asset(pickA(R,pk),px,.2,pz,ry+(R()<.5?0:Math.PI/2),1,0x5d8a4c)}
  for(let i=0;i<Math.floor(w*d/120);i++){const [px,pz]=at((R()-.5)*(w-2),(R()-.5)*(d-2));asset(pickA(R,['shrub_round','grass_tuft','wildflowers']),px,.2,pz,R()*6,1,0x6b9450)}}}
/* ---------- shared asset library (assets/asset_library.glb.js) ---------- */
const ASSET_URL='assets/asset_library.glb.js',AGEO={},AMAT={};let ASSETS=false,assetP=null;
function needAssets(){if(ASSETS)return Promise.resolve();return assetP||(assetP=preGLB(ASSET_URL).then(sc=>{if(!sc)return;sc.traverse(o=>{if(o.isMesh&&/^ASSET_/.test(o.name)){const n=o.name.slice(6).replace(/\.\d+$/,'');const g=o.geometry;g.computeBoundingBox();AGEO[n]=g;INSTGEO['A:'+n]=g}});if(GFX.plants)GFX.plants.LIST.forEach(n=>{INSTGEO['A:'+n]=AGEO[n]=GFX.plants.geo(n);SHARED.add(AGEO[n])});ASSETS=Object.keys(AGEO).length>0}))}
function assetMat(){const k=S.view==='real'?'real':'model';if(AMAT[k])return AMAT[k];
 const m=k==='real'?new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0}):new T.MeshStandardMaterial({color:0xf1efe9,roughness:.9});if(k!=='real')m.defines.AL_PLAIN=1;
 if(k==='real'){m.onBeforeCompile=sh=>{GFX.share(sh);sh.vertexShader=sh.vertexShader.replace('#include <color_vertex>',`vColor=vec4(1.);
#ifdef USE_COLOR
 vColor.rgb*=color.rgb;
#endif
#ifdef USE_INSTANCING_COLOR
 {float tg=step(.18,vColor.x)*step(abs(vColor.x-vColor.y),.006)*step(abs(vColor.y-vColor.z),.006);vColor.rgb=mix(vColor.rgb,instanceColor.rgb*(.5+.62*vColor.x),tg);}
#endif`)};m.customProgramCacheKey=()=>'alasset'}
 m.userData.role='asset';return AMAT[k]=m}
/* place one asset instance: name, position, rotation about Y, uniform scale, tint colour (hex) */
function asset(name,x,y,z,ry=0,s=1,col=0xd8d4cc,parent){if(/^lamp_|^bollard/.test(name)&&M){(M.lamps=M.lamps||[]).push([x,y,z,(name==='lamp_bollard'||name==='bollard'?2.2:name==='lamp_park'?4.2:6.5)*s])}if(PPL&&PMAP[name]){const v=pplPick(name,x,z);if(v){inst(parent||M.L.land,'P:'+v,x,y,z,s,s,s,ry,0xffffff);return true}}if(!AGEO[name])return false;inst(parent||M.L.land,'A:'+name,x,y,z,s,s,s,ry,col);return true}
const pickA=(R,a)=>a[(R()*a.length)|0];
/* ---------- people library (assets/people_lo.glb.js + people_hi.glb.js): 16 MPFB characters (12 adults, 4 children) in walk / stand / phone / sit poses,
   baked into one shared texture atlas. The light version is used everywhere; the detailed one is swapped in for the walk view. Old asset names map onto variants. */
const PPL_LO='assets/people_lo.glb.js',PPL_HI='assets/people_hi.glb.js',PGEO={},PHI={},PMAT={};let PPL=false,pplP=null,pplHiP=null,PTEX=null;
const PSETS={m:['m1','m2','m3','m4','m5','m6'],f:['f1','f2','f3','f4','f5','f6'],k:['b1','b2','g1','g2']};
const PMAP={man_walk:['m','walk','walk2'],man_walk_2:['m','walk2','walk'],man_walk_backpack:['m','walk','walk2'],man_stand:['m','stand'],man_stand_2:['m','stand','phone'],man_phone:['m','phone'],man_sit:['m','sit'],
 woman_walk:['f','walk','walk2'],woman_walk_2:['f','walk2','walk'],woman_walk_bag:['f','walk','walk2'],woman_stand:['f','stand'],woman_stand_2:['f','stand','phone'],woman_phone:['f','phone'],woman_sit:['f','sit'],
 child_walk:['k','walk'],child_stand:['k','stand']};
function needPeople(){if(PPL)return Promise.resolve();return pplP||(pplP=preGLB(PPL_LO).then(sc=>{if(!sc)return;sc.traverse(o=>{if(o.isMesh&&/^PPL_/.test(o.name)){const n=o.name.slice(4).replace(/\.\d+$/,'').replace(/_lo$/,'');o.geometry.computeBoundingBox();PGEO[n]=o.geometry;INSTGEO['P:'+n]=o.geometry;if(!PTEX&&o.material&&o.material.map)PTEX=o.material.map}});
 if(PTEX){PTEX.encoding=T.sRGBEncoding;PTEX.anisotropy=4;PTEX.needsUpdate=true}PPL=Object.keys(PGEO).length>0}))}
function needPeopleHi(){return pplHiP||(pplHiP=preGLB(PPL_HI).then(sc=>{if(!sc)return;sc.traverse(o=>{if(o.isMesh&&/^PPL_/.test(o.name)){const n=o.name.slice(4).replace(/\.\d+$/,'').replace(/_hi$/,'');PHI[n]=o.geometry}})}))}
function pplMat(){const k=S.view==='real'?'real':'model';if(PMAT[k])return PMAT[k];
 const m=k==='real'?new T.MeshStandardMaterial({map:PTEX,roughness:.82,metalness:0}):new T.MeshStandardMaterial({color:0xf1efe9,roughness:.9});
 m.userData.role='asset';return PMAT[k]=m}
/* which variant: a stable hash of the position, so a project always shows the same people and the random layout stream is untouched */
function pplPick(name,x,z){const d=PMAP[name];if(!d)return null;const h=Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5453)%1,h2=Math.abs(Math.sin(x*39.346+z*11.135)*24634.634)%1;
 const set=PSETS[d[0]],c=set[(h*set.length)|0],pose=d[1+((h2*(d.length-1))|0)];return PGEO[c+'_'+pose]?c+'_'+pose:PGEO[c+'_'+d[1]]?c+'_'+d[1]:null}
/* walk view: swap in the detailed people, swap back after */
function pplLOD(hi){const go=()=>{if(!scene)return;scene.traverse(o=>{if(!o.isInstancedMesh)return;const r=(o.userData&&o.userData.role)||'';if(!/^P:/.test(r))return;const n=r.slice(2),g=hi?PHI[n]:PGEO[n];if(g&&o.geometry!==g)o.geometry=g})};
 if(hi&&PPL)needPeopleHi().then(go);else go()}

const TREES={broad:['tree_lime','tree_oak','tree_plane','tree_maple','tree_lime','tree_street_young'],south:['tree_stonepine','tree_plane','tree_cypress','tree_palm','tree_stonepine','tree_cypress'],conifer:['tree_pine','tree_spruce','tree_pine']};
const PEOPLE=['man_walk','man_walk_backpack','woman_walk','woman_walk_bag','man_stand','woman_stand','man_phone','woman_phone','child_walk','child_stand','man_walk_2','woman_walk_2','woman_stand_2','man_stand_2','man_walk','woman_walk'];
const CARS=['car_hatchback','car_sedan','car_estate','car_suv','car_compact_ev','car_hatchback','car_sedan','car_suv','van','car_taxi'];
/* ---------- GLB models from Blender (naming rules: docs/SITE_PLAN.md §5) ---------- */
const GLB={},GLBREQ={},GLBN={};let gltfL=null;
/* The mesh decoder comes as a script, so it also works where the page around this one takes over fetch(); without workers it decodes in the page. */
function dracoLoader(){const dl=new T.DRACOLoader();let url='',local=null;
 const route=(w,d)=>{const c=w._callbacks[d.id];if(c)d.type==='decode'?c.resolve(d):c.reject(d)};
 dl._initDecoder=()=>dl.decoderPending||(dl.decoderPending=loadLib('libs/draco/draco.js').then(()=>new Promise((ok,no)=>{const D=window.AL_DRACO;if(!D)return no(new Error('mesh decoder missing'));const s=atob(D.wasm),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);dl.decoderConfig.wasmBinary=u.buffer;D.wasm='';
  let done=false;const end=works=>{if(done)return;done=true;if(!works)local=D;ok()};
  try{url=URL.createObjectURL(new Blob(['const AL_R=('+D.run.toString()+')(self);self.onmessage=e=>e.data==="ping"?self.postMessage("pong"):AL_R(e.data);'],{type:'text/javascript'}));const w=new Worker(url);w.onmessage=()=>{w.terminate();end(true)};w.onerror=e=>{e.preventDefault&&e.preventDefault();end(false)};w.postMessage('ping');setTimeout(()=>end(false),2500)}catch(e){end(false)}})));
 dl._getWorker=(id,cost)=>dl._initDecoder().then(()=>{const P=dl.workerPool;if(P.length<(local?1:dl.workerLimit)){let w;if(local){w={terminate(){}};const run=local.run({postMessage:d=>route(w,d),location,Float32Array,Int8Array,Uint8Array,Int16Array,Uint16Array,Int32Array,Uint32Array});w.postMessage=d=>setTimeout(()=>run(d),0)}else{w=new Worker(url);w.onmessage=e=>route(w,e.data)}w._callbacks={};w._taskCosts={};w._taskLoad=0;w.postMessage({type:'init',decoderConfig:dl.decoderConfig});P.push(w)}else P.sort((a,b)=>b._taskLoad-a._taskLoad);const w=P[P.length-1];w._taskCosts[id]=cost;w._taskLoad+=cost;return w});
 return dl}
function glbLoader(){if(gltfL)return gltfL;if(!T.GLTFLoader)return null;gltfL=new T.GLTFLoader();if(T.DRACOLoader)gltfL.setDRACOLoader(dracoLoader());return gltfL}
const LIBS='https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/';let libP=null;
function loadLib(src){return new Promise(ok=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=ok;document.head.appendChild(e)})}
function needLoaders(){if(T.GLTFLoader&&T.DRACOLoader)return Promise.resolve();return libP||(libP=loadLib((window.GLB_LIBS||LIBS)+'GLTFLoader.js').then(()=>loadLib((window.GLB_LIBS||LIBS)+'DRACOLoader.js')))}
function preGLB(url){if(GLB[url])return Promise.resolve(GLB[url]);return needLoaders().then(()=>preGLB1(url))}
function preGLB1(url){if(GLB[url])return Promise.resolve(GLB[url]);const L=glbLoader();if(!L){console.warn('GLTFLoader missing');return Promise.resolve(null)}
 if(/\.js$/.test(url))return GLBREQ[url]||(GLBREQ[url]=loadLib(url).then(()=>new Promise(ok=>{const b=(window.GLBDATA||{})[url];if(!b){console.warn('GLB data missing',url);return ok(null)}
  const bin=atob(b),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  L.parse(u8.buffer,'',g=>{g.scene.userData.anims=g.animations||[];GLB[url]=g.scene;ok(g.scene)},e=>{console.warn('GLB parse failed',url,e);ok(null)})})));
 return GLBREQ[url]||(GLBREQ[url]=new Promise(ok=>L.load(url,g=>{g.scene.userData.anims=g.animations||[];GLB[url]=g.scene;ok(g.scene)},e=>{if(e&&e.total)glbProgress(e.loaded/e.total)},e=>{console.warn('GLB failed',url,e);ok(null)})))}
function glbProgress(f){const h=q('#s3hud');if(h)h.dataset.load=Math.round(f*100)+'%'}
const ROLE_OF={glass:'glass',glazing:'glass',timber:'timber',wood:'timber',larch:'timber',brick:'brick',concrete:'concrete',stone:'stone',steel:'steel',metal:'steel',roof:'roof',slab:'slab',glulam:'timber',clt:'timber',terracotta:'brick',plaster:'concrete',lawn:'lawn',grass:'lawn',path:'path',paving:'stone'};
function roleOf(n){n=(n||'').replace(/^M_/,'').toLowerCase();for(const k in ROLE_OF)if(n.startsWith(k))return ROLE_OF[k];return 'concrete'}
function useGLB(url,o={}){const src=GLB[url];if(!src){console.warn('GLB not loaded',url);return null}
 const g=src.clone(true);g.position.set(o.x||0,o.y||0,o.z||0);g.rotation.y=o.ry||0;M.L.building.add(g);g.updateMatrixWorld(true);
 const v=new T.Vector3(),bb=new T.Box3(),inv=new T.Matrix4();
 g.traverse(n=>{const nm=n.name||'',ud=n.userData||{};
  if(nm.startsWith('BLD_'))ud.unit={t:ud.title||nm.slice(4).replace(/_/g,' '),s:ud.subtitle||''};
  if(n.isMesh){n.castShadow=n.receiveShadow=true;const mn=n.material&&n.material.name;
   if(nm.startsWith('WTR_')){ud.role='water';n.material=mat('water');n.receiveShadow=false}
   else if(nm.startsWith('POOL_')){ud.role='pool';n.material=mat('pool');n.receiveShadow=false}
   else{ud.role=nm.startsWith('GLZ_')?'glass':roleOf(mn);const m=n.material;if(m){if(ud.role==='glass'){m.transparent=true;m.opacity=Math.min(m.opacity,.5);m.depthWrite=false;n.castShadow=false}}ud.glbMat=m}
   if(nm.startsWith('SKIN_')||nm.startsWith('GLZ_'))M.skins.push(n);
   if(nm.startsWith('FURN_')||nm.startsWith('RM_')){n.visible=false;M.interiors.push(n)}}
 });
 // floors
 const flrs=[];g.traverse(n=>{if((n.name||'').startsWith('FLR_'))flrs.push(n)});
 flrs.forEach((fg,i)=>{const ud=fg.userData,lv=ud.level??i,ffl=ud.ffl??0,bname=((fg.name.match(/^FLR_(.+)_[^_]+$/)||[])[1]||'Floor').replace(/_/g,' ');
  ud.level=lv;ud.y0=fg.position.y;M.floors.push(fg);bb.setFromObject(fg);inv.copy(fg.matrixWorld).invert();const area=ud.area||Math.round((bb.max.x-bb.min.x)*(bb.max.z-bb.min.z));
  ud.info={t:`${ud.title||bname} · Level ${lv}`,s:`FFL +${(+ffl).toFixed(2)} m · ${fmt(area)} m² GIA`};
  const rooms=[];fg.traverse(r=>{if(!(r.name||'').startsWith('RM_'))return;const b2=new T.Box3().setFromObject(r);b2.getCenter(v);v.y=b2.min.y+1.4;const rd=r.userData,nm=rd.title||r.name.slice(3).replace(/_/g,' ').replace(/ \d+$/,'');
   const ar=rd.area||Math.round((b2.max.x-b2.min.x)*(b2.max.z-b2.min.z));rd.info={t:nm,s:`${fmt(ar)} m² · ${rd.use||'room'}`};rooms.push({nm,use:rd.use||'room',ar,local:v.clone().applyMatrix4(inv)})});
  ud.fl={name:ud.title||bname,lv,y:+ffl,area,rooms,fg};M.floorList.push(fg);
  const c=new T.Vector3(bb.max.x+7,(+ffl)+.5,bb.max.z+7).applyMatrix4(inv);M.flabs.push({fg,local:c,o:{name:ud.title||bname},f:i,rooms,y:+ffl,area,lv})});
 // footprints for the plan view and schedule
 const blds=[];g.traverse(n=>{if((n.name||'').startsWith('BLD_'))blds.push(n)});(blds.length?blds:[g]).forEach(b=>{const fl=b.children.filter(c=>(c.name||'').startsWith('FLR_'));bb.makeEmpty();(fl.length?fl:[b]).forEach(c=>bb.expandByObject(c));const nf=fl.filter(c=>!/roof/i.test(c.userData.title||'')).length;
  M.fps.push({name:b.userData.unit?b.userData.unit.t:'Building',x:(bb.min.x+bb.max.x)/2,z:(bb.min.z+bb.max.z)/2,w:bb.max.x-bb.min.x,d:bb.max.z-bb.min.z,ry:0,floors:nf||1,top:bb.max.y,kind:'vol',label:true,y0:Math.max(0,bb.min.y)})});
 return g}
/* ---------- project registry and lazy loading ---------- */
const K={rrShape,rrPath,useGLB,asset,lampAt,AGEO,bldg,ublock,court,CITY,XF,pickA,G,ZQ,boat,box,cars,context,crane,curve,ground,inst,lamps,mass,mesh,people,ribbon,site,tree,volume,bikes,GEN,T,lines,rowhouses,streets,P_,pitch,play,road,sawtooth,WL,benches,meadow,prism,canal,house,mat,pool,kiln,pond,garage,grid,ru,tracks,train,bridge,containers,carpark,troad,perim,S,free,terrain,rr,animals,boardwalk,hAt,sea,reg};Object.defineProperty(K,'M',{get:()=>M});
K.live=()=>({M});
const PEND={};
/* a strict viewer may refuse WebAssembly, which unpacks the people and cars: then the building opens without waiting for them */
const WASM=(()=>{try{new WebAssembly.Module(Uint8Array.of(0,97,115,109,1,0,0,0));return true}catch(e){return false}})();
function need(slug){return WASM?Promise.all([needAssets(),needPeople(),need1(slug)]):need1(slug)}
function need1(slug){const p=BY[slug];if(!p)return Promise.resolve();if(GENS[slug])return Promise.all((WASM?GLBN[slug]||[]:[]).map(preGLB));
 if(PEND[slug])return PEND[slug];
 return PEND[slug]=new Promise(ok=>{const s=document.createElement('script');s.src='js/projects/'+p.d+'/'+slug+'.js';s.async=true;
  s.onload=()=>Promise.all((WASM?GLBN[slug]||[]:[]).map(preGLB)).then(()=>ok());s.onerror=()=>{console.warn('project file missing, using generic model:',slug);ok()};document.head.appendChild(s)})}
function register(slug,factory,opt){if(opt&&opt.glb)GLBN[slug]=[].concat(opt.glb);try{GENS[slug]=factory(K)}catch(e){console.error('register failed',slug,e)}}
function load(slug,first){S.want=slug;return need(slug).then(()=>{if(S.want===slug){S.want=null;load0(slug,first)}})}
function open(slug,ev){if(!BY[slug])return;const e=ev&&{clientX:ev.clientX,clientY:ev.clientY};S.want=slug;const G=!RM&&window.AL_GROW?AL_GROW(slug,ev):null;return Promise.all([need(slug),G&&G.shown]).then(()=>{if(S.want!==slug||(G&&G.off)){G&&G.out();return}open0(slug,e,G)}).finally(()=>{S.want=null})}
function prefetch(slugs){slugs.forEach(s=>need(s))}
GFX.host={S,get M(){return M},get R3(){return R3},get scene(){return scene},get pcam(){return pcam},get cp(){return cp},get sun(){return sun},get sunN(){return sunN},cam:active,isReal,draw,setSun,setMode,resize,fit,applyMats,syncAuto,shDirty,reflect:renderReflection,
 floors(x){S.ex=x;M.floors.forEach(f=>f.position.y=(f.userData.y0||0)+f.userData.level*x*M.gap);const ex=x>.02;M.interiors.forEach(g=>g.visible=ex);M.skins.forEach(o=>o.visible=!ex);lids(ex);shDirty()},volNow(ex){if(!isReal())return;if(S.volM!==M||!GFX.Vol.on){volStart();volTick(1e9)}},fog(){},reflSize(w,h){const k=Math.min(1,1600/w);S.refRT.setSize(Math.round(w*k),Math.round(h*k))}};
window.Studio={get on(){return S.on},open,close,shot,sketch,drawing,drawings,DSHEETS,register,prep:need,prepare,warm,prefetch,dbg(){if(!M)return null;const h={};M.fps.filter(f=>f.iss).forEach(f=>f.iss.forEach(m=>{const k=m.replace(/[0-9.]+ m/g,"#");h[k]=(h[k]||0)+1}));return{plan:M.plan&&{n:M.plan.n,ok:M.plan.ok},h,amen:M.amen,ex:M.fps.filter(f=>f.iss&&f.iss.some(m=>/Facing|Overlap|fire/.test(m))).slice(0,12).map(f=>f.name+" "+f.w.toFixed(0)+"x"+f.d.toFixed(0)+" H"+f.H.toFixed(0)+" | "+f.iss[0]+" @"+f.x.toFixed(0)+","+f.z.toFixed(0))}},get ready(){return !!(S.p&&GENS[S.p.s])}};
})();
