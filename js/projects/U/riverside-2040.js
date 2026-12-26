/* Debnath Studio · Riverside 2040 (riverside-2040) · project model, redesigned from scratch.
   An 840 m sample of Lisbon's Tagus edge, cut off from the city by a six-lane avenue, the coastal railway and port fences.
   West to east: released port land with new housing and flood terraces, a green land bridge to a new ferry stop,
   a riverside park with a natural shore and converted warehouses, an underpass, and new homes beside the working port.
   One continuous cycle route and promenade run along the whole water edge. */
Studio.register('riverside-2040',function(K){'use strict';
const {ground,box,road,streets,ublock,bldg,court,tree,people,cars,lampAt,tracks,train,bridge,boat,crane,containers,asset,ZQ,context,pickA,AGEO}=K;
let M;
const WZ=96,CYC='civic:0xa8483a';
const gen=(p,R)=>{ground({water:WZ});
 /* ---------- the barrier: avenue and coastal railway (kept, but crossed) ---------- */
 road(0,-24,860,22,{walk:true});box(M.L.ground,'lawn',0,.2,-24,860,.15,2.4,{edge:false});
 for(let x=-420;x<=420;x+=14)tree(x,-24,.75,'tree_palm',.25);
 cars(26,-430,430,-24,0,{lane:3.2});cars(22,-430,430,-24,0,{lane:7.6});
 tracks(-2,2,860);train(-330,-4.25,6,0xd8dcdf);train(120,.25,5,0xe0b43a);
 for(let x=-420;x<=420;x+=9)box(M.L.ground,'steel',x,1,5.2,.08,2,.08,{edge:false});box(M.L.ground,'steel',0,1.9,5.2,860,.06,.06,{edge:false});
 ZQ('Avenue, railway and fences · the barrier',0,-14,860,40,'cut the city off for 70 years');
 /* ---------- city side: Lisbon blocks with pastel facades ---------- */
 const XS=[-410,-332,-262,-196,-130,-64,0,64,130,196,262,330,410],ZS=[-44,-104,-166];
 streets(XS,ZS,-410,410,-166,-44,6.4,{park:true});
 for(let i=0;i<XS.length-1;i++)for(let j=0;j<ZS.length-1;j++){const a=XS[i],b=XS[i+1],cz=(ZS[j]+ZS[j+1])/2,cx=(a+b)/2,w=b-a-15,dd=Math.abs(ZS[j+1]-ZS[j])-15,code='C'+(i+1)+'AB'[j];
  if(i===4&&j===0){/* landing square of the land bridge */box(M.L.ground,'stone',cx,.13,cz,w,.1,dd,{edge:false});ZQ('Praça da Ribeira · bridge landing',cx,cz-14,w,dd*.5);
   for(let k=0;k<6;k++)tree(cx-w/2+4+k*(w-8)/5,cz+dd/2-4,.9,'tree_plane');if(AGEO.kiosk){asset('kiosk',cx-w/2+6,.15,cz-dd/2+6,0,1,0xe9e2d4);for(let k=0;k<4;k++)asset('cafe_set',cx-w/2+12+k*3,.15,cz-dd/2+8+(k%2)*3,0,1,0x2f4a3a)}people(50,cx,cz-12,w,dd*.5);continue}
  if(i===6&&j===0){/* school with a playground facing the footbridge */bldg({x:cx,z:cz-10,w:w*.8,d:18,fl:3,use:'civic',mat:'render',col:0xf1ece2,win:'tall',balc:'none',roof:'terrace',name:'Escola do Rio',label:true});
   box(M.L.ground,'lawn',cx,.15,cz+14,w*.9,.1,dd*.3,{edge:false,use:'green'});if(AGEO.play_swing){asset('play_swing',cx-8,.2,cz+14);asset('play_slide',cx+8,.2,cz+14)}people(24,cx,cz+14,w*.8,8);continue}
  if(i===10&&j===1){box(M.L.ground,'lawn',cx,.15,cz,w,.1,dd,{edge:false,use:'green'});ZQ('Jardim de Marvila',cx,cz,w,dd);for(let k=0;k<16;k++)tree(cx+(R()-.5)*w,cz+(R()-.5)*dd,.9);people(20,cx,cz,w,dd);continue}
  const t=j===0?pickA(R,['perimeter','perimeter','mixed','open']):pickA(R,['perimeter','perimeter','open']);
  ublock({cx,cz,w,d:dd,type:t,code,fl:[4,6],mat:'render',use:'res',shops:j===0?['s']:pickA(R,[[],['e'],['w']]),depth:12,roof:pickA(R,['terrace','flat','gable','terrace'])})}
 /* ---------- continuous cycle route and promenade along the water ---------- */
 box(M.L.ground,'path',-60,.2,57,720,.12,3,{edge:false,use:CYC});
 for(let x=-410;x<300;x+=6)box(M.L.ground,'paint',x,.27,57,2,.02,.12,{edge:false});
 box(M.L.ground,'stone',-60,.12,64,720,.1,10,{edge:false});
 for(let x=-410;x<300;x+=26)lampAt(x,0,61.5,0,'lamp_park');
 ZQ('Cycle route · 11 km continuous',-60,57,720,3,null,1.2);
 /* ---------- A · Alcântara: released port land, new homes, flood terraces ---------- */
 road(-302,30,236,7,{street:true});
 [[-410,-342],[-334,-264],[-256,-196]].forEach(([a,b],i)=>{ublock({cx:(a+b)/2,cz:16,w:b-a-4,d:22,type:['open','mixed','perimeter'][i],code:'A'+(i+1),fl:[5,8],mat:pickA(R,['render','concrete','render']),use:'res',shops:['n'],depth:10,roof:'pv'})});
 for(let i=0;i<4;i++){const x=-400+i*62;bldg({x,z:44,w:36,d:12,fl:4+((R()*3)|0),use:i%2?'mixed':'res',mat:pickA(R,['render','timber','render']),col:pickA(R,[0xf2d7a6,0xcfe0e3,0xe8b4a0,0xf4efe4]),shop:true,front:1,balc:'french',roof:'green',name:'Dock houses'})}
 const terr=(x0,x1)=>{const cx=(x0+x1)/2,w=x1-x0;
  [[69,0,10],[78,-.45,8],[86,-.85,8],[93,-1.2,6]].forEach(([z,y,d],k)=>{box(M.L.ground,k?'stone':'lawn',cx,y-.75,z,w,1.5,d,{edge:true});if(k===0)for(let x=x0+4;x<x1;x+=11)tree(x,z,.85,'tree_stonepine',y+.05)});
  people(30,cx,80,w,14,{y:-.45});ZQ('Flood terraces · can flood safely',cx,82,w,26,null,.5)};
 terr(-410,-196);
 for(let i=0;i<6;i++)boat(-380+i*36,WZ+14+(i%2)*10,Math.PI/2+(R()-.5)*.4,4.5+R()*5);
 /* ---------- B · land bridge and the new ferry stop ---------- */
 const BX=-97,BW=58,DY=7.6;
 box(M.L.building,'concrete',BX,DY-.5,-12,BW,1,48).userData.unit={t:'Land bridge',s:'58 m wide · park over the avenue and railway'};
 box(M.L.building,'lawn',BX,DY+.15,-12,BW-2,.3,46,{edge:false});box(M.L.building,'path',BX,DY+.35,-12,6,.08,46,{edge:false});
 for(const x of[BX-BW/2+2,BX-BW/2+20,BX+BW/2-20,BX+BW/2-2])for(const z of[-38,-9.5,7])box(M.L.building,'concrete',x,(DY-1)/2,z,1.6,DY-1,1.6);
 for(let k=0;k<18;k++)tree(BX+(R()-.5)*(BW-8),-12+(R()-.5)*40,.8,null,DY+.3);people(50,BX,-12,BW-6,42,{y:DY+.35});
 const ramp=(z0,z1)=>{const L=Math.hypot(z1-z0,DY),a=Math.atan2(DY,Math.abs(z1-z0))*(z1>z0?1:-1);
  box(M.L.building,'lawn',BX,DY/2-.1,(z0+z1)/2,BW-4,.6,L,{rx:a});box(M.L.building,'path',BX,DY/2+.25,(z0+z1)/2,6,.08,L,{rx:a,edge:false})};
 ramp(-36,-86);ramp(12,52);
 ZQ('Land bridge · park over road and rail',BX,-12,BW,48,null,DY+2);
 box(M.L.ground,'stone',BX-10,.12,72,150,.1,48,{edge:false});
 bldg({x:BX-52,z:78,w:34,d:18,fl:2,use:'civic',mat:'glass',win:'strip',roof:'green',name:'Ferry terminal · Alcântara',label:true});
 box(M.L.ground,'timber',BX-20,-.2,WZ+18,8,.4,36,{edge:false});box(M.L.ground,'timber',BX-20,-.2,WZ+36,40,.4,6,{edge:false});
 boat(BX-4,WZ+30,0,22);boat(BX+40,WZ+60,.3,22);people(30,BX-20,WZ+18,6,30,{y:0});
 if(AGEO.bus_shelter){asset('bus_shelter',BX+30,.15,68,Math.PI);asset('bike_rack',BX+40,.15,68,0)}
 ZQ('Ferry stop · 5 on the river',BX-20,WZ+26,40,40);
 /* ---------- C · riverside park, natural shore, converted warehouses ---------- */
 box(M.L.ground,'lawn',55,.12,34,190,.1,40,{edge:false,use:'green'});
 [[0,'Warehouse market'],[100,'Studios and boat club']].forEach(([x,n])=>bldg({x,z:30,w:44,d:20,fl:2,fh:4.2,use:'mixed',mat:'brick',col:0xc9a46a,win:'tall',balc:'none',roof:'saw',shop:true,both:true,name:n,label:true}));
 for(let k=0;k<26;k++)tree(55+(R()-.5)*180,14+R()*8,.85);
 box(M.L.ground,'lawn',55,-.55,72,190,.3,20,{rx:.11,edge:false,use:'green'});box(M.L.water,'water',55,-1.22,87,190,.1,17,{edge:false});
 for(let x=-36;x<146;x+=3){if(AGEO.reeds_clump)asset('reeds_clump',x+R()*2,-1.1,79+R()*8,R()*6,.9+R()*.5,0x8a9a5a)}
 box(M.L.ground,'timber',20,-.3,86,70,.25,3,{edge:false});people(16,20,86,66,2,{y:-.2});
 for(let i=0;i<5;i++)boat(70+i*12,WZ+10,Math.PI/2,4.6);
 ZQ('Natural shore · reeds and a boardwalk',55,82,190,22,null,.3);
 bridge(40,-38,40,10,5,DY,{name:'Footbridge · walking and cycling',span:16});
 box(M.L.building,'concrete',40+30,DY/2,13,60,.6,4.5,{rz:-Math.atan2(DY,60)});box(M.L.building,'balu',40+30,DY/2+.9,15.1,60,1,.06,{rz:-Math.atan2(DY,60),edge:false});
 people(10,40,-14,3,44,{y:DY+.4});
 /* ---------- D · underpass, Marvila homes, working port ---------- */
 const UX=228;/* level crossing: raised zebra over the avenue, signalled crossing over the rails */
 box(M.L.ground,'stone',UX,.16,-24,8,.12,22,{edge:false});for(let z=-34;z<=-14;z+=1.6)box(M.L.ground,'paint',UX,.24,z,7,.02,.8,{edge:false});
 box(M.L.ground,'path',UX,.24,-2,8,.1,12,{edge:false,use:CYC});
 if(AGEO.traffic_light)for(const [x,z,r] of[[UX-5,-36,0],[UX+5,-12,Math.PI]])asset('traffic_light',x,.15,z,r);
 for(const z of[-7.5,3.5]){box(M.L.building,'steel',UX-6,1,z,.2,2,.2);box(M.L.building,'paint',UX-2.5,1.9,z,7,.12,.12,{edge:false})}
 people(12,UX,-12,6,40);ZQ('Level crossing · signalled, step-free',UX,-14,10,44,null,4);
 [[150,206],[248,300]].forEach(([a,b],i)=>ublock({cx:(a+b)/2,cz:28,w:b-a-4,d:34,type:i?'towers':'open',towers:1,code:'D'+(i+1),fl:[5,8],mat:'render',use:'res',shops:['n']}));
 terr(140,300);
 for(let x=316;x<420;x+=9)box(M.L.ground,'steel',x,1.2,52,.1,2.4,.1,{edge:false});box(M.L.ground,'steel',368,2.3,52,104,.06,.06,{edge:false});
 box(M.L.ground,'concrete',368,.1,30,104,.12,40,{edge:false});containers(320,14,7,4,3);crane(372,WZ-6,Math.PI);crane(404,WZ-6,Math.PI);
 boat(380,WZ+26,Math.PI/2,12);ZQ('Working port · stays',368,40,104,56);
 for(let i=0;i<4;i++)boat(-260+i*170,WZ+90+R()*40,R()*6,9.5);
 context(260,560,50,10,24,(x,z)=>z<-180);M.R1=330;M.cy=4};
return function(p,R){M=K.M;gen(p,R);};
});
