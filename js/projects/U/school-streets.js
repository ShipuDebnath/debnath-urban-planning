/* Debnath Studio · School Streets (school-streets) · project model, redesigned from scratch.
   One Malmö neighbourhood out of the sixty: the streets in front of two primary schools close to cars at the school run.
   A kit of planters, trees, play pieces, bollards, gates and cycle racks turns each street into a play street, tested
   with the children who use it. Around them: the existing housing blocks, a kindergarten, shops and a library. */
Studio.register('school-streets',function(K){'use strict';
const {ground,box,road,streets,ublock,bldg,tree,people,cars,bikes,lampAt,asset,ZQ,context,pickA,AGEO}=K;
let M;
const gen=(p,R)=>{ground();
 const XS=[-330,-246,-160,-76,8,92,176,260,344],ZS=[-210,-136,-62,12,86,160,234];
 streets(XS,ZS,-330,344,-210,234,7,{park:true});
 const SCH=[[2,2,'Rörsjöskolan · 520 pupils'],[5,3,'Värnhemsskolan · 480 pupils']];
 const playStreet=(x0,x1,z,lab)=>{const L=x1-x0,cx=(x0+x1)/2;box(M.L.ground,'play',cx,.2,z,L,.06,7,{edge:false,use:'civic:0x6fb8ff'});
  for(let x=x0+6;x<x1-4;x+=12){if(AGEO.planter_box)asset('planter_box',x,.22,z+(((x/12)|0)%2?2:-2),0,1,0x5d8a4c);tree(x+6,z+(((x/12)|0)%2?-2.4:2.4),.8,'tree_street_young',.22)}
  for(const e of[x0+1,x1-1])for(let k=-2;k<=2;k++)if(AGEO.bollard)asset('bollard',e,.2,z+k*1.4,0);
  if(AGEO.play_slide)for(let k=0;k<3;k++)asset(k%2?'play_swing':'play_slide',x0+L*(k+1)/4,.22,z,0);bikes(28,cx,z+3,L-20);people(46,cx,z,L-8,6,{y:.25});
  for(let k=0;k<14;k++)if(AGEO.child_walk)asset(pickA(R,['child_walk','child_stand']),x0+R()*L,.22,z+(R()-.5)*5,R()*6,1,pickA(R,[0xe0453a,0x3a6fb5,0xe8b24a,0x4a9a5a]));
  ZQ(lab,cx,z,L,7,'closed 07:45–08:30 and 14:00–15:00',1.2)};
 for(let i=0;i<XS.length-1;i++)for(let j=0;j<ZS.length-1;j++){const a=XS[i],b=XS[i+1],cx=(a+b)/2,cz=(ZS[j]+ZS[j+1])/2,w=b-a-15,dd=ZS[j+1]-ZS[j]-15,code='K'+(i+1)+'ABCDEF'[j];
  const sc=SCH.find(s=>s[0]===i&&s[1]===j);
  if(sc){bldg({x:cx,z:cz-dd/2+12,w:w*.9,d:16,fl:3,cat:'school',mat:'brick',col:0xa65a3f,win:'tall',balc:'none',roof:'pv',name:sc[2],label:true});
   box(M.L.ground,'play',cx,.15,cz+10,w*.9,.08,dd*.5,{edge:false,use:'civic:0xc9d8a0'});if(AGEO.play_swing){asset('play_swing',cx-12,.2,cz+10);asset('play_slide',cx+12,.2,cz+10)}people(40,cx,cz+10,w*.8,dd*.4);
   playStreet(a+3,b-3,ZS[j],'School street · '+sc[2].split(' ·')[0]);continue}
  if(i===3&&j===4){bldg({x:cx,z:cz,w:w*.7,d:dd*.5,fl:2,cat:'kindergarten',mat:'timber',win:'tall',balc:'none',roof:'green',name:'Förskolan Lärkan · kindergarten',label:true});box(M.L.ground,'lawn',cx,.15,cz+dd*.35,w*.9,.1,dd*.25,{edge:false,use:'green'});continue}
  if(i===6&&j===1){bldg({x:cx,z:cz,w:w*.85,d:dd*.5,fl:2,cat:'library',mat:'glass',win:'grid',balc:'none',roof:'green',name:'Stadsdelsbibliotek · library',label:true});continue}
  if(i===0&&j===3){box(M.L.ground,'lawn',cx,.15,cz,w,.1,dd,{edge:false,use:'green'});ZQ('Neighbourhood park',cx,cz,w,dd);for(let k=0;k<16;k++)tree(cx+(R()-.5)*w,cz+(R()-.5)*dd,.95);people(20,cx,cz,w,dd);continue}
  ublock({cx,cz,w,d:dd,type:pickA(R,['slabs','perimeter','perimeter','open']),n:2,code,fl:[3,5],use:'res',shops:j===2?['s']:[],mat:pickA(R,['brick','brick','render'])})}
 for(let x=-320;x<=340;x+=40)for(const z of ZS)lampAt(x,.1,z+4.6,0,'lamp_street');
 ZQ('60 school streets in the city · one kit',8,-250,200,20,'planters, trees, play pieces, bollards, gates, cycle racks',1);
 context(420,640,44,9,20);M.R1=320;M.cy=4};
return function(p,R){M=K.M;gen(p,R);};
});
