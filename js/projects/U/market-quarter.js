/* Debnath Studio · Market Quarter (market-quarter) · project model, redesigned from scratch.
   Braga's old market district: three restored 19th-century iron market halls around a new market square, blocks with
   their closed inner courts opened by new lanes, 140 ground-floor shops and workshops, and 260 homes above them. */
Studio.register('market-quarter',function(K){'use strict';
const {ground,box,road,streets,ublock,bldg,tree,people,cars,bikes,lampAt,asset,ZQ,context,pickA,AGEO}=K;
let M;
const gen=(p,R)=>{ground();
 const XS=[-300,-226,-150,-76,0,76,150,226,300],ZS=[-220,-150,-80,-10,60,130,200];
 streets(XS,ZS,-300,300,-220,200,7,{park:false});
 /* granite paving on the central streets: shared, no kerbs */
 for(const x of[-76,0,76])box(M.L.ground,'stone',x,.2,-10,10,.08,420,{edge:false});for(const z of[-80,-10,60])box(M.L.ground,'stone',0,.2,z,600,.08,10,{edge:false});
 const hall=(x,z,w,d,name)=>{const g=bldg({x,z,w,d,fl:1,fh:8,cat:'market',mat:'glass',col:0x8a9aa0,win:'grid',balc:'none',roof:'gable_x',bigRoof:true,name,label:true,shop:true,both:true});
  for(let a=-w/2;a<=w/2;a+=6)for(const s of[-1,1])box(M.L.building,'steel',x+a,4.4,z+s*(d/2+.1),.3,8.8,.3,{edge:false});people(30,x,z,w-4,d-4,{y:.2});return g};
 for(let i=0;i<XS.length-1;i++)for(let j=0;j<ZS.length-1;j++){const cx=(XS[i]+XS[i+1])/2,cz=(ZS[j]+ZS[j+1])/2,w=XS[i+1]-XS[i]-14,dd=ZS[j+1]-ZS[j]-14,code='M'+(i+1)+'ABCDEF'[j];
  if(i===3&&j===2){box(M.L.ground,'stone',cx,.14,cz,w+14,.1,dd+14,{edge:false});ZQ('Market square · 0.6 ha',cx,cz,w,dd);hall(cx-12,cz-12,34,24,'Mercado Velho · restored iron hall');
   for(let k=0;k<6;k++)tree(cx+w/2-4,cz-dd/2+6+k*(dd-12)/5,.95,'tree_plane');if(AGEO.kiosk)for(let k=0;k<10;k++)asset(k%2?'cafe_set':'kiosk',cx-w/2+6+(k%5)*9,.15,cz+dd/2-6-((k/5)|0)*6,0,1,pickA(R,[0x8a3a2a,0x2f4a3a,0xe9e2d4]));people(70,cx,cz,w,dd);continue}
  if(i===4&&j===2){hall(cx,cz,w*.8,dd*.6,'Mercado do Peixe · restored fish hall');continue}
  if(i===3&&j===3){hall(cx,cz,w*.8,dd*.6,'Mercado das Flores · restored flower hall');continue}
  if(i===1&&j===4){bldg({x:cx,z:cz,w:w*.85,d:dd*.6,fl:3,cat:'library',mat:'render',col:0xf4efe4,win:'tall',balc:'french',roof:'terrace',name:'Biblioteca do Mercado · library',label:true});continue}
  if(i===6&&j===1){bldg({x:cx,z:cz,w:w*.85,d:dd*.6,fl:3,cat:'school',mat:'render',col:0xf2e6cc,win:'tall',balc:'none',roof:'terrace',name:'Escola Básica · 350 pupils',label:true});continue}
  /* old blocks: shops on every street, homes above, courts opened by lanes (the corner gaps) */
  ublock({cx,cz,w,d:dd,type:pickA(R,['perimeter','perimeter','open']),code,fl:[3,4],depth:10,use:'res',shops:['n','s','e','w'],front:0,mat:'render',roof:pickA(R,['gable','terrace','gable'])});
  }
 ZQ('New lanes through the blocks · 6',-188,25,60,60,'courts opened at the corners',4);
 for(let x=-290;x<=290;x+=24)for(const z of[-80,60])lampAt(x,.2,z+4,0,'lamp_park');
 bikes(20,0,-6,60);people(60,0,-10,8,400);people(40,0,60,560,8);
 context(380,620,50,8,18);M.R1=300;M.cy=4};
return function(p,R){M=K.M;gen(p,R);};
});
