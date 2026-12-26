/* Debnath Studio · Harbourfront District (harbourfront-district) · project model, redesigned from scratch.
   A former container terminal in Copenhagen's north harbour: a raised public spine that doubles as the
   flood barrier, a canal through the middle, a mix of block types, three mobility hubs and a car-light street net. */
Studio.register('harbourfront-district',function(K){'use strict';
const {ground,site,box,road,streets,ublock,bldg,court,tree,people,cars,lamps,lampAt,boat,crane,bridge,garage,asset,ZQ,context,pickA,XF}=K;
let M;
const gen=(p,R)=>{ground();const X0=-210,X1=210,Z0=-150,Z1=150,SY=3.0;
 /* harbour water on three sides, quay walls */
 box(M.L.water,'water',0,.05,Z1+300,1600,.1,600,{edge:false});box(M.L.water,'water',X1+300,.05,0,600,.1,1600,{edge:false});box(M.L.water,'water',X0-300,.05,0,600,.1,1600,{edge:false});
 [[0,Z1,X1-X0,1.2],[X1,0,1.2,Z1-Z0],[X0,0,1.2,Z1-Z0]].forEach(([x,z,w,d])=>box(M.L.ground,'concrete',x,.6,z,w,1.2,d,{edge:false}));
 site(X1-X0,Z1-Z0,0,0,'site');
 /* canal from the spine to the harbour, crossed by two bridges */
 const CX=8,CW=18;box(M.L.water,'water',CX,.06,(SY+Z1)/2+20,CW,.1,Z1-30,{edge:false});
 for(const s of[-1,1])box(M.L.ground,'stone',CX+s*(CW/2+.7),.4,(Z1+30)/2+8,1.4,.8,Z1-30,{edge:false});
 bridge(CX-CW/2-2,62,CX+CW/2+2,62,6,1.2,{name:'Canal bridge · walking and cycling',span:12});bridge(CX-CW/2-2,112,CX+CW/2+2,112,4,1.2,{name:'Footbridge',span:12});
 for(let z=38;z<140;z+=14)for(const s of[-1,1])tree(CX+s*(CW/2+3.5),z,.85,'tree_lime');
 /* raised public spine: 1.2 km promenade, 3 m above the quay, also the flood barrier */
 box(M.L.building,'concrete',0,SY/2,10,X1-X0-16,SY,22).userData.unit={t:'Raised public spine',s:'Promenade and flood barrier · +3 m · 0 cars'};
 box(M.L.building,'path',0,SY+.05,10,X1-X0-18,.12,20,{edge:false});
 for(let x=X0+20;x<X1-14;x+=11){tree(x,3,.9,null,SY+.1);tree(x+5,17,.8,null,SY+.1)}
 for(let x=X0+34;x<X1-30;x+=52){for(const z of[-1.4,21.4]){box(M.L.building,'concrete',x,SY/2,z,8,SY,2.6,{edge:false});for(let k=0;k<6;k++)box(M.L.building,'path',x,SY*(k+.5)/6,z+(z<10?-1:1)*(1.3-.25-k*.0),8,.2,.5,{edge:false})}
  if(K.AGEO.kiosk)asset('kiosk',x+20,SY,10,0,1,0xe9e2d4);if(K.AGEO.cafe_set)for(let k=0;k<3;k++)asset('cafe_set',x+24+k*2.6,SY,7+k%2*5,0,1,pickA(R,[0x8a3a2a,0xd8cfbf,0x2f4a3a]))}
 people(110,0,10,X1-X0-40,16,{y:SY+.1});for(let x=X0+16;x<X1-16;x+=24)lampAt(x,SY,10,0,'lamp_park');
 /* street net: a tree-lined avenue on the landward edge, shared streets inside */
 road(0,Z0-14,X1-X0+200,16,{park:true});for(let x=X0-80;x<X1+80;x+=12){tree(x,Z0-24,.95,'tree_plane');tree(x+6,Z0-4.5,.8,'tree_lime')}
 cars(24,X0-90,X1+90,Z0-14,0,{lane:2.8});
 const XS=[X0+14,-128,-58,CX-CW/2-8,CX+CW/2+8,74,140,X1-14],ZS=[Z0+10,-86,-34,32,88,Z1-10];
 streets(XS,[Z0+10,-86,-34],XS[0],XS[XS.length-1],Z0+10,-24,7.0);
 streets(XS.filter(x=>Math.abs(x-CX)>20),[32,88,Z1-10],XS[0],XS[XS.length-1],30,Z1-10,6.4,{park:false});
 /* south half: perimeter, open and mixed blocks; a school and a market square */
 const S=[[X0+14,-128],[-128,-58],[-58,CX-CW/2-8],[CX+CW/2+8,74],[74,140],[140,X1-14]],ZS1=[[Z0+10,-86],[-86,-34]];
 const types=[['perimeter','open'],['mixed','perimeter'],['school','perimeter'],['square','open'],['perimeter','mixed'],['open','rows']];
 S.forEach(([a,b],i)=>ZS1.forEach(([c,d],j)=>{const cx=(a+b)/2,cz=(c+d)/2,w=b-a-15,dd=d-c-15,code='H'+(i+1)+'AB'[j],t=types[i][j];
  if(t==='school'){bldg({x:cx-w/4,z:cz,w:w*.42,d:dd*.8,fl:3,use:'civic',mat:'timber',name:'Harbour School · 600 pupils',roof:'green',label:true,win:'tall',balc:'none'});
   box(M.L.ground,'lawn',cx+w/4,.15,cz,w*.45,.1,dd*.85,{edge:false,use:'green'});K.pitch&&0;
   if(K.AGEO.play_swing){asset('play_swing',cx+w/4-6,.2,cz-8);asset('play_slide',cx+w/4+6,.2,cz-8)}people(30,cx+w/4,cz,w*.4,dd*.7);for(let k=0;k<8;k++)tree(cx+w/4+(R()-.5)*w*.4,cz+(R()-.5)*dd*.7,.8);return}
  if(t==='square'){box(M.L.ground,'stone',cx,.13,cz,w,.1,dd,{edge:false});ZQ('Market square',cx,cz,w,dd);for(let k=0;k<10;k++)tree(cx-w/2+4+k*(w-8)/9,cz+dd/2-4,.9,'tree_plane');
   for(let k=0;k<12;k++)if(K.AGEO.kiosk)asset(k%3?'cafe_set':'kiosk',cx-w/2+8+(k%6)*(w-16)/5,.15,cz-8+((k/6)|0)*10,0,1,pickA(R,[0x8a3a2a,0x2f4a3a,0xe9e2d4,0x3a4a6a]));people(70,cx,cz,w,dd);return}
  ublock({cx,cz,w,d:dd,type:t,code,fl:j?[5,7]:[4,6],use:'res',shops:j===1?['n']:[],depth:12})}));
 /* north half: waterfront open blocks, harbour houses along the canal, point towers at the water */
 const N=[[X0+14,-128],[-128,-58],[-58,CX-CW/2-8],[CX+CW/2+8,74],[74,140],[140,X1-14]],ZS2=[[32,88],[88,Z1-10]];
 N.forEach(([a,b],i)=>ZS2.forEach(([c,d],j)=>{const cx=(a+b)/2,cz=(c+d)/2,w=b-a-14,dd=d-c-14,code='H'+(i+1)+'CD'[j];
  if(i===0&&j===1){box(M.L.ground,'lawn',cx,.15,cz,w,.1,dd,{edge:false,use:'green'});ZQ('Harbour park',cx,cz,w,dd);for(let k=0;k<26;k++)tree(cx+(R()-.5)*w,cz+(R()-.5)*dd,.9);people(30,cx,cz,w,dd);return}
  if(i===2||i===3){/* narrow harbour houses lining the canal, each one different */const side=i===2?1:-1;let z=c+3;while(z<d-10){const hw=6+R()*3.5;
    bldg({x:cx+side*(w/2-6),z:z+hw/2,w:11,d:hw-.15,ry:0,fl:4+((R()*3)|0),use:'res',mat:pickA(R,['brick','render','brick','timber']),roof:pickA(R,['gable','gable','flat','terrace']),name:'Harbour house',shop:R()<.3,front:side});z+=hw}
   ublock({cx:cx-side*7,cz,w:w-14,d:dd,type:j?'slabs':'open',n:2,fl:[4,6],code});return}
  const t=j===1?(i===4?'towers':i===5?'slabs':'open'):(i===0?'mixed':i%2?'perimeter':'open');ublock({cx,cz,w,d:dd,type:t,code,fl:j?[6,8]:[5,7],towers:2,use:'res',shops:j===0?['s']:[]})}));
 /* harbour baths, marina and the three kept container cranes */
 box(M.L.ground,'timber',-40,.3,Z1+14,70,.3,3,{edge:false});for(const x of[-70,-10]){box(M.L.ground,'timber',x,.3,Z1+24,3,.3,20,{edge:false})}
 box(M.L.water,'pool',-40,.1,Z1+26,52,.2,14,{edge:false});ZQ('Harbour baths',-40,Z1+24,60,22);people(40,-40,Z1+14,60,3,{y:.45});
 for(let i=0;i<16;i++)boat(70+(i%8)*16,Z1+16+((i/8)|0)*14,Math.PI/2,6+R()*6);box(M.L.ground,'timber',126,.3,Z1+22,130,.3,2.4,{edge:false});ZQ('Marina',126,Z1+22,130,30);
 crane(X1+8,-60,-Math.PI/2);crane(X1+8,60,-Math.PI/2);ZQ('Heritage cranes',X1+8,0,12,140,'2 cranes kept');
 /* mobility hubs at the edge (0.25 spaces per home) */
 garage(X0+34,Z0-36,46,24,5,'Mobility hub West');garage(70,Z0-36,46,24,5,'Mobility hub Centre');garage(X1-36,Z0-36,46,24,5,'Mobility hub East');
 ZQ('Raised public spine · flood barrier',0,10,X1-X0-16,22,null,SY+1);ZQ('Canal',CX,90,CW,Z1-30,'420 m');
 context(260,560,70,10,34,(x,z)=>z<Z0-50);M.R1=Math.abs(X0)*1.08;M.cy=6};
return function(p,R){M=K.M;gen(p,R);};
});
