/* Debnath Studio · Nordhavn Extension (nordhavn-extension) · redesigned from scratch.
   Reclaimed harbour land in Copenhagen: canals and walking streets drawn first, islands of varied blocks,
   converted grain silos as landmarks, an elevated metro with two stations and harbour baths on the canal. */
Studio.register('nordhavn-extension',function(K){'use strict';
const {ground,site,box,road,streets,ublock,bldg,tree,people,boat,bridge,garage,asset,ZQ,context,pickA,AGEO}=K;
let M;
const gen=(p,R)=>{ground({water:200});
 /* islands between canals */
 const IX=[[-250,-128],[-112,-8],[8,112],[128,250]],IZ=[[-160,-36],[-20,104],[120,196]];
 box(M.L.water,'water',0,.06,20,560,.1,380,{edge:false});
 const isl=[];IX.forEach(([a,b],i)=>IZ.forEach(([c,d],j)=>{if(j===2&&(i===0||i===3))return;box(M.L.ground,'site',(a+b)/2,.4,(c+d)/2,b-a,.8,d-c,{edge:false,plain:true});
  for(const [x,z,w,dd] of[[(a+b)/2,c,b-a,1],[(a+b)/2,d,b-a,1],[a,(c+d)/2,1,d-c],[b,(c+d)/2,1,d-c]])box(M.L.ground,'stone',x,.5,z,w,1,dd,{edge:false,plain:true});isl.push([a,b,c,d,i,j])}));
 /* bridges across every canal */
 for(let i=0;i<3;i++)for(const [c,d] of IZ){const z=(c+d)/2;bridge(IX[i][1]+1,z,IX[i+1][0]-1,z,8,1.4,{span:16,name:'Canal bridge'})}
 for(let j=0;j<2;j++)for(const [a,b] of IX){const x=(a+b)/2;bridge(x,IZ[j][1]+1,x,IZ[j+1][0]-1,6,1.4,{span:16,name:'Footbridge'})}
 /* blocks on each island */
 isl.forEach(([a,b,c,d,i,j],k)=>{const cx=(a+b)/2,cz=(c+d)/2,w=b-a,dd=d-c;
  road(cx,c+8,w-6,6.4,{street:true});road(cx,d-8,w-6,6.4,{street:true});
  const iw=w-12,id=dd-34;const code='NH'+(k+1);
  if(i===1&&j===1){/* converted silo: concrete landmark with a glass crown */
   bldg({x:cx-18,z:cz,w:22,d:22,fl:16,fh:3.4,use:'mixed',mat:'concrete',win:'tall',balc:'proj',roof:'terrace',name:'The Silo · converted grain silo',label:true});
   bldg({x:cx-18,z:cz,y0:16*3.4+.2,w:23,d:23,fl:2,use:'civic',mat:'glass',win:'strip',balc:'none',roof:'flat',name:'Silo crown · restaurant'});
   ublock({cx:cx+22,cz,w:iw-46,d:id,type:'open',code,fl:[5,7],shops:['s']});return}
  if(i===2&&j===0){box(M.L.ground,'lawn',cx,.85,cz,iw,.1,id,{edge:false,use:'green'});ZQ('Island park',cx,cz,iw,id);for(let t=0;t<24;t++)tree(cx+(R()-.5)*iw,cz+(R()-.5)*id,.9,null,.9);people(40,cx,cz,iw,id,{y:.9});
   bldg({x:cx,z:cz-id/2+8,w:40,d:12,fl:2,use:'civic',mat:'timber',name:'Nordhavn school',roof:'green',label:true,balc:'none'});return}
  if(j===2){/* north tip: harbour houses and a warehouse conversion */
   const dw=Math.max(14,Math.min(24,id-36));bldg({x:cx,z:cz-id/2+2+dw/2,w:iw*.7,d:dw,fl:5,fh:4,use:'work',mat:'brick',win:'tall',balc:'none',roof:'saw',name:'Warehouse conversion · studios and offices',label:true,shop:true,both:true});
   let x=a+6;while(x<b-8){const hw=7+R()*3;bldg({x:x+hw/2,z:cz+id/2-7,w:hw-.1,d:12,fl:4+((R()*3)|0),use:'res',mat:pickA(R,['brick','render','timber']),roof:pickA(R,['gable','gable_x','flat']),name:'Harbour house'});x+=hw}return}
  const t=pickA(R,['perimeter','open','mixed','perimeter','slabs']);ublock({cx,cz,w:iw,d:id,type:t,n:3,code,fl:[4,7],shops:['s','n']})});
 /* elevated metro along the south edge, two stations */
 const VY=9;for(let x=-280;x<=280;x+=28)box(M.L.building,'concrete',x,VY/2,-196,2,VY,3);
 box(M.L.building,'concrete',0,VY,-196,580,1.2,8).userData.unit={t:'Elevated metro',s:'2 stations · 8 min walk from every home'};
 for(const x of[-120,90]){bldg({x,z:-196,y0:VY+.6,w:42,d:12,fl:1,fh:4,use:'civic',mat:'glass',win:'strip',balc:'none',roof:'flat',name:'Metro station',label:true})}
 if(AGEO.tram)asset('tram',-40,VY+.6,-196,0,1,0xb5523a);
 road(0,-220,600,12,{park:true});for(let x=-280;x<280;x+=12)tree(x,-208,.8,'tree_lime');
 /* harbour baths in the central canal, boats */
 box(M.L.ground,'timber',0,.3,112,16,.3,20,{edge:false});box(M.L.water,'pool',0,.12,112,12,.2,14,{edge:false});ZQ('Harbour baths',0,112,16,20);people(30,0,112,14,18,{y:.45});
 for(let k=0;k<16;k++)boat(pickA(R,[-120,0,120]),-150+k*22,0,5+R()*6);
 garage(-200,-176,36,22,5,'Mobility hub');ZQ('Canal grid',0,20,540,16);context(320,600,40,8,24,(x,z)=>z<-230);M.R1=240;M.cy=6};
return function(p,R){M=K.M;gen(p,R);};
});
