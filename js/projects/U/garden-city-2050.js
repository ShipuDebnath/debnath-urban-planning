/* Debnath Studio · Garden City 2050 (garden-city-2050) · project model, redesigned from scratch.
   One of the 32 growth nodes in Gothenburg's 2050 plan: grow inside the city, not outward. Around a new tram stop the blocks
   are densest, then step down to town houses; a continuous green link runs diagonally through the node, old industrial
   sheds are reused, and the forest and farmland at the edge stay protected. */
Studio.register('garden-city-2050',function(K){'use strict';
const {ground,box,road,streets,ublock,bldg,tree,people,cars,bikes,lampAt,tracks,train,pond,meadow,asset,ZQ,context,pickA,AGEO}=K;
let M;
const gen=(p,R)=>{ground();M.tc=[0x3f6a35,0x4c7a3e,0x5a8546,0x35602f];
 /* new tram line on a boulevard */
 box(M.L.ground,'lawn',0,.12,0,900,.1,9,{edge:false});tracks(0,2,900,.05);train(-260,-2.25,5,0x4a7fb5);train(120,2.25,5,0x4a7fb5);
 for(const s of[-1,1]){road(0,s*8.5,900,6,{street:true});for(let x=-440;x<440;x+=11)tree(x,s*13,.9,'tree_lime',.15)}cars(30,-440,440,0,0,{lane:8.5});
 box(M.L.building,'concrete',0,.35,-4.6,60,.7,1.6,{edge:false});box(M.L.building,'concrete',0,.35,4.6,60,.7,1.6,{edge:false});
 if(AGEO.bus_shelter)for(const s of[-1,1])asset('bus_shelter',0,.7,s*4.6,s>0?0:Math.PI);
 ZQ('Tram stop · growth node centre',0,0,60,16,'3 new tram lines in the plan',2);
 /* blocks: density falls with distance from the stop */
 const XS=[-380,-300,-224,-150,-78,0,78,150,224,300,380],ZN=[16,86,156,226],ZSo=[-16,-86,-156,-226];
 streets(XS,ZN,-380,380,16,226,6.4,{park:true});streets(XS,ZSo,-380,380,-226,-16,6.4,{park:true});
 const link=(x,z)=>Math.abs(z-(x*.55+60))<44;
 const blocks=(zs,sg)=>{for(let i=0;i<XS.length-1;i++)for(let j=0;j<zs.length-1;j++){const a=XS[i],b=XS[i+1],c=zs[j],d=zs[j+1],cx=(a+b)/2,cz=(c+d)/2,w=b-a-15,dd=Math.abs(d-c)-15,code=(sg>0?'N':'S')+(i+1)+'ABC'[j],r=Math.hypot(cx,cz);
  if(link(cx,cz)){box(M.L.ground,'lawn',cx,.15,cz,w+15,.1,dd+15,{edge:false,use:'green'});meadow(cx,cz,w,dd,40);for(let k=0;k<16;k++)tree(cx+(R()-.5)*w,cz+(R()-.5)*dd,.95,pickA(R,['tree_oak','tree_birch','tree_maple']));
   if(R()<.5)pond(cx+(R()-.5)*w*.3,cz,10+R()*8,6+R()*4,.17);people(14,cx,cz,w,dd);continue}
  if(i===3&&sg>0&&j===0){bldg({x:cx,z:cz,w:w*.9,d:dd*.6,fl:4,cat:'library',mat:'timber',win:'tall',balc:'none',roof:'green',name:'Stadsdelsbibliotek · library and culture house',label:true});box(M.L.ground,'stone',cx,.14,cz+dd*.38,w,.1,dd*.22,{edge:false});people(30,cx,cz+dd*.38,w,8);continue}
  if(i===5&&sg<0&&j===0){box(M.L.ground,'stone',cx,.14,cz,w,.1,dd,{edge:false});ZQ('Node square',cx,cz,w,dd);for(let k=0;k<8;k++)tree(cx-w/2+5+k*(w-10)/7,cz+dd/2-4,.95,'tree_plane');
   if(AGEO.kiosk)for(let k=0;k<6;k++)asset(k%2?'cafe_set':'kiosk',cx-20+k*8,.15,cz-4,0,1,0xe9e2d4);bikes(30,cx,cz-dd/2+4,w-10);people(60,cx,cz,w,dd);continue}
  if(i===8&&sg>0&&j===0){bldg({x:cx,z:cz-8,w:w*.85,d:22,fl:4,cat:'clinic',mat:'brick',win:'grid',balc:'none',roof:'pv',name:'Vårdcentral · health centre',label:true});ublock({cx,cz:cz+18,w,d:dd-36,type:'slabs',n:1,code,fl:[3,4],use:'res'});continue}
  if(i===6&&sg<0&&j===1){bldg({x:cx,z:cz-dd/4,w:w*.85,d:18,fl:3,cat:'school',mat:'timber',win:'tall',balc:'none',roof:'green',name:'Grundskola · 600 pupils',label:true});box(M.L.ground,'lawn',cx,.15,cz+dd/4,w*.9,.1,dd*.4,{edge:false,use:'green'});people(30,cx,cz+dd/4,w*.8,dd*.3);continue}
  if(i>=8&&sg<0&&j>=1){/* reused industrial sheds: workshops and a food hall */bldg({x:cx,z:cz,w:w*.9,d:dd*.55,fl:1,fh:7,cat:i===8?'market':'studios',mat:'zinc',win:'strip',balc:'none',roof:'saw',name:i===8?'Food hall in a former shed':'Maker workshops in a former shed',label:j===1});continue}
  const t=r<130?pickA(R,['perimeter','mixed','perimeter']):r<230?pickA(R,['perimeter','open','slabs']):pickA(R,['rows','rows','open']);
  ublock({cx,cz,w,d:dd,type:t,n:2,code,fl:r<130?[6,8]:r<230?[4,6]:[2,3],use:'res',shops:j===0?[sg>0?'s':'n']:[],mat:pickA(R,['brick','render','render','timber'])})}};
 blocks(ZN,1);blocks(ZSo,-1);
 ZQ('Green link · 46 km in the plan',60,95,180,60,'joins forest to the river',2);
 /* protected forest and farmland beyond the node */
 for(let k=0;k<320;k++){const x=-560+R()*160,z=-300+R()*600;tree(x,z,1+R()*.3,pickA(R,['tree_pine','tree_spruce','tree_birch','tree_oak']))}ZQ('Protected forest',-480,0,160,600);
 for(let i=0;i<6;i++)box(M.L.ground,'field',440+(i%2)*80,.08,-240+((i/2)|0)*160,76,.06,150,{edge:false,use:String(pickA(R,[0xc9b86a,0xa8b06a,0x8fa25a]))});ZQ('Protected farmland',480,0,160,480);
 context(620,860,30,10,24);M.R1=380;M.cy=5};
return function(p,R){M=K.M;gen(p,R);};
});
