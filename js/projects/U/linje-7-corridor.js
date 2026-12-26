/* Debnath Studio · Linje 7 Corridor (linje-7-corridor) · project model, redesigned from scratch.
   900 m of a 14 km light-rail corridor in Aarhus. One 32 m street section everywhere: grass-track tram in the middle,
   one traffic lane each way, tree rows, cycle tracks and pavements. Two stops, each designed as a square, with new
   homes and shops on the former car parks within 400 m; a big-box store kept and wrapped; park-and-ride at the edge. */
Studio.register('linje-7-corridor',function(K){'use strict';
const {ground,box,road,streets,ublock,bldg,tree,people,cars,bikes,lampAt,tracks,train,garage,asset,ZQ,context,pickA,AGEO}=K;
let M;
const CYC='civic:0xa8483a',L=940;
const gen=(p,R)=>{ground();
 /* the 32 m street section */
 box(M.L.ground,'lawn',0,.12,0,L,.1,8,{edge:false});tracks(0,2,L,.05);train(-300,-2.25,6,0xf0f0ec);train(150,2.25,6,0xf0f0ec);
 for(const s of[-1,1]){road(0,s*6.75,L,3.5,{street:true});box(M.L.ground,'lawn',0,.14,s*9.6,L,.1,2.4,{edge:false});
  box(M.L.ground,'path',0,.16,s*12,L,.1,2.4,{edge:false,use:CYC});box(M.L.ground,'site',0,.13,s*14.6,L,.1,2.8,{edge:false});
  for(let x=-L/2+6;x<L/2;x+=10)tree(x,s*9.6,.9,'tree_lime',.2);for(let x=-L/2+11;x<L/2;x+=30)lampAt(x,.2,s*9.6,s>0?Math.PI/2:-Math.PI/2,'lamp_street')}
 cars(14,-L/2,L/2,-6.75,0,{lane:.1});cars(14,-L/2,L/2,6.75,0,{lane:.1});people(60,0,14.6,L-40,2.4);people(30,0,-14.6,L-40,2.4);
 ZQ('One street section · 32 m',-380,0,40,32,'tram, lanes, trees, cycle tracks, pavements');
 /* two stops, each a square */
 const STOP=[-200,230];
 for(const sx of STOP){for(const s of[-1,1]){box(M.L.building,'concrete',sx,.35,s*4.3,60,.7,1.4,{edge:false});if(AGEO.bus_shelter){asset('bus_shelter',sx-10,.7,s*4.3,s>0?0:Math.PI);asset('bus_shelter',sx+10,.7,s*4.3,s>0?0:Math.PI)}}
  for(const s of[-1,1]){const zq=s*42;box(M.L.ground,'stone',sx,.14,zq,60,.1,50,{edge:false});for(let k=0;k<7;k++)tree(sx-26+k*8.6,zq+s*18,.95,'tree_plane',.2);
   if(AGEO.cafe_set)for(let k=0;k<5;k++)asset(k%2?'cafe_set':'kiosk',sx-24+k*12,.2,zq-s*4,0,1,pickA(R,[0x2f4a3a,0xe9e2d4,0x8a3a2a]));bikes(24,sx,zq-s*12,50);people(50,sx,zq,64,30)}
  ZQ('Stop square',sx,42,60,50,'trees, seats, shops, 300 bike spaces')}
 /* blocks within 400 m of the stops: taller near the stop, lower beyond */
 const XS=[-470,-382,-296,-236,-164,-90,-20,52,124,194,266,340,410,470],ZN=[70,140,208],ZSo=[-70,-140,-208];
 streets(XS,ZN,-470,470,16,208,6.4,{park:true});streets(XS,ZSo,-470,470,-208,-16,6.4,{park:true});
 const blocks=(zs,sgn,lab)=>{for(let i=0;i<XS.length-1;i++)for(let j=-1;j<zs.length-1;j++){const a=XS[i],b=XS[i+1],c=j<0?sgn*16:zs[j],d=zs[j+1],cx=(a+b)/2,cz=j<0?sgn*(20+Math.abs(d)-7.5)/2:(c+d)/2,w=b-a-15,dd=j<0?Math.abs(d)-16-11.5:Math.abs(d-c)-15,code=lab+(i+1)+'ABC'[j+1];
  if(w<20||dd<20)continue;const near=Math.min(...STOP.map(x=>Math.hypot(cx-x,cz)));
  if(STOP.some(x=>Math.abs(cx-x)<40)&&j<0)continue;
  if(i===6&&sgn>0&&j===0){/* the big-box store, kept and wrapped with homes */bldg({x:cx,z:cz-dd/4,w:w,d:dd/2,fl:1,fh:6,cat:'supermarket',mat:'zinc',win:'strip',balc:'none',roof:'pv',name:'Supermarket · big box kept',label:true});
   ublock({cx,cz:cz+dd/4+2,w,d:dd/2-4,type:'slabs',n:1,code,fl:[4,5],use:'res'});continue}
  if(i===2&&sgn<0&&j===0){bldg({x:cx,z:cz,w:w*.8,d:dd*.5,fl:3,cat:'school',mat:'brick',win:'tall',balc:'none',roof:'green',name:'Skejby skole · 600 pupils',label:true});box(M.L.ground,'lawn',cx,.15,cz+dd*.36,w*.9,.1,dd*.2,{edge:false,use:'green'});continue}
  if(i===10&&sgn<0&&j===1){box(M.L.ground,'lawn',cx,.15,cz,w,.1,dd,{edge:false,use:'green'});ZQ('Pocket park',cx,cz,w,dd);for(let k=0;k<14;k++)tree(cx+(R()-.5)*w,cz+(R()-.5)*dd,.9);continue}
  const t=near<140?pickA(R,['perimeter','mixed','perimeter']):near<300?pickA(R,['perimeter','open','slabs']):pickA(R,['rows','slabs','open']);
  ublock({cx,cz,w,d:dd,type:t,n:2,code,fl:near<140?[5,7]:near<300?[4,5]:[2,4],use:'res',shops:j<0?[sgn>0?'s':'n']:[],mat:pickA(R,['brick','brick','render','timber'])})}};
 blocks(ZN,1,'N');blocks(ZSo,-1,'S');
 /* park-and-ride at the corridor end */
 garage(-500,-40,40,28,5,'Park-and-ride · 450 spaces');bldg({x:500,z:40,w:30,d:30,fl:12,cat:'office',mat:'glass',win:'grid',balc:'none',roof:'flat',name:'Office tower at the terminus',label:true,landmark:true});
 context(520,760,50,8,22);M.R1=380;M.cy=5};
return function(p,R){M=K.M;gen(p,R);};
});
