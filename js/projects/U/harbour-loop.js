/* Debnath Studio · Harbour Loop (harbour-loop) · project model, redesigned from scratch.
   A 900 m piece of Esbjerg's 18 km loop. The town grid, the truck route, the rail sidings and the working port are all kept;
   the loop threads through them: a red walking and cycling route, two bridges over the trucks and rails, a quay promenade,
   a ferry stop, a bus loop and a former car park turned into a mobility hub. One sign system along the whole route. */
Studio.register('harbour-loop',function(K){'use strict';
const {ground,box,road,streets,ublock,bldg,tree,people,cars,bikes,lampAt,tracks,train,bridge,boat,crane,containers,garage,asset,ZQ,context,pickA,AGEO}=K;
let M;
const WZ=170,CYC='civic:0xa8483a';
const gen=(p,R)=>{ground({water:WZ});
 /* the town grid (existing blocks, renewed) */
 const XS=[-420,-340,-262,-186,-110,-34,42,118,194,270,346,420],ZS=[-14,-84,-154,-224];
 streets(XS,ZS,-420,420,-224,-14,6.4,{park:true});
 for(let i=0;i<XS.length-1;i++)for(let j=0;j<ZS.length-1;j++){const cx=(XS[i]+XS[i+1])/2,cz=(ZS[j]+ZS[j+1])/2,w=XS[i+1]-XS[i]-15,dd=ZS[j]-ZS[j+1]-15,code='T'+(i+1)+'ABC'[j];
  if(i===5&&j===0){box(M.L.ground,'stone',cx,.14,cz,w,.1,dd,{edge:false});ZQ('Torvet · loop square',cx,cz,w,dd);for(let k=0;k<8;k++)tree(cx-w/2+5+k*(w-10)/7,cz-dd/2+4,.9,'tree_lime');people(40,cx,cz,w,dd);continue}
  if(i===2&&j===1){bldg({x:cx,z:cz,w:w*.85,d:dd*.6,fl:3,cat:'museum',mat:'brick',win:'tall',balc:'none',roof:'saw',name:'Fisheries and Maritime Museum',label:true});continue}
  if(i===8&&j===0){bldg({x:cx,z:cz,w:w*.9,d:dd*.6,fl:6,cat:'hotel',mat:'render',win:'punched',balc:'french',roof:'flat',name:'Harbour hotel',label:true,shop:true,both:true});continue}
  ublock({cx,cz,w,d:dd,type:pickA(R,['perimeter','perimeter','open','slabs']),n:2,code,fl:[3,5],use:'res',shops:j===0?['n']:[],mat:pickA(R,['brick','brick','render'])})}
 /* the barrier: truck route and rail sidings */
 road(0,22,900,14,{walk:false});cars(24,-450,450,22,0,{lane:3.4,kinds:['truck_delivery','truck_delivery','van','car_estate']});
 tracks(48,3,900);train(-340,43.5,7,0x8d969e);train(80,48,6,0xb5523a);
 for(let x=-450;x<=450;x+=9)box(M.L.ground,'steel',x,1,62,.08,2,.08,{edge:false});box(M.L.ground,'steel',0,1.9,62,900,.06,.06,{edge:false});
 ZQ('Truck route and rail sidings · kept',0,36,900,44,null,3);
 /* the working port */
 box(M.L.ground,'concrete',90,.08,116,700,.1,100,{edge:false});containers(-40,80,10,6,3);containers(190,96,6,4,2);
 for(const x of[60,150,240])crane(x,WZ-8,Math.PI);
 bldg({x:330,z:110,w:60,d:40,fl:1,fh:9,cat:'warehouse',mat:'zinc',win:'strip',balc:'none',roof:'pv',name:'Port warehouse'});
 ZQ('Working port',100,116,620,100);
 /* the loop: red route along the town edge, two bridges over trucks and rails, a quay promenade */
 box(M.L.ground,'path',0,.18,4,900,.1,4,{edge:false,use:CYC});for(let x=-440;x<450;x+=7)box(M.L.ground,'paint',x,.25,4,2,.02,.12,{edge:false});
 for(let x=-430;x<440;x+=40){lampAt(x,.1,7,0,'lamp_park');if(AGEO.sign_post&&(x/40|0)%3===0)asset('sign_post',x+3,.1,1,0,1,0xa8483a)}
 const BY=8.2;for(const bx of[-380,-250]){bridge(bx,6,bx,72,5,BY,{name:bx<-300?'Loop bridge · over trucks and rails':'',span:18});
  box(M.L.building,'concrete',bx+(bx<-300?18:-18),BY/2,74,36,.6,5,{rz:(bx<-300?-1:1)*Math.atan2(BY,36)});people(8,bx,40,3,60,{y:BY+.4})}
 box(M.L.ground,'stone',-330,.12,120,200,.1,96,{edge:false});box(M.L.ground,'path',-330,.2,WZ-8,200,.1,4,{edge:false,use:CYC});
 for(let x=-425;x<-235;x+=10)tree(x,WZ-16,.9,'tree_lime',.15);people(50,-330,WZ-10,190,10);for(let x=-420;x<-240;x+=30)lampAt(x,.1,WZ-4,0,'lamp_park');
 ZQ('Loop · 18 km walking and cycling',-60,4,900,4,null,1.5);
 /* ferry stop and the mobility hub */
 bldg({x:-300,z:120,w:36,d:16,fl:2,cat:'ferry',mat:'glass',win:'strip',balc:'none',roof:'green',name:'Ferry terminal · Fanø',label:true});
 box(M.L.ground,'timber',-300,-.2,WZ+16,8,.4,32,{edge:false});boat(-286,WZ+28,0,22);people(20,-300,WZ+16,6,28,{y:0});
 garage(-400,100,40,30,4,'Mobility hub · former car park');if(AGEO.bus_city){asset('bus_city',-370,.1,-7,Math.PI/2,1,0x2f5f8d);asset('bus_city',120,.1,-7,Math.PI/2,1,0x2f5f8d)}
 for(let i=0;i<4;i++)boat(-200+i*130,WZ+60+R()*40,R()*6,12);
 context(460,700,40,8,20,(x,z)=>z<-240);M.R1=360;M.cy=4};
return function(p,R){M=K.M;gen(p,R);};
});
