/* Debnath Studio · Sunrise Neighbourhood (sunrise-neighbourhood) · project model, redesigned from scratch.
   A former nursery site on the edge of Aarhus, open to the south, next to a commuter rail stop. All streets run east–west so
   every home faces the sun; rows step up from two floors in the south to five in the north so nobody shades a neighbour.
   Shared greenhouses and gardens, ponds and swales, cars parked at the edge, school and kindergarten at the station square. */
Studio.register('sunrise-neighbourhood',function(K){'use strict';
const {ground,box,road,ublock,bldg,tree,people,cars,bikes,lampAt,tracks,train,pond,meadow,garage,asset,ZQ,context,pickA,AGEO}=K;
let M;
const gen=(p,R)=>{ground();M.tc=[0x4c7a3e,0x5a8546,0x66894a,0x3f6a35];
 /* commuter rail and stop on the north edge */
 tracks(-236,2,900);train(-220,-238.25,5,0xd9dde2);box(M.L.building,'concrete',60,.5,-228,120,1,5,{edge:false});
 if(AGEO.bus_shelter)for(const x of[30,90])asset('bus_shelter',x,1,-228,Math.PI);
 /* east–west streets: homes face south */
 const ZS=[-200,-128,-56,16,88,160],X0=-300,X1=300;
 for(const z of ZS){road(0,z,X1-X0+40,6,{street:true});for(let x=X0;x<=X1;x+=34)lampAt(x,.1,z+4.2,0,'lamp_park')}
 for(const x of[X0-14,-100,100,X1+14])road(x,-20,6,372,{street:true});
 /* bands of homes, stepping up to the north */
 const XB=[[X0,-100],[-100,100],[100,X1]];
 for(let j=0;j<ZS.length-1;j++){const z0=ZS[j],z1=ZS[j+1],cz=(z0+z1)/2,dd=z1-z0-14,fl=j===0?[4,5]:j===1?[3,4]:j===2?[3,3]:[2,3];
  XB.forEach(([a,b],i)=>{const cx=(a+b)/2,w=b-a-14,code='S'+(j+1)+'ABC'[i];
   if(j===0&&i===1){bldg({x:cx-30,z:cz,w:56,d:16,fl:2,cat:'school',mat:'timber',win:'tall',balc:'none',roof:'pv',name:'Solskolen · primary school, 450 pupils',label:true});
    bldg({x:cx+50,z:cz,w:34,d:16,fl:1,cat:'kindergarten',mat:'timber',win:'tall',balc:'none',roof:'green',name:'Kindergarten · 6 groups',label:true});
    box(M.L.ground,'lawn',cx,.15,cz+dd/2-6,w,.1,12,{edge:false,use:'green'});if(AGEO.play_swing){asset('play_swing',cx-20,.2,cz+dd/2-6);asset('play_slide',cx+40,.2,cz+dd/2-6)}people(30,cx,cz+dd/2-6,w,10);return}
   if(j===2&&i===1){/* shared greenhouses and allotment gardens */for(let k=0;k<4;k++)bldg({x:cx-66+k*44,z:cz-14,w:30,d:12,fl:1,fh:4.5,cat:'greenhouse',mat:'glass',win:'grid',balc:'none',roof:'gable_x',name:'Community greenhouse',label:k===1,col:0xb9d3c4});
    for(let k=0;k<20;k++){const gx=cx-w/2+6+(k%10)*(w-12)/9,gz=cz+12+((k/10)|0)*9;box(M.L.ground,'field',gx,.12,gz,9,.08,6.5,{edge:false,use:String(pickA(R,[0x6b8f45,0x8a6a42,0x7fa055,0x5c7a3a]))})}
    people(24,cx,cz,w,dd);ZQ('Greenhouses and gardens · 1.8 ha',cx,cz,w,dd);return}
   ublock({cx,cz,w,d:dd,type:j>=3?'rows':'slabs',n:j>=3?3:2,code,fl,use:'res',mat:pickA(R,['brick','timber','render']),roof:j>=3?'gable':'pv',front:3})})}
 /* blue-green spine: ponds and swales from north to south */
 box(M.L.ground,'lawn',0,.1,210,640,.1,60,{edge:false,use:'green'});meadow(0,210,620,50,240);
 [[-200,205,26,12],[0,214,34,14],[200,205,24,11]].forEach(([x,z,a,b])=>pond(x,z,a,b,.16));
 for(const x of[-100,100])box(M.L.water,'water',x-4.3,.14,-20,2,.06,360,{edge:false});
 for(let k=0;k<60;k++)tree(-300+R()*600,190+R()*40,.9,pickA(R,['tree_willow','tree_birch','tree_oak']),.12);people(40,0,214,600,20);
 ZQ('Ponds and swales · 1.4 ha',0,210,640,60,null,1);
 /* station square with shops and the community house */
 box(M.L.ground,'stone',60,.13,-216,140,.1,22,{edge:false});
 bldg({x:-40,z:-214,w:40,d:14,fl:2,cat:'community',mat:'timber',win:'tall',balc:'none',roof:'green',name:'Community house · café, hall, shared workshop',label:true});
 bldg({x:160,z:-214,w:40,d:14,fl:3,cat:'shops',mat:'brick',shop:true,win:'punched',roof:'pv',name:'Shops and bakery with homes above',label:true});
 bikes(30,60,-206,80);people(50,60,-216,130,18);ZQ('Station square',60,-216,140,22);
 /* cars outside: a mobility hub at the entrance */
 garage(-345,-150,26,40,3,'Mobility hub · 0.4 spaces per home');
 context(420,640,40,6,16,(x,z)=>z<240);M.R1=330;M.cy=4};
return function(p,R){M=K.M;gen(p,R);};
});
