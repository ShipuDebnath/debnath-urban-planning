/* Debnath Studio · Canal Ring Plan (canal-ring-plan) · project model, redesigned from scratch.
   A 660 m stretch of Amsterdam's outer canal ring: three canals, rows of narrow canal houses with deep rear gardens,
   half of the quays returned to people (trees, benches, steps to the water), bridge squares, a zero-emission delivery
   hub and an edge parking hub that replaces 2,800 kerbside spaces. */
Studio.register('canal-ring-plan',function(K){'use strict';
const {ground,box,road,canal,bridge,bldg,tree,people,cars,bikes,lampAt,boat,garage,asset,ZQ,context,pickA,AGEO}=K;
let M;
const CZ=[-96,0,96],CW=24,Q=9,HD=13,BX=[-330,-220,-105,10,125,240,330];
const gen=(p,R)=>{ground();
 /* canals, quays and bridges */
 CZ.forEach((zc,ci)=>{canal(0,zc,700,CW);
  for(const s of[-1,1]){const qz=zc+s*(CW/2+Q/2),free=(ci+(s>0?1:0))%2===0;
   box(M.L.ground,'stone',0,.14,qz,700,.12,Q,{edge:false});
   if(free){/* car-free quay: elms, benches, steps down to the water */
    for(let x=-325;x<330;x+=9)if(!BX.some(b=>Math.abs(b-x)<8))tree(x,qz-s*2.2,.95,'tree_lime',.2);
    if(AGEO.bench_timber)for(let x=-300;x<330;x+=27)asset('bench_timber',x,.2,qz+s*1.6,s>0?Math.PI:0);
    for(let x=-280;x<300;x+=115){for(let k=0;k<4;k++)box(M.L.ground,'stone',x,.1-k*.28,zc+s*(CW/2-.6-k*.7),10,.28,.7,{edge:false})}
    people(36,0,qz,640,Q-2,{y:.2});ZQ('Car-free quay',-160,qz,300,Q,'trees, seats, steps to the water',1)}
   else{road(0,qz+s*1.2,700,4.2,{street:true});cars(5,-320,320,qz+s*1.2,0,{lane:.1,kinds:['van','truck_delivery','car_compact_ev']});bikes(14,-300+ci*60,qz-s*3,40)}
   for(let x=-320;x<330;x+=36)lampAt(x,.2,qz-s*(Q/2-.6),s>0?Math.PI/2:-Math.PI/2,'lamp_park')}
  BX.slice(1,-1).forEach((bx,bi)=>{bridge(bx,zc-CW/2-1,bx,zc+CW/2+1,10,1.1,{name:bi===2&&ci===1?'Bridge square · Leidsegracht':'',span:12});
   const sq=zc+(bi%2?1:-1)*(CW/2+Q/2);box(M.L.ground,'stone',bx,.16,sq,22,.1,Q,{edge:false});if(AGEO.cafe_set)for(let k=0;k<4;k++)asset('cafe_set',bx-8+k*5,.2,sq,0,1,pickA(R,[0x2f4a3a,0x8a3a2a,0xd8cfbf]));people(12,bx,sq,20,Q-2)});
  for(let i=0;i<10;i++){const x=-310+i*66+R()*20;boat(x,zc+(i%2?1:-1)*(CW/2-3.2),Math.PI/2,i%3?18:7.5)}
  boat(-40+ci*90,zc,Math.PI/2,12)});
 ZQ('Bridge squares · 12 in the plan',BX[3],0,24,40,null,3);
 /* canal houses: narrow, attached, gable to the water; rear gardens in the block interior */
 const SPECIAL=[[1,1,'Canal house museum',3],[2,2,'Hotel Herengracht',3],[3,1,'Public library · OBA branch',2],[4,2,'Office · design studio',2],[0,3,'Health centre · GP and pharmacy',2],[5,0,'Kindergarten · canal-house nursery',3],[1,4,'Montessori primary school',4],[3,5,'Supermarket · small format',2]];
 const row=(zf,face,bi,row_)=>{const a=BX[bi]+6,b=BX[bi+1]-6;let x=a,k=0;while(x<b-5){const sp=SPECIAL.find(q=>q[0]===bi&&q[1]===row_&&k===2),hw=sp?Math.min(b-x,7.5*sp[3]):Math.min(b-x,6+R()*3.5);
   bldg({x:x+hw/2,z:zf+face*HD/2,w:hw-.1,d:HD,ry:0,ax:'v',fl:sp?5:4+((R()*2)|0),fh:3.2,mat:'brick',col:pickA(R,[0x5a3a2e,0x7a3b2a,0x3e3a36,0x8e4a32,0x6b4a3d]),win:'tall',balc:'french',roof:sp&&hw>12?'flat':'gable_x',shop:!sp&&R()<.3,front:-face,name:sp?sp[2]:'Canal house',label:!!sp});x+=hw;k++}};
 let rr=0;for(const zc of CZ)for(const s of[-1,1]){const zf=zc+s*(CW/2+Q);for(let bi=0;bi<BX.length-1;bi++)row(zf,s,bi,rr);rr++}
 /* rear gardens between back-to-back rows */
 for(let i=0;i<CZ.length-1;i++){const z0=CZ[i]+CW/2+Q+HD,z1=CZ[i+1]-CW/2-Q-HD;for(let bi=0;bi<BX.length-1;bi++){const cx=(BX[bi]+BX[bi+1])/2,w=BX[bi+1]-BX[bi]-12;
  box(M.L.ground,'lawn',cx,.15,(z0+z1)/2,w,.1,z1-z0-1,{edge:false});for(let k=0;k<7;k++)tree(cx+(R()-.5)*w,(z0+z1)/2+(R()-.5)*(z1-z0-6),.8,null,.2)}
  ZQ('Rear gardens · block interior',(BX[2]+BX[3])/2,(z0+z1)/2,BX[3]-BX[2]-12,z1-z0)}
 /* cross streets at the bridges */
 for(const bx of BX.slice(1,-1))for(let i=0;i<CZ.length-1;i++){const z0=CZ[i]+CW/2+Q,z1=CZ[i+1]-CW/2-Q;box(M.L.ground,'stone',bx,.14,(z0+z1)/2,10,.12,z1-z0,{edge:false})}
 /* delivery hub and edge parking hub */
 bldg({x:372,z:-30,w:30,d:18,fl:1,fh:5,cat:'depot',mat:'zinc',win:'strip',balc:'none',roof:'pv',name:'Zero-emission delivery hub',label:true});
 if(AGEO.van)for(let k=0;k<4;k++)asset('car_compact_ev',360+k*6,.1,-44,0,1,0x2f5f8d);bikes(10,372,-14,26);
 garage(380,40,44,26,5,'Edge parking hub · 900 spaces');road(0,-150,900,10,{walk:true});cars(20,-440,440,-150,0,{lane:2.4});
 ZQ('Deliveries 06:00–10:00 only',372,-30,40,30);
 context(400,640,40,10,20);M.R1=300;M.cy=4};
return function(p,R){M=K.M;gen(p,R);};
});
