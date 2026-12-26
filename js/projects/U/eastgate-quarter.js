/* Debnath Studio · Eastgate Quarter (eastgate-quarter) · redesigned from scratch.
   Rotterdam rail edge: a 280 m green deck over the tracks, office buildings shielding the homes from rail noise,
   a market street from the station square to the old high street, a school, and a varied mix of block types. */
Studio.register('eastgate-quarter',function(K){'use strict';
const {ground,site,box,road,streets,ublock,bldg,court,tree,people,cars,lampAt,tracks,train,garage,asset,ZQ,context,pickA,AGEO}=K;
let M;
const gen=(p,R)=>{ground();site(460,380,0,0,'site');
 /* rail corridor and green deck */
 tracks(0,4,900);train(-260,-2.25,6,0xe9e6df);train(90,2.25,5,0xf2c230);
 const DK=7.5;box(M.L.building,'concrete',0,DK,0,280,1,44).userData.unit={t:'Green deck over the tracks',s:'280 m · park, paths and play · joins north and south'};
 box(M.L.building,'lawn',0,DK+.6,0,276,.3,40,{edge:false});box(M.L.building,'path',0,DK+.8,0,276,.08,4,{edge:false});
 for(let x=-130;x<=130;x+=20)for(const z of[-19,19])box(M.L.building,'concrete',x,DK/2,z,1.4,DK,1.4);
 for(let x=-130;x<=130;x+=7)tree(x,(R()<.5?-1:1)*(6+R()*12),.8,null,DK+.7);people(90,0,0,260,34,{y:DK+.8});
 if(AGEO.play_swing){asset('play_swing',-60,DK+.75,10);asset('play_slide',-50,DK+.75,10);for(let x=-120;x<130;x+=30)asset('bench_timber',x,DK+.75,-3,0)}
 for(const x of[-150,150]){box(M.L.building,'concrete',x,DK/2,0,20,DK,10).userData.unit={t:'Deck ramp and stairs',s:'1:20 ramp · lift'}}
 ZQ('Green deck · 280 m',0,0,280,44,null,DK+2);
 /* office buildings along the rail edge act as a noise shield */
 for(const s of[-1,1]){let x=-200;let k=0;while(x<200){const w=28+R()*22;bldg({x:x+w/2,z:s*38,w:w-3,d:16,fl:6+((R()*5)|0),use:'work',mat:pickA(R,['glass','zinc','concrete','brick']),win:'grid',balc:'none',roof:pickA(R,['pv','green','flat']),shop:true,both:true,name:'Rail-edge offices',label:k===2});x+=w;k++}}
 /* street net */
 const XN=[-210,-150,-92,-40,22,84,150,210],ZN=[56,112,176],ZSo=[-56,-112,-176];
 streets(XN,ZN,-210,210,56,176,6.4,{park:true});streets(XN,ZSo,-210,210,-176,-56,6.4,{park:true});
 road(0,48,460,8,{walk:true});road(0,-48,460,8,{walk:true});cars(14,-230,230,48,0,{lane:2});cars(14,-230,230,-48,0,{lane:2});
 /* north: market street, school, perimeter and open blocks */
 for(let i=0;i<XN.length-1;i++)for(let j=0;j<ZN.length-1;j++){const a=XN[i],b=XN[i+1],c=ZN[j],d=ZN[j+1],cx=(a+b)/2,cz=(c+d)/2,w=b-a-15,dd=d-c-15,code='N'+(i+1)+'AB'[j];
  if(i===5&&j===0){bldg({x:cx,z:cz-8,w:w*.8,d:20,fl:3,use:'civic',mat:'timber',win:'tall',balc:'none',roof:'green',name:'Eastgate primary school',label:true});box(M.L.ground,'lawn',cx,.15,cz+14,w*.9,.1,dd*.35,{edge:false,use:'green'});people(30,cx,cz+14,w*.8,10);continue}
  if(i===6&&j===0){box(M.L.ground,'stone',cx,.13,cz,w,.1,dd,{edge:false});ZQ('Station square',cx,cz,w,dd);bldg({x:cx,z:cz-dd/2+8,w:w*.7,d:14,fl:2,use:'civic',mat:'glass',name:'Station hall',roof:'green',label:true,win:'strip'});for(let k=0;k<8;k++)tree(cx-w/2+4+k*(w-8)/7,cz+dd/2-4,.9,'tree_plane');people(60,cx,cz,w,dd);
   if(AGEO.bus_shelter){asset('bus_shelter',cx-12,.15,cz+2,0);asset('bus_city',cx+4,.15,cz+6,0,1,0xd9b44a)}continue}
  const t=i===2?'mixed':pickA(R,['perimeter','open','perimeter','towers','open']);
  ublock({cx,cz,w,d:dd,type:t==='towers'?'open':t,code,fl:[4,7],shops:i===2?['e','w']:j===0?['s']:[],use:'res'})}
 ZQ('Market street',(XN[2]+XN[3])/2+(XN[3]-XN[2])/2,116,10,120);
 for(let z=60;z<176;z+=12){if(AGEO.kiosk)asset(R()<.4?'kiosk':'cafe_set',XN[3],0.15,z,Math.PI/2,1,pickA(R,[0x8a3a2a,0x2f4a3a,0xe9e2d4]))}people(70,XN[3],116,10,120);
 /* south: row houses, slab blocks and a park */
 for(let i=0;i<XN.length-1;i++)for(let j=0;j<ZSo.length-1;j++){const a=XN[i],b=XN[i+1],c=ZSo[j+1],d=ZSo[j],cx=(a+b)/2,cz=(c+d)/2,w=b-a-15,dd=d-c-15,code='S'+(i+1)+'AB'[j];
  if(i===3&&j===0){box(M.L.ground,'lawn',cx,.15,cz,w,.1,dd,{edge:false,use:'green'});ZQ('Eastgate park',cx,cz,w,dd);for(let k=0;k<18;k++)tree(cx+(R()-.5)*w,cz+(R()-.5)*dd,.9);people(30,cx,cz,w,dd);continue}
  const t=j===1?pickA(R,['rows','rows','open']):pickA(R,['slabs','perimeter','open','mixed']);
  ublock({cx,cz,w,d:dd,type:t,n:3,code,fl:t==='rows'?[2,3]:[4,6],use:'res'})}
 garage(200,-200,40,26,4,'Mobility hub');
 context(300,600,60,8,24);M.R1=230;M.cy=6};
return function(p,R){M=K.M;gen(p,R);};
});
