/* Debnath Studio · Old Town Streets (old-town-streets) · project model, redesigned from scratch.
   Porto's medieval centre on its granite slope: every street becomes level shared granite with no kerbs, parked cars move
   to two garages on the ring road, nine squares get shade trees and water points, and the narrow tall houses stay. */
Studio.register('old-town-streets',function(K){'use strict';
const {ground,box,road,bldg,tree,people,cars,bikes,lampAt,garage,asset,ZQ,context,pickA,AGEO,XF}=K;
let M;
const gen=(p,R)=>{ground({water:150});
 /* the ring road with two garages; inside, no through traffic */
 road(0,-200,760,12,{walk:true});cars(26,-380,380,-200,0,{lane:2.8});road(-370,-30,12,340,{walk:true});road(370,-30,12,340,{walk:true});
 garage(-300,-232,60,34,5,'Garagem Norte · 450 spaces');garage(300,-232,60,34,5,'Garagem Sul · 450 spaces');
 box(M.L.ground,'road',0,.07,130,760,.12,10,{edge:false});box(M.L.ground,'site',0,.12,142,760,.1,14,{edge:false});people(50,0,142,740,10);
 /* irregular medieval blocks on slightly turned axes, granite lanes between them */
 const B=[[-280,-140,90,56,.06],[-180,-130,80,60,-.04],[-80,-140,90,50,.08],[30,-130,100,60,-.05],[140,-140,80,52,.05],[250,-132,100,58,-.03],
  [-290,-50,70,60,-.07],[-190,-45,90,64,.04],[-70,-55,80,50,-.05],[40,-40,70,66,.07],[150,-55,90,56,-.04],[270,-45,80,62,.06],
  [-260,40,100,60,.03],[-150,50,70,54,-.06],[-40,40,90,62,.05],[80,50,80,56,-.07],[190,40,100,60,.04],[300,52,60,48,-.05]];
 const SQ=new Set([3,8,13,16]);
 box(M.L.ground,'stone',0,.15,-45,720,.1,330,{edge:false});
 B.forEach(([cx,cz,w0,d0,ry],k)=>{const w=w0-6,d=d0-4,at=XF(cx,cz,ry),code='O'+(k+1);
  if(SQ.has(k)){ZQ(['Praça da Ribeira','Largo do Colégio','Praça da Batalha','Largo de São Domingos'][[...SQ].indexOf(k)],cx,cz,w,d,'shade trees, water point');
   for(let i=0;i<9;i++){const [x,z]=at((i%3-1)*w*.3,((i/3|0)-1)*d*.3);tree(x,z,1.05,pickA(R,['tree_plane','tree_lime']),.2)}
   if(AGEO.drinking_fountain){const [x,z]=at(0,0);asset('drinking_fountain',x,.2,z,0)}if(AGEO.cafe_set)for(let i=0;i<6;i++){const [x,z]=at(-w*.35+i*w*.14,d*.4);asset('cafe_set',x,.2,z,ry,1,pickA(R,[0x2f4a3a,0x8a3a2a]))}
   if(k===8){const [x,z]=at(0,-d/2+8);bldg({x,z,w:w*.6,d:12,ry,fl:3,cat:'museum',mat:'stone',col:0xd8d0c0,win:'tall',balc:'none',roof:'gable',name:'Casa do Infante · museum',label:true})}
   people(40,cx,cz,w*.8,d*.8);return}
  /* narrow tall houses around the block edge, a small court in the middle */
  const ring=[[0,d/2-5,w,true,1],[0,-d/2+5,w,true,-1],[w/2-5,0,d-20,false,1],[-w/2+5,0,d-20,false,-1]];
  ring.forEach(([a0,b0,L,isX,fs],e)=>{let t=-L/2;while(t<L/2-.5){let hw=Math.min(L/2-t,5.5+R()*3);if(L/2-t-hw<5.5)hw=L/2-t;const [x,z]=isX?at(a0+t+hw/2,b0):at(a0,b0+t+hw/2);
   const special=k===5&&e===0&&t<-L/2+1?['Hotel na Ribeira','hotel']:k===10&&e===1&&t<-L/2+1?['Centro de Saúde · health centre','clinic']:k===1&&e===2&&t<-L/2+1?['Jardim de Infância · kindergarten','kindergarten']:null;
   bldg({x,z,w:isX?hw-.1:10,d:isX?10:hw-.1,ry,ax:isX?'v':'u',fl:special?4:3+((R()*2)|0),mat:pickA(R,['render','render','stone']),col:pickA(R,[0xf2d7a6,0xe8b4a0,0xcfe0e3,0xf4efe4,0xb9d0b2,0xd9e4ea,0xe7c97a]),win:'tall',balc:'french',roof:'gable',shop:R()<.55,front:fs,name:special?special[0]:'Town house',cat:special?special[1]:undefined,label:!!special});t+=special?Math.max(hw,0):hw}});
  const [qx,qz]=at(0,0);box(M.L.ground,'lawn',qx,.16,qz,w-24,.08,d-24,{ry,edge:false});tree(qx,qz,.9,'tree_cypress',.2)});
 for(let x=-340;x<=340;x+=28)for(const z of[-95,-5,85])lampAt(x,.15,z,0,'lamp_park');
 if(AGEO.drinking_fountain)for(let i=0;i<14;i++)asset('drinking_fountain',-320+i*48,.15,-95+(i%3)*90,0);
 people(90,0,-45,700,300);bikes(12,-300,-180,40);
 ZQ('Shared granite streets · no kerbs',0,-95,700,8,'6.2 km, level and step-free',2);
 context(420,640,40,10,18,(x,z)=>z<120);M.R1=320;M.cy=4};
return function(p,R){M=K.M;gen(p,R);};
});
