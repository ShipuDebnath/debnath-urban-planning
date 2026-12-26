/* Debnath Studio · Greenway Villages (greenway-villages) · project model, redesigned from scratch.
   Farmland on the edge of a Skåne market town: three compact villages of about 200 homes, each around shared
   courtyards and a small square, strung along one greenway with a stream, swales and ponds. Cars park at the
   village edges; lanes are for children, bikes and deliveries. A school and community house sit in the middle village. */
Studio.register('greenway-villages',function(K){'use strict';
const {ground,box,road,ublock,bldg,tree,people,cars,bikes,lampAt,pond,meadow,asset,ZQ,context,pickA,AGEO,ribbon,curve}=K;
let M;
const gen=(p,R)=>{ground();M.tc=[0x4c7a3e,0x5a8546,0x3f6a35,0x66894a];
 /* farmland with the existing hedge network */
 for(let i=0;i<14;i++){const x=-520+i*80,col=pickA(R,[0xc9b86a,0xa8b06a,0x8fa25a,0xd2c27c,0x9aa866]);for(const z of[-255,255])box(M.L.ground,'field',x,.08,z,76,.06,150,{edge:false,use:String(col)})}
 for(let x=-560;x<=560;x+=80)for(const z of[-255,255])box(M.L.land,'hedge',x,.7,z,1.6,1.4,148,{edge:false});
 for(const z of[-178,178])box(M.L.land,'hedge',0,.7,z,1120,1.4,1.6,{edge:false});
 /* the greenway: meadow, a meandering stream, swales and ponds */
 box(M.L.ground,'lawn',0,.1,0,1120,.1,64,{edge:false,use:'green'});meadow(0,0,1100,56,420);
 for(let x=-540;x<540;x+=6){const z=Math.sin(x/70)*9;box(M.L.water,'water',x,.16,z,6.4,.06,3.2,{edge:false,ry:Math.atan(Math.cos(x/70)*9/70)})}
 [[-330,-12,22,9],[-110,14,16,8],[110,-10,20,10],[330,12,18,8]].forEach(([x,z,a,b])=>pond(x,z,a,b,.17));
 box(M.L.ground,'path',0,.2,22,1120,.08,3.2,{edge:false});for(let x=-540;x<540;x+=40)lampAt(x,0,24,0,'lamp_park');
 for(let k=0;k<120;k++)tree(-540+R()*1080,(R()<.5?-1:1)*(18+R()*12),.9,pickA(R,['tree_willow','tree_oak','tree_birch']),.15);people(60,0,22,1080,3);
 ZQ('Greenway · 2.1 km',0,0,1100,64,'stream, swales, meadows',1);
 /* three villages, alternating sides of the greenway */
 const V=[[-330,-1,'Västra byn'],[0,1,'Mittbyn'],[330,-1,'Östra byn']];
 V.forEach(([vx,side,name],vi)=>{const z0=side*40,zc=z0+side*55;
  /* village loop road and lanes */
  road(vx,z0+side*2,150,6,{street:true});road(vx,zc+side*57,150,6,{street:true});for(const x of[vx-76,vx+76])road(x,zc,6,116,{street:true});
  box(M.L.ground,'path',vx,.13,zc,4.5,.08,110,{edge:false});box(M.L.ground,'path',vx,.13,zc,146,.08,4.5,{edge:false});
  /* four courtyard groups around the village square */
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b],k)=>{const cx=vx+a*38,cz=zc+b*28;
   if(vi===1&&k===(side>0?0:2)){/* school and community house */
    bldg({x:cx,z:cz-b*6,w:58,d:14,fl:2,cat:'school',mat:'timber',win:'tall',balc:'none',roof:'green',name:'Byskolan · primary school, 300 pupils',label:true});
    box(M.L.ground,'lawn',cx,.15,cz+b*12,60,.1,14,{edge:false,use:'green'});if(AGEO.play_swing){asset('play_swing',cx-10,.2,cz+b*12);asset('play_slide',cx+10,.2,cz+b*12)}people(24,cx,cz+b*12,50,10);return}
   if(vi===1&&k===(side>0?1:3)){bldg({x:cx,z:cz,w:30,d:14,fl:2,cat:'community',mat:'timber',win:'tall',balc:'none',roof:'gable',name:'Community house · café and hall',label:true});
    box(M.L.ground,'lawn',cx,.15,cz+b*16,64,.1,12,{edge:false,use:'green'});return}
   const t=k%3===0?'rows':'perimeter';ublock({cx,cz,w:60,d:44,type:t,code:'V'+(vi+1)+'ABCD'[k],fl:[2,3],depth:10,use:'res',mat:pickA(R,['timber','render','brick']),roof:pickA(R,['gable','gable','green']),front:2})});
  box(M.L.ground,'stone',vx,.16,zc,16,.1,16,{edge:false});tree(vx,zc,1.2,'tree_oak',.2);if(AGEO.bench_timber)for(let r=0;r<4;r++)asset('bench_timber',vx+Math.cos(r*1.57)*6,.2,zc+Math.sin(r*1.57)*6,r*1.57);people(14,vx,zc,14,14);
  ZQ(name+' · village square',vx,zc,16,16,'about 200 homes');
  /* parking at the village edge */
  const pz=zc+side*70;box(M.L.ground,'road',vx,.1,pz,90,.12,18,{edge:false,plain:true});cars(22,vx-42,vx+42,pz,0,{lane:4});bikes(12,vx+52,pz,14);ZQ('Village car park · 0.8 per home',vx,pz,90,18)});
 /* the market town road */
 road(0,-345,1200,9,{walk:true});cars(16,-580,580,-345,0,{lane:2.2});
 context(560,820,36,6,14);M.R1=380;M.cy=3};
return function(p,R){M=K.M;gen(p,R);};
});
